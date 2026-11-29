// ============================================================================
// RAG (Retrieval-Augmented Generation) for the bookshop - "Ask the librarian"
//
//   ① INDEX     book summaries + reviews  ->  embeddings  ->  BookChunks table
//   ② RETRIEVE  question -> embedding -> most similar chunks (cosine similarity)
//   ③ AUGMENT   build a prompt: instructions + retrieved chunks + question
//   ④ GENERATE  online:  Claude writes the answer (needs ANTHROPIC_API_KEY)
//               offline: no LLM - return the best match and the prompt instead
//
// Embeddings run fully OFFLINE on this PC with a small open-source model
// (all-MiniLM-L6-v2, ~23 MB, downloaded once from Hugging Face, then cached).
// ============================================================================
import cds from '@sap/cds'

const LOG = cds.log('rag')
const EMBEDDING_MODEL = 'Xenova/all-MiniLM-L6-v2'   // 384-dimensional sentence embeddings
const CLAUDE_MODEL = 'claude-opus-5-5'
const TOP_K = 3                                     // how many chunks to retrieve per question

// ---------------------------------------------------------------------------- embeddings
let extractor   // loaded on first use (first run downloads the model)

async function getExtractor() {
  if (!extractor) {
    extractor = (async () => {
      const { pipeline } = await import('@huggingface/transformers')
      LOG.info(`loading embedding model ${EMBEDDING_MODEL} (first run downloads ~23 MB) ...`)
      const p = await pipeline('feature-extraction', EMBEDDING_MODEL, { dtype: 'q8' })
      LOG.info('embedding model ready')
      return p
    })()
  }
  return extractor
}

/** Turns texts into vectors. normalize: true -> every vector has length 1, so similarity = dot product. */
export async function embed(texts) {
  const model = await getExtractor()
  const output = await model(texts, { pooling: 'mean', normalize: true })
  return output.tolist()
}

const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0)

// ---------------------------------------------------------------------------- ① INDEX
/**
 * (Re)builds the chunks of the given books (all books if no IDs are given):
 * one chunk for the summary and one per review, each with its embedding.
 */
export async function indexBooks(bookIDs) {
  const { Books, Reviews, BookChunks } = cds.entities('my.books')

  const qBooks = SELECT.from(Books).columns('ID', 'title', 'author', 'summary')
  const qReviews = SELECT.from(Reviews).columns('book_ID', 'rating', 'text')
  if (bookIDs?.length) {
    qBooks.where({ ID: { in: bookIDs } })
    qReviews.where({ book_ID: { in: bookIDs } })
  }
  const [books, reviews] = await Promise.all([qBooks, qReviews])
  const titles = Object.fromEntries(books.map(b => [b.ID, b.title]))

  const chunks = [
    ...books.filter(b => b.summary).map(b => ({
      book_ID: b.ID, source: 'summary', text: `"${b.title}" by ${b.author}: ${b.summary}`
    })),
    ...reviews.filter(r => r.text && titles[r.book_ID]).map(r => ({
      book_ID: r.book_ID, source: 'review', text: `Review of "${titles[r.book_ID]}" (${r.rating}/5 stars): ${r.text}`
    }))
  ]

  const vectors = chunks.length ? await embed(chunks.map(c => c.text)) : []
  chunks.forEach((c, i) => { c.embedding = JSON.stringify(vectors[i].map(n => +n.toFixed(6))) })

  await DELETE.from(BookChunks).where(bookIDs?.length ? { book_ID: { in: bookIDs } } : '1 = 1')
  if (chunks.length) await INSERT.into(BookChunks).entries(chunks)
  LOG.info(`indexed ${chunks.length} chunk(s) for ${books.length} book(s)`)
  return chunks.length
}

// ---------------------------------------------------------------------------- ② RETRIEVE
export async function retrieve(question, k = TOP_K) {
  const { Books, BookChunks } = cds.entities('my.books')
  const [[questionVector], chunks, books] = await Promise.all([
    embed([question]),
    SELECT.from(BookChunks).columns('book_ID', 'source', 'text', 'embedding'),
    SELECT.from(Books).columns('ID', 'title')
  ])
  const titles = Object.fromEntries(books.map(b => [b.ID, b.title]))

  return chunks
    .map(c => ({
      book: titles[c.book_ID],
      source: c.source,
      text: c.text,
      score: +dot(questionVector, JSON.parse(c.embedding)).toFixed(4)   // cosine similarity, -1..1
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
}

// ---------------------------------------------------------------------------- ③ AUGMENT
export function buildPrompt(question, sources) {
  const passages = sources.map((s, i) => `[${i + 1}] (${s.source} of "${s.book}") ${s.text}`).join('\n')
  return `You are the librarian of a small bookshop for SAP developers.
Answer the customer's question using ONLY the passages below.
Recommend specific books by title and briefly say why, citing passage numbers like [1].
If the passages do not answer the question, say that you don't know.

Passages:
${passages}

Question: ${question}`
}

// ---------------------------------------------------------------------------- ④ GENERATE
const hasClaudeCredentials = () => !!(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN)

function offlineAnswer(sources, reason) {
  if (!sources.length) return `${reason} No indexed books found.`
  const best = sources[0]
  return `${reason} Without an LLM, the librarian can only point to the closest match: ` +
    `"${best.book}" (similarity ${best.score}). Its ${best.source} says: ${best.text}`
}

async function askClaude(prompt) {
  const { default: Anthropic } = await import('@anthropic-ai/sdk')
  const client = new Anthropic()   // reads ANTHROPIC_API_KEY from the environment
  const response = await client.beta.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 16000,
    output_config: { effort: 'low' },               // short Q&A: low effort is enough
    betas: ['server-side-fallback-2026-07-01'],    // if Claude declines, retry on a suitable fallback model
    fallbacks: 'default',
    messages: [{ role: 'user', content: prompt }]
  })
  if (response.stop_reason === 'refusal') return 'Claude declined to answer this question.'
  return response.content.filter(b => b.type === 'text').map(b => b.text).join('')
}

/** The whole pipeline: retrieve -> augment -> generate. */
export async function askLibrarian(question) {
  const sources = await retrieve(question)
  const prompt = buildPrompt(question, sources)

  if (!hasClaudeCredentials()) {
    return { mode: 'offline', answer: offlineAnswer(sources, 'Offline mode: no ANTHROPIC_API_KEY is set, so no LLM wrote this answer.'), prompt, sources }
  }
  try {
    return { mode: `online (${CLAUDE_MODEL})`, answer: await askClaude(prompt), prompt, sources }
  } catch (e) {
    const { default: Anthropic } = await import('@anthropic-ai/sdk')
    if (e instanceof Anthropic.AuthenticationError) {
      return { mode: 'offline', answer: offlineAnswer(sources, 'The API key was rejected (check ANTHROPIC_API_KEY).'), prompt, sources }
    }
    if (e instanceof Anthropic.APIError) {
      LOG.warn('Claude API error', e.status, e.message)
      return { mode: 'offline', answer: offlineAnswer(sources, `The Claude API returned an error (${e.status ?? 'network'}).`), prompt, sources }
    }
    throw e
  }
}
