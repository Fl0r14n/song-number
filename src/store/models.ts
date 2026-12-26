export type Digit = {
  pos: number
  val: number
}

export type Book = {
  title?: string
  description?: string
  thumb?: string
}

export type Song = {
  number: string
  title: string
  description: string
  notes: string
}

export type Language = {
  code?: string
  name?: string
}

export type BookResourceCollection = {
  name?: string
  description?: string
  thumb?: string
  paths: string[]
  selected?: boolean
}

export type BookCollection = {
  name?: string
  books?: Book[]
}

// books are persisted and re-imported, so compare by content rather than object identity
export const isSameBook = (a?: Book, b?: Book) => !!a && !!b && a.title === b.title && a.description === b.description

/** Adds what is new. A collection that is already there keeps its books, also the edited ones */
export const mergeCollections = (existing: BookCollection[], imported: BookCollection[]) => {
  const result = [...existing]
  for (const collection of imported) {
    const same = result.find(c => c.name === collection.name)
    if (!same) {
      result.push(collection)
      continue
    }
    const added = collection.books?.filter(book => !same.books?.some(b => isSameBook(b, book))) || []
    if (added.length) same.books = [...(same.books || []), ...added]
  }
  return result
}

/** 0, 4, 5 is song 45 */
export const toSongNumber = (digits: Digit[]) =>
  digits
    .map(d => d.val)
    .join('')
    .replace(/^0+/, '')
