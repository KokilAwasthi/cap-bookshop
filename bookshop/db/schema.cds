namespace my.books;
using { cuid, managed } from '@sap/cds/common';

// Data model - like the database table + CDS view entity in RAP
entity Books : cuid, managed {             // ID + created/changed fields for free
  title       : String(80) @mandatory;
  author      : String(60);
  publishedOn : Date;
  status      : String(1) default 'N';   // N = New, R = Read ("determination" done declaratively)
  icon        : String(255);             // image URL, shown as a picture in Fiori (see @UI.IsImageURL)
  summary     : String(1000);            // what the book is about - the main text the RAG librarian searches
  _status     : Association to Statuses on _status.code = status;   // status text, for display and value help
  reviews     : Composition of many Reviews on reviews.book = $self;   // parent → children
}

// One book can have many reviews (like a RAP child entity in a composition)
entity Reviews : cuid {
  book   : Association to Books;           // child → parent
  rating : Integer @assert.range: [1, 5];
  text   : String(500);
}

// RAG index: each book summary and each review becomes one "chunk" of text,
// stored with its embedding (a vector of 384 numbers that represents its meaning).
entity BookChunks : cuid {
  book      : Association to Books;
  source    : String(20);    // 'summary' or 'review'
  text      : String(1200);  // the text that was embedded
  embedding : LargeString;   // JSON array of 384 numbers (on HANA you would use the Vector type instead)
}

// Code list for the status field: N = New, R = Read
entity Statuses {
  key code : String(1);
      name : String(20);
}
