using BookService from '../srv/book-service';

// UI annotations - the same idea as @UI annotations in RAP
annotate BookService.Books with @(
  UI.HeaderInfo      : {
    TypeName      : 'Book',
    TypeNamePlural: 'Books',
    Title         : { Value: title },
    ImageUrl      : icon                                    // picture in the object page header
  },
  UI.SelectionFields : [ title, author, status ],          // filter bar
  UI.LineItem        : [                                    // list report table
    { Value: icon },                                        // image in each row
    { Value: title },
    { Value: author },
    { Value: publishedOn },
    { Value: status },
    {
      $Type : 'UI.DataFieldForAction',
      Action: 'BookService.markAsRead',
      Label : 'Mark as read'
    }
  ],
  UI.Facets          : [                                    // object page sections
    {
      $Type : 'UI.ReferenceFacet',
      ID    : 'Book',
      Label : 'Book',
      Target: '@UI.FieldGroup#Main'
    },
    {
      $Type : 'UI.ReferenceFacet',
      ID    : 'Reviews',
      Label : 'Reviews',
      Target: 'reviews/@UI.LineItem'                       // table of the composition children
    }
  ],
  UI.FieldGroup #Main: { Data: [
    { Value: title },
    { Value: author },
    { Value: publishedOn },
    { Value: status },
    { Value: icon },
    { Value: summary }
  ]}
);

annotate BookService.Books with {
  ID          @UI.Hidden;
  title       @title: 'Title';
  author      @title: 'Author';
  publishedOn @title: 'Published On';
  status      @title: 'Status' @readonly;
  icon        @title: 'Icon'   @UI.IsImageURL;               // render the URL as an image
  summary     @title: 'Summary' @UI.MultiLineText;           // also the text the RAG librarian searches
};

// ---------------------------------------------------------------- Reviews (child table on the book object page)
annotate BookService.Reviews with @(
  UI.HeaderInfo: {
    TypeName      : 'Review',
    TypeNamePlural: 'Reviews',
    Title         : { Value: text }
  },
  // Rating shown as stars (1-5)
  UI.DataPoint #Rating: {
    Value        : rating,
    Visualization: #Rating,
    TargetValue  : 5
  },
  UI.LineItem  : [
    // the longer label also makes the column wide enough for all 5 stars
    { $Type: 'UI.DataFieldForAnnotation', Target: '@UI.DataPoint#Rating', Label: 'Rating (out of 5 stars)' },
    { Value: text }
  ],
  // Review detail page (click a row): stars in the header, editable fields below
  UI.HeaderFacets: [
    { $Type: 'UI.ReferenceFacet', Target: '@UI.DataPoint#Rating' }
  ],
  UI.Facets    : [
    { $Type: 'UI.ReferenceFacet', ID: 'Review', Label: 'Review', Target: '@UI.FieldGroup#Review' }
  ],
  UI.FieldGroup #Review: { Data: [
    { $Type: 'UI.DataFieldForAnnotation', Target: '@UI.DataPoint#Rating', Label: 'Rating' },
    { Value: text }
  ]}
) {
  ID     @UI.Hidden;
  book   @UI.Hidden;
  rating @title: 'Rating';
  text   @title: 'Review'  @UI.MultiLineText;
};

// ---------------------------------------------------------------- Value helps
annotate BookService.Books with {
  // Title: dialog listing all book titles (author shown for orientation)
  title  @Common.ValueList: {
    CollectionPath: 'BookTitles',
    Parameters    : [
      { $Type: 'Common.ValueListParameterInOut',       LocalDataProperty: title, ValueListProperty: 'title' },
      { $Type: 'Common.ValueListParameterDisplayOnly', ValueListProperty: 'author' }
    ]
  };

  // Author: dialog listing each author once
  author @Common.ValueList: {
    CollectionPath: 'Authors',
    Parameters    : [
      { $Type: 'Common.ValueListParameterInOut', LocalDataProperty: author, ValueListProperty: 'author' }
    ]
  };

  // Status: dropdown with "New" / "Read" instead of the codes N / R
  status @Common.Text: _status.name
         @Common.TextArrangement: #TextOnly
         @Common.ValueListWithFixedValues
         @Common.ValueList: {
           CollectionPath: 'Statuses',
           Parameters    : [
             { $Type: 'Common.ValueListParameterInOut', LocalDataProperty: status, ValueListProperty: 'code' }
           ]
         };
};

annotate BookService.BookTitles with {
  ID     @UI.Hidden;
  title  @title: 'Title';
  author @title: 'Author';
};

annotate BookService.Authors with {
  author @title: 'Author';
};

annotate BookService.Statuses with {
  code @title: 'Status' @Common.Text: name @Common.TextArrangement: #TextOnly;
  name @title: 'Status Text';
};
