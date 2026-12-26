import { beforeEach, expect, test } from 'bun:test'
import { createPinia, setActivePinia } from 'pinia'
import { listeners, preferences, sent, settle } from './fakes'

const { useSongNumberStore } = await import('@/store')

const fromTv = (data: any) => listeners.message({ message: JSON.stringify(data) })
const book = { title: 'Glorie', description: 'Mielului', thumb: 'data:image/webp;base64,AAAA' }

const connect = async () => {
  setActivePinia(createPinia())
  const store = useSongNumberStore()
  await settle()
  listeners.state({ state: 'connected' })
  await settle()
  return store
}

beforeEach(() => {
  preferences.clear()
  sent.length = 0
})

test('asks the TV what it shows after every connect', async () => {
  await connect()
  expect(sent).toEqual([{ type: 0 }])
})

test('sends the number first, then again with the cover', async () => {
  const store = await connect()
  store.digits = [
    { pos: 0, val: 4 },
    { pos: 1, val: 5 }
  ]
  store.book = book
  store.notes = 'Strofa 1'
  await store.presentNumber()
  const song = { type: 1, number: '45', notes: 'Strofa 1' }
  expect(sent.slice(1)).toEqual([
    { ...song, book: { title: 'Glorie', description: 'Mielului' } },
    { ...song, book }
  ])
})

test('leaves out the book that is already on the TV', async () => {
  const store = await connect()
  store.book = book
  store.digits = [{ pos: 0, val: 7 }]
  fromTv({ type: 1, number: '6', notes: '', book })
  await store.presentNumber()
  expect(sent.slice(1)).toEqual([{ type: 1, number: '7', notes: '' }])
  fromTv(sent[1])
  expect(store.onTv).toMatchObject({ number: '7', title: 'Glorie', hasCover: true })
  expect(store.isNumberShown).toBe(true)
})

test('shows what another phone presents', async () => {
  const store = await connect()
  fromTv({ type: 2, message: 'Bun venit' })
  expect(store.onTv?.info).toBe('Bun venit')
  expect([store.presenting, store.isInfoShown, store.isNumberShown]).toEqual([true, false, false])
  fromTv({ type: 3 })
  expect(store.presenting).toBe(false)
})

test('says that it leaves before it disconnects', async () => {
  const store = await connect()
  await store.cast()
  expect(sent.slice(1)).toEqual([{ type: 4 }, 'ended'])
})
