import cds from '@sap/cds'
import { indexBooks, askLibrarian } from './lib/rag.js'
const { SELECT, UPDATE } = cds.ql
const LOG = cds.log('rag')

// Service logic - like the RAP behavior implementation class
export default class BookService extends cds.ApplicationService {
  init() {
    const { Books } = this.entities

    // Validation: publication date can't be in the future
    this.before(['CREATE', 'UPDATE'], Books, req => {
      const today = new Date().toISOString().slice(0, 10)
      if (req.data.publishedOn && req.data.publishedOn > today)
        req.error(400, 'Publication date cannot be in the future', 'publishedOn')
    })

    // Action: Mark as read
    this.on('markAsRead', Books, async req => {
      await UPDATE(req.subject).with({ status: 'R' })
      return SELECT.one.from(req.subject)
    })

    // ------------------------------------------------------------ RAG: "Ask the librarian"
    // ① Build the search index once the server has started (all books)
    cds.once('served', () => indexBooks().catch(e => LOG.error('indexing failed:', e.message)))

    // ① Keep it current: re-index a book after it is saved (draft activation creates/updates the active book)
    this.after(['CREATE', 'UPDATE'], Books, async (_, req) => {
      const ID = req.data?.ID ?? req.params?.at(-1)?.ID
      if (ID) await indexBooks([ID])
    })

    // ②③④ Answer a question: retrieve -> augment -> generate (see srv/lib/rag.js)
    this.on('askLibrarian', async req => {
      const question = (req.data.question ?? '').trim()
      if (!question) return req.error(400, 'Please enter a question')
      return askLibrarian(question)
    })

    return super.init()
  }
}
