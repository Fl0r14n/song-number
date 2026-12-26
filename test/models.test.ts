import { expect, test } from 'bun:test'
import { isSameBook, mergeCollections, toSongNumber } from '@/store/models'

const digits = (text: string) => text.split('').map((c, pos) => ({ pos, val: Number(c) }))

test.each([
  ['045', '45'],
  ['100', '100'],
  ['007', '7'],
  ['000', ''],
  ['', '']
])('digits %p are song %p', (typed, song) => {
  expect(toSongNumber(digits(typed))).toBe(song)
})

test('books are the same by content, not by cover', () => {
  expect(isSameBook({ title: 'A', description: 'b', thumb: '1' }, { title: 'A', description: 'b' })).toBe(true)
  expect(isSameBook({ title: 'A', description: 'b' }, { title: 'A' })).toBe(false)
  expect(isSameBook(undefined, undefined)).toBe(false)
})

test('importing again adds only what is new', () => {
  const mine = [{ name: 'One', books: [{ title: 'A', thumb: 'my photo' }] }]
  const merged = mergeCollections(mine, [
    { name: 'One', books: [{ title: 'A', thumb: 'original' }, { title: 'B' }] },
    { name: 'Two', books: [{ title: 'C' }] },
    { name: 'Two', books: [{ title: 'C' }] }
  ])
  expect(merged).toEqual([
    { name: 'One', books: [{ title: 'A', thumb: 'my photo' }, { title: 'B' }] },
    { name: 'Two', books: [{ title: 'C' }] }
  ])
})
