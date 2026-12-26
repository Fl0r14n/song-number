import { defineStore, storeToRefs } from 'pinia'
import { computed } from 'vue'
import { isSameBook, type Song, storageRef, useSongBooksStore, useSongNumberStore } from '@/store'

const STORAGE_ID_SONGS = 'song-number-settings-songs'

const isSameSong = (a: Song, b: Song) => a.number === b.number && isSameBook(a, b) && a.notes === b.notes

/** The songs lined up for a service. They name their book, and its cover comes from the collections */
export const useSongListStore = defineStore('SongListStore', () => {
  const { digits, number, book, notes, onTv, presenting } = storeToRefs(useSongNumberStore())
  const { collections } = storeToRefs(useSongBooksStore())
  const songs = storageRef<Song[]>(STORAGE_ID_SONGS, [])

  const current = computed<Song>(() => ({
    number: number.value,
    title: book.value.title || '',
    description: book.value.description || '',
    notes: notes.value
  }))
  const isCurrent = (song: Song) => isSameSong(song, current.value)
  const isOnTv = (song: Song) => presenting.value && !!onTv.value && isSameSong(song, onTv.value)
  const canAdd = computed(() => !!number.value && !songs.value.some(isCurrent))

  const add = () => {
    if (canAdd.value) songs.value.push(current.value)
  }
  const findBook = ({ title, description }: Song) =>
    collections.value.flatMap(c => c.books || []).find(b => isSameBook({ title, description }, { ...b, description: b.description || '' }))
  const pick = (song: Song) => {
    const length = Math.max(digits.value.length, song.number.length)
    digits.value = song.number
      .padStart(length, '0')
      .split('')
      .map((val, pos) => ({ pos, val: Number(val) }))
    book.value = findBook(song) || { title: song.title, description: song.description }
    notes.value = song.notes
  }
  const remove = (song: Song) => (songs.value = songs.value.filter(s => s !== song))
  const clear = () => (songs.value = [])

  return { songs, canAdd, isCurrent, isOnTv, findBook, add, pick, remove, clear }
})
