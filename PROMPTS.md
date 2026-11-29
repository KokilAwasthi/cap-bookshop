# Prompts for the CAP Bookshop

A record of the prompts used to build and extend the CAP bookshop in `CAPM/bookshop`, in the order they were used.

Each entry has:
- **Original prompt:** what was typed, unchanged.
- **Reusable version:** the same request written as a clear, self-contained prompt you can reuse with an AI coding assistant, for example in a new project.
- **Result:** what it produced.

Part B lists the prompt the app itself sends to an LLM (the RAG librarian).

> The bookshop was first created in an earlier session (see `Create a CAP Application - Bookshop.pdf`). This file starts from running it locally.

---

## Part A: Prompts used to build the app

### 1. Run the app locally

**Original prompt:**
> I want to execute the CAPM application creaned inside CAPM folder locally, please execute

**Reusable version:**
> Run the CAP application in `CAPM/bookshop` locally. Install its npm packages if needed, start it with `cds watch` on a free port, check that the OData service returns data, and open it in my browser.

**Result:** the app ran on port 4006 (4004 and 4005 were already in use), and the service returned the 4 sample books.

---

### 2. Add an icon to the "Mark as read" button (later undone)

**Original prompt:**
> "mark as read" button on frioi preview app, please add some meaningful icon to it

**Reusable version:**
> In the Fiori elements app of my CAP project, add a meaningful icon to the "Mark as read" action button (`UI.DataFieldForAction` in `app/annotations.cds`). Tell me about any side effects, for example if the button has to move.

**Result:** a checkmark icon (`sap-icon://complete`). Fiori elements only shows icons on row-level (inline) buttons, so the button moved from the toolbar into each row.

### 3. Undo the icon change

**Original prompt:**
> undo the changes for mar as read and restore it back to original

**Reusable version:**
> Revert the last change to the "Mark as read" button so the annotation is exactly as it was before, and restart the server so the change takes effect.

**Result:** the button is back in the toolbar as a text button.

---

### 4. Book cover images

**Original prompt:**
> add a field icon in entity books of type image and display it in fiori app against each row

**Reusable version:**
> Add an `icon` field to the `Books` entity that holds an image URL. Create a small cover image for each sample book in `app/images/`, add the URLs to the CSV data, and show the image as the first column of the List Report and in the Object Page header (`@UI.IsImageURL`, `UI.HeaderInfo.ImageUrl`).

**Result:** `icon : String(255)` with `@UI.IsImageURL`, plus 4 SVG book covers.

---

### 5. Value helps for the filter bar

**Original prompt:**
> implement valyue help for filter options in fiori app

**Reusable version:**
> Add value helps to the filter fields of the Fiori app: a search dialog with existing values for Title and Author, and a dropdown for Status that shows "New" / "Read" instead of the codes N / R (use a `Statuses` code list with `@Common.ValueListWithFixedValues` and `@Common.Text`).

**Result:** read-only `BookTitles`, `Authors` and `Statuses` entities, `@Common.ValueList` annotations, and the status texts shown in the table.

---

### 6. Reviews: one book has many reviews

**Original prompt:**
> ok now go back to CAPM folder and add reviews entity in it as one book can have many reviews .
> *(followed by a CDS model: `Books : cuid, managed` with `reviews : Composition of many Reviews`, and `Reviews` with `rating @assert.range: [1, 5]` and `text`)*

**Reusable version:**
> Add a `Reviews` entity to the bookshop: one book has many reviews (`Composition of many Reviews on reviews.book = $self`), each with `rating` (1-5, `@assert.range`) and `text`. Keep the existing fields and annotations working. Add sample reviews in CSV and a Reviews table on the book's Object Page.

**Result:** the `Reviews` composition, 6 sample reviews, and a Reviews section on the Object Page. It also needed `@cds.redirection.target` on `Books`, because three entities in the service are based on Books.

### 7. Ratings as stars

**Original prompt:**
> please use rating as star instead of number

**Reusable version:**
> Show the review rating as 1-5 stars instead of a number, in the Reviews table and on the review's own page, and keep it editable in edit mode (`UI.DataPoint` with `Visualization: #Rating`, `TargetValue: 5`).

**Result:** star ratings that can be clicked in edit mode.

---

### 8. Hosting options

**Original prompt:**
> how can I deplot this app to a server s it is always up and running ?

**Reusable version:**
> What are my options to host this CAP app so that it is always up and running? Compare SAP BTP trial and non-trial, Docker on a VM, and Node.js PaaS providers, and tell me what has to change in the app for production (database, authentication, Fiori app, process manager).

**Original prompt:**
> what about github pages ? if it is deployed there will it not be always u and runinng ?

**Reusable version:**
> Can GitHub Pages host this CAP app? Explain which parts of the app it can and cannot run, and why.

**Result:** GitHub Pages serves only static files, so it can't run the CAP backend or the database.

---

### 9. Deploy to SAP BTP

**Original prompts:**
> ok then deploy to SAP BTP and save the link in readme.md file
>
> please deploy to hana trial and BTP

**Reusable version:**
> Deploy the bookshop to my SAP BTP trial (Cloud Foundry) with SAP HANA Cloud as the database and XSUAA login: add an `mta.yaml`, an approuter, a standalone Fiori elements app and production settings in `package.json`, build it with `mbt build`, deploy it with `cf deploy`, and write the app URL into `readme.md`.

**Result:** all deployment files were created and `mta_archives/bookshop_1.0.0.mtar` was built. The deployment itself **didn't happen**: the HANA trial instance was stopped and couldn't be started (the HANA Cloud Central login said "not authorized").

---

### 10. MCP servers for CAP

**Original prompt:**
> So now should or is there a way to add MCP server for this CAP application? For learning purpose, I need to understand that.

