export const en = {
  pages: {
    close: 'Close',
    tabs: {
      songs: 'Songs',
      announcements: 'Announcements',
      books: 'Books',
      settings: 'Settings'
    },
    cast: {
      connect: 'Connect to TV',
      connecting: 'Connecting to TV…',
      connected: 'Connected to TV',
      show: 'Show',
      stop: 'Stop',
      clear: 'Clear the TV',
      onTv: 'On TV: {value}',
      empty: 'Nothing on the TV'
    },
    noTv: {
      hint: 'No TV found. What to try',
      title: 'No TV found',
      wifi: 'Connect to the same Wi-Fi as the Chromecast, not to a guest network.',
      mobileData: 'Turn off mobile data for a moment.',
      dualBand:
        'In the Wi-Fi settings, turn off dual-band Wi-Fi, switching between networks and network acceleration, if your phone has them.',
      localNetwork: 'In the settings of the app, allow access to the local network.',
      retry: 'Try again'
    },
    main: {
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
      textArea: 'Text to show on the TV'
    },
    books: {
      empty: 'No books yet',
      emptyHint: 'Import a ready-made collection, or add your own book with the + button.',
      add: 'Add',
      addBook: 'Add a book',
      import: 'Import a collection',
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
