# CAP Bookshop

A learning project for ABAP/RAP developers: a book app built with the **SAP Cloud Application Programming Model (CAP)**, Node.js and a **Fiori elements** UI.

| Feature | Where |
|---|---|
| Books with cover images, status (New/Read) and a summary | `bookshop/db/schema.cds` |
| Reviews (one book has many), rated with 1-5 stars | `bookshop/db/schema.cds`, `bookshop/app/annotations.cds` |
| Draft editing, validation (no future publication dates), **Mark as read** action | `bookshop/srv/book-service.cds`, `bookshop/srv/book-service.js` |
| Value helps for Title, Author and Status | `bookshop/app/annotations.cds` |
| **RAG "Ask the librarian"**: questions answered from book summaries and reviews, with offline embeddings | `bookshop/srv/lib/rag.js`, `bookshop/app/librarian/index.html` |
| SAP BTP deployment files (HANA Cloud, XSUAA, approuter) | `bookshop/mta.yaml`, `bookshop/app/router/` |
| All prompts used to build the app | [`PROMPTS.md`](PROMPTS.md) |

## Run locally

```bash
cd bookshop
npm install
npx cds watch
```

Then open http://localhost:4004 and log in as **alice** with an empty password:
- **Fiori preview:** Book Service → Books → *Fiori preview*
- **Standalone Fiori app:** `/books/webapp/index.html`
- **Ask the librarian (RAG):** `/librarian/index.html`. The first start downloads a small embedding model (about 23 MB). Set `ANTHROPIC_API_KEY` to have Claude write the answers; without it, the librarian runs in offline mode.

Requires Node.js 22 or later.
