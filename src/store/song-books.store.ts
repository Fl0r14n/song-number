import { defineStore } from 'pinia'
import type { Book, BookCollection, BookResourceCollection, Language } from '@/store'
import { collectionsRef, isSameBook, mergeCollections, storageRef, useLoggerStore } from '@/store'

const STORAGE_ID_DOWNLOADS = 'song-number-settings-downloads'
// inlined by Bun, which only recognises the literal expression: no destructuring
const DOWNLOADS = process.env.PUBLIC_DOWNLOADS

export const useSongBooksStore = defineStore('SongBooksStore', () => {
  const log = useLoggerStore()
  const endpoint = storageRef(STORAGE_ID_DOWNLOADS, DOWNLOADS)
  const { collections, isLoaded } = collectionsRef(err => log.error(err.message))
  const getJson = async <T>(url: string): Promise<T | undefined> => {
    try {
      const res = await fetch(url)
      if (!res.ok) throw new Error(`${res.status} ${res.statusText}: ${url}`)
      return await res.json()
    } catch (err) {
      log.error((err as Error).message)
    }
  }
  const defaultCover = () => getJson<Book>('/json/cover.json')
  // only the languages that have something to import
  const getCatalog = async () => {
    const languages = (await getJson<Language[]>(`${endpoint.value}/languages.json`)) || []
    const catalog = await Promise.all(languages.map(async l => ({ ...l, collections: (await getIndex(l.code || '')) || [] })))
    return catalog.filter(l => l.collections.length)
  }
  const getIndex = (lang: string) => getJson<BookResourceCollection[]>(`${endpoint.value}/index/${lang}/collections.json`)
  const getCollections = (paths: string[]) =>
    Promise.all(paths.map(path => getJson<BookCollection[]>(`${endpoint.value}${path}`))).then(v => v.flatMap(c => c || []))
  const importCollections = async (paths: string[]) => {
    collections.value = mergeCollections(collections.value, await getCollections(paths))
  }
  const addBook = (book: Book, collectionName: string) => {
    const collection = collections.value.find(c => c.name === collectionName)
    if (collection) {
      if (!collection.books || collection.books.length === undefined) {
        collection.books = []
      }
      collection.books.push(book)
    }
  }
  const deleteBook = (book: Book, collection: BookCollection) => {
    if (collection.books) {
      const idx = collection.books.findIndex(i => isSameBook(i, book))
      if (idx > -1) {
        collection.books.splice(idx, 1)
      }
    }
  }

  const editBook = (oldBook: Book, newBook: Book) => Object.assign(oldBook, newBook)

  return {
    endpoint,
    getCatalog,
    importCollections,
    collections,
    isLoaded,
    defaultCover,
    addBook,
    deleteBook,
    editBook
  }
})
