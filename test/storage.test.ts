import { beforeEach, expect, test } from 'bun:test'
import { failing, files, preferences, settle } from './fakes'

const { collectionsRef, storageRef } = await import('@/store')

const OLD = 'song-number-settings-collection'
const LIST = 'song-number-settings-collection-files'
const stored = () => JSON.parse(preferences.get(LIST) || '[]').map((name: string) => JSON.parse(files.get(`collections/${name}`) || 'null'))
const errors: string[] = []
const open = async () => {
  const opened = collectionsRef(err => errors.push(err.message))
  await settle()
  return opened
}

beforeEach(() => {
  preferences.clear()
  files.clear()
  errors.length = 0
  failing.writes = false
})

test('a setting is loaded, and written when it changes', async () => {
  preferences.set('k', '"stored"')
  const value = storageRef('k', 'initial')
  expect(value.value).toBe('initial')
  await settle()
  expect(value.value).toBe('stored')
  value.value = 'new'
  await settle()
  expect(preferences.get('k')).toBe('"new"')
})

test('a change made while the setting still loads is kept', async () => {
  preferences.set('k', '"stored"')
  const value = storageRef('k', 'initial')
  value.value = 'typed early'
  await settle()
  expect(value.value).toBe('typed early')
  expect(preferences.get('k')).toBe('"typed early"')
})

test('books of version 5.1 move to files', async () => {
  const old = [{ name: 'One', books: [{ title: 'A', thumb: 'x' }] }, { name: 'Two' }]
  preferences.set(OLD, JSON.stringify(old))
  const { collections } = await open()
  expect(collections.value).toEqual(old)
  expect(stored()).toEqual(old)
  expect(preferences.has(OLD)).toBe(false)
  expect((await open()).collections.value).toEqual(old)
})

test('books of version 5.1 stay where they are when moving them fails', async () => {
  preferences.set(OLD, '[{"name":"One"}]')
  failing.writes = true
  expect((await open()).collections.value).toEqual([{ name: 'One' }])
  expect(errors).toEqual(['disk full'])
  expect(preferences.has(OLD)).toBe(true)
  failing.writes = false
  expect((await open()).collections.value).toEqual([{ name: 'One' }])
  expect(preferences.has(OLD)).toBe(false)
})

test('an edit writes only its own collection', async () => {
  const { collections } = await open()
  collections.value = [{ name: 'One' }, { name: 'Two' }]
  await settle()
  const [one, two] = JSON.parse(preferences.get(LIST) || '')
  collections.value[1].books = [{ title: 'New' }]
  await settle()
  const after = JSON.parse(preferences.get(LIST) || '')
  expect(after[0]).toBe(one)
  expect(after[1]).not.toBe(two)
  expect(stored()).toEqual([{ name: 'One' }, { name: 'Two', books: [{ title: 'New' }] }])
  expect(files.size).toBe(2)
})

test('order and removal are kept', async () => {
  const { collections } = await open()
  collections.value = [{ name: 'One' }, { name: 'Two' }, { name: 'Three' }]
  await settle()
  collections.value.splice(0, 0, collections.value.splice(2, 1)[0])
  collections.value.splice(1, 1)
  await settle()
  expect(stored()).toEqual([{ name: 'Three' }, { name: 'Two' }])
  expect(files.size).toBe(2)
})

test('a file that cannot be read is not forgotten', async () => {
  const { collections } = await open()
  collections.value = [{ name: 'One' }, { name: 'Two' }]
  await settle()
  const [one] = JSON.parse(preferences.get(LIST) || '')
  const content = files.get(`collections/${one}`) || ''
  files.delete(`collections/${one}`)
  const second = await open()
  expect(second.collections.value).toEqual([{ name: 'Two' }])
  second.collections.value.push({ name: 'Three' })
  await settle()
  files.set(`collections/${one}`, content)
  expect((await open()).collections.value.map(c => c.name)).toEqual(['Two', 'Three', 'One'])
})
