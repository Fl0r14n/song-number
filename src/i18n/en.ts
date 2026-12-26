export const en = {
  pages: {
    tabs: {
      song: 'Song',
      message: 'Message',
      books: 'Books',
      settings: 'Settings'
    },
    cast: {
      connect: 'Connect to TV',
      connecting: 'Connecting to TV…',
      connected: 'Connected to TV',
      show: 'Show',
      stop: 'Stop',
      onTv: 'On TV: {value}',
      empty: 'Nothing on the TV'
    },
    main: {
      title: 'Display Song Number',
      book: 'Book',
      notes: 'Notes',
      digit: 'Digit {value}',
      songs: "Today's songs",
      addSong: "Add to today's songs",
      removeSong: 'Remove song {value}',
      clearSongs: 'Clear',
      clearDialog: "Clear today's songs?",
      onTv: 'On the TV'
    },
    info: {
      title: 'Broadcast information',
      textArea: 'General Information'
    },
    books: {
      empty: 'No books yet',
      emptyHint: 'Import a ready-made collection, or add your own book with the + button.',
      import: 'Import a collection',
      title: 'Books',
      options: 'Options for {value}',
      reorder: 'Reorder books',
      done: 'Done',
      edit: 'Edit',
      delete: 'Delete',
      cancel: 'Cancel',
      remove: 'Remove',
      permanentRemoval: 'This operation cannot be undone',
      removeBook: 'Remove {value}?'
    },
    config: {
      title: 'Settings',
      debug: 'Debug',
      digits: 'Digits',
      collections: 'Remote book collections endpoint'
    },
    importModal: {
      title: 'Import',
      languageHeader: 'Select Language',
      collectionsHeader: 'Available Collections',
      language: 'Language',
      submit: 'Import'
    },
    bookModal: {
      add: {
        title: 'Add Book',
        submit: 'Add Book'
      },
      edit: {
        title: 'Edit Book',
        submit: 'Edit Book'
      },
      cancel: 'Cancel',
      bookTitle: 'Title',
      bookDescription: 'Description',
      collection: 'Collection'
    },
    selectBookModal: {
      title: 'Select Book',
      cancel: 'Cancel'
    },
    collectionModal: {
      title: 'Collections',
      editDialog: 'Rename {value}',
      removeDialog: 'Remove {value}?',
      addDialog: 'Add new collection',
      add: 'Add',
      edit: 'Rename',
      cancel: 'Cancel',
      remove: 'Remove',
      permanentRemoval: 'This operation will also remove the books in the collection!',
      collection: 'Collection'
    }
  },
  providers: {
    chromecast: {
      session: 'session: ',
      messageReceived: 'received: ',
      error: 'error: ',
      permissionTitle: 'Allow access to your network',
      permission:
        'Android needs your permission before the app can find the Chromecast. In the settings, open Permissions and allow access to nearby devices or the local network.',
      cancel: 'Cancel',
      settings: 'Settings'
    }
  }
}
