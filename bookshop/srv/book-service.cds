using my.books as db from '../db/schema';

// Service - like the RAP projection + behavior definition + service definition
@requires: 'authenticated-user'   // login required (mocked users locally, XSUAA on BTP)
service BookService {
  @odata.draft.enabled
  @cds.redirection.target   // the "main" Books entity: Reviews.book points here, not to the value-help views
  entity Books as projection on db.Books actions {
    action markAsRead() returns Books;   // like a RAP action
  };

  // Value help entities for the filter bar (read-only)
  @readonly entity BookTitles as select from db.Books { key ID, title, author };
  @readonly entity Authors    as select from db.Books { key author } group by author;
  @readonly entity Statuses   as projection on db.Statuses;

  // ---------------------------------------------------------------- RAG: "Ask the librarian"
  // The indexed text chunks, to inspect what the librarian searches (vectors left out)
  @readonly entity BookChunks as projection on db.BookChunks excluding { embedding };

  type LibrarianSource {
    book   : String;
    source : String;          // 'summary' or 'review'
    text   : String;
    score  : Decimal(5, 4);   // similarity to the question, -1..1 (higher = closer in meaning)
  }
  type LibrarianAnswer {
    mode    : String;         // 'offline' or 'online (<model>)'
    answer  : String;
    prompt  : String;         // the exact prompt built for the LLM
    sources : many LibrarianSource;
  }

  // Unbound action (not tied to one book): question in, answer + retrieved passages out
  action askLibrarian(question : String) returns LibrarianAnswer;
}
