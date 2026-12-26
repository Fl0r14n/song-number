import { beforeEach, expect, test } from 'bun:test'
import { createPinia, setActivePinia } from 'pinia'
import { files, listeners, preferences, settle } from './fakes'

const { useSongBooksStore, useSongListStore, useSongNumberStore } = await import('@/store')

const glorie = { title: 'Glorie', description: 'Mielului', thumb: 'data:cover' }

const open = async () => {
  setActivePinia(createPinia())
  const [books, song, list] = [useSongBooksStore(), useSongNumberStore(), useSongListStore()]
  await settle()
  return { books, song, list }
}
const type = (song: ReturnType<typeof useSongNumberStore>, number: string) =>
  (song.digits = number.split('').map((val, pos) => ({ pos, val: Number(val) })))

beforeEach(() => {
  preferences.clear()
  files.clear()
})

test('lines songs up and brings them back with book, cover and notes', async () => {
  const { books, song, list } = await open()
  books.collections = [{ name: 'One', books: [glorie, { title: 'Bare' }] }]
  type(song, '045')
  song.book = glorie
  song.notes = 'Strofa 1'
  list.add()
  list.add()
  type(song, '007')
  song.book = { title: 'Bare' }
  song.notes = ''
  list.add()
  expect(list.songs.map(s => s.number)).toEqual(['45', '7'])

  expect(list.songs.map(s => list.findBook(s)?.thumb)).toEqual(['data:cover', undefined])

  list.pick(list.songs[0])
  expect([song.number, song.digits.length, song.notes]).toEqual(['45', 3, 'Strofa 1'])
  expect(song.book).toEqual(glorie)
  expect([list.isCurrent(list.songs[0]), list.isCurrent(list.songs[1]), list.canAdd]).toEqual([true, false, false])
  list.pick(list.songs[1])
  expect(song.book).toEqual({ title: 'Bare' })
})

test('keeps no covers, and is there after a restart', async () => {
  const first = await open()
  type(first.song, '1')
  first.song.book = glorie
  first.list.add()
  await settle()
  expect(preferences.get('song-number-settings-songs')).not.toContain('data:')
  const { list } = await open()
  expect(list.songs).toEqual([{ number: '1', title: 'Glorie', description: 'Mielului', notes: '' }])
  list.remove(list.songs[0])
  expect(list.songs).toEqual([])
})

test('a song longer than the digits on the screen keeps its number', async () => {
  const { song, list } = await open()
  type(song, '12345')
  list.add()
  type(song, '00')
  list.pick(list.songs[0])
  expect(song.number).toBe('12345')
})

test('marks the song that is on the TV', async () => {
  const { song, list } = await open()
  type(song, '45')
  song.book = glorie
  list.add()
  expect(list.isOnTv(list.songs[0])).toBe(false)
  listeners.message({ message: JSON.stringify({ type: 1, number: '45', notes: '', book: glorie }) })
  await settle()
  expect(list.isOnTv(list.songs[0])).toBe(true)
})