**Reusable version:**
> Explain the MCP server options for a CAP application: one that helps an AI assistant develop the app (`@cap-js/mcp-server`) and one that exposes the running app's data and actions to AI clients (for example `@gavdi/cap-mcp`). Compare them and recommend which to try first for learning.

**Original prompt:**
> Can you first please add these differences or this detail to the create a cap application bookshop.pdf?

**Reusable version:**
> Add a section "MCP servers for CAP" to `Create a CAP Application - Bookshop.pdf`, in the same style as the rest of the guide: what MCP is, a diagram of both kinds of MCP server, a comparison table, setup steps, and which to try first.

---

### 11. Screenshots in the guide

**Original prompt:**
> Okay, please add screenshots of the app running locally to the same PDF file.

**Reusable version:**
> Take screenshots of the bookshop running locally (welcome page, JSON data, List Report, Status dropdown, Title value help, Mark as read, Object Page, validation error) and add them to the "Run and test" section of the guide PDF, each with a caption explaining which code or annotation produces what is shown.

**Result:** `Create a CAP Application - Bookshop (with screenshots).pdf`, with 8 figures.

---

### 12. Understanding the code

**Original prompt:**
> can you highlight in the code what is logic behind mark as read

**Reusable version:**
> Walk me through the "Mark as read" feature: show every piece of code involved (annotation, service definition, handler, data model) with file and line numbers, in the order a click travels, and compare each piece with its RAP equivalent.

---

### 13. RAG: explanation

**Original prompt:**
> Okay, now explain me. How we can set up a RAG pipeline in this particular scenario of cap bookshop project. And what would be the benefit of setting it up? Also, I don't know what a RAG is. By asking you, I am trying to understand what it is and what it can do.

**Reusable version:**
> I don't know what RAG is. Explain Retrieval-Augmented Generation for a beginner, show how it would work in my CAP bookshop (data to search, vector storage, indexing, asking, AI models, UI), and be honest about the benefit for a small dataset compared with larger scenarios.

### 14. Anthropic API access

**Original prompt:**
> I dont know if I have access to Antropic API can you help me with that ?

**Reusable version:**
> Check whether an Anthropic API key is set up on this PC without showing its value. Explain the difference between a Claude subscription and Claude API access, and how to get and safely store an API key.

### 15. RAG: build it offline

**Original prompt:**
> ok add in offline mode

**Reusable version:**
> Build a RAG "Ask the librarian" feature into the bookshop that works without any API key: add book summaries, compute embeddings offline with a small open-source model (`@huggingface/transformers`), store them in a `BookChunks` entity, re-index a book when it is saved, and add an `askLibrarian(question)` action. If `ANTHROPIC_API_KEY` is set, let Claude write the answer; otherwise show the best match. Add a page that shows each step: retrieved passages with similarity scores, the prompt, and the answer.

**Result:** `srv/lib/rag.js`, the `askLibrarian` action and `app/librarian/index.html`.

### 16. RAG documentation

**Original prompt:**
> add this complete response of RAG in a pdf

**Reusable version:**
> Write everything about RAG in this project into a PDF in the same style as the bookshop guide: the explanation, the CAP mapping, the benefits, what was built with code excerpts, how to try it with a screenshot, the test results, how to switch to online mode, and the limits.

**Result:** `RAG in the CAP Bookshop.pdf` in the workspace folder.

---

### Related CAP project: invoice extraction (folder `CAPMDocumentAI`)

**Original prompt:**
> build a CAP app that extracts invoice data and shows it in a Fiori app, make it inside CAPMDocumentAI folder

**Reusable version:**
> Build a CAP app in `CAPMDocumentAI` that stores uploaded invoice files (PDF/PNG/JPEG), extracts header fields and line items with SAP Document AI when a service key is configured, or with a local PDF text parser otherwise, and shows the results in a Fiori elements List Report and Object Page with an "Extract Data" action. Include sample invoice PDFs.

---

## Part B: The prompt the app sends to the LLM

The RAG librarian (`bookshop/srv/lib/rag.js`, function `buildPrompt`) sends Claude this prompt. The `{…}` parts are filled in for each question:

```text
You are the librarian of a small bookshop for SAP developers.
Answer the customer's question using ONLY the passages below.
Recommend specific books by title and briefly say why, citing passage numbers like [1].
If the passages do not answer the question, say that you don't know.

Passages:
[1] ({source} of "{book title}") {passage text}
[2] ({source} of "{book title}") {passage text}
[3] ({source} of "{book title}") {passage text}

Question: {question}
```

| Line | Why it's there |
|---|---|
| "You are the librarian…" | Gives the model its role and audience |
| "using ONLY the passages below" | Keeps the answer grounded in your data instead of general knowledge. This is the core of RAG. |
| "citing passage numbers like [1]" | Makes answers checkable against the sources shown on the page |
| "say that you don't know" | Stops the model from inventing an answer when retrieval found nothing useful |

**Example questions** (the buttons on the librarian page):
- I'm new to ABAP, where should I start?
- Which book explains draft handling?
- How do I make my database queries faster?
- I want to build UIs without writing JavaScript

---

## Tips for writing your own prompts

Comparing the original and reusable versions above shows what makes a prompt work well:
1. **Name the place:** the folder, file or entity (`CAPM/bookshop`, `app/annotations.cds`, `Books`).
2. **Say what "done" looks like:** "show it as the first column", "keep it editable", "write the URL into readme.md".
3. **Name the technique if you know it,** e.g. `@Common.ValueList`. If you don't, describe the behavior you want; the assistant can pick the technique.
4. **Ask for side effects,** e.g. "tell me if the button has to move". That avoids surprises like the icon change in prompt 2.
5. **One topic per prompt.** Small steps are easier to check and to undo.
