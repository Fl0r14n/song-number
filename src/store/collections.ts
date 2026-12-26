import { Directory, Encoding, Filesystem } from '@capacitor/filesystem'
import { Preferences } from '@capacitor/preferences'
import { ref, toRaw, watch } from 'vue'
import { type BookCollection, readPreference, writePreference } from '@/store'

// up to version 5.1 everything was one value, which Android rewrites in full on any change of any setting
const STORAGE_ID_OLD = 'song-number-settings-collection'
const STORAGE_ID_FILES = 'song-number-settings-collection-files'
const FOLDER = 'collections'

const options = (name: string) => ({ path: `${FOLDER}/${name}`, directory: Directory.Data, encoding: Encoding.UTF8 })

const readCollection = async (name: string) => {
  const { data } = await Filesystem.readFile(options(name))
  return JSON.parse(data as string) as BookCollection
}

/**
 * The song books, one file per collection, and a list of the files in Preferences. A changed collection goes to a new file and the
 * old one is deleted after the list is written, so an app that is killed meanwhile finds either the old or the new state
 */
export const collectionsRef = (onError: (err: Error) => void) => {
  const collections = ref<BookCollection[]>([])
  const isLoaded = ref(false)
  const saved = new Map<BookCollection, { name: string; json: string }>()
  // kept in the list, because a file that can't be read now may be readable later
  const unreadable: string[] = []
  let last = Promise.resolve()

  const save = async () => {
    const names: string[] = []
    const current = new Set(collections.value.map(c => toRaw(c)))
    const outdated = [...saved].filter(([c]) => !current.has(c)).map(([c, { name }]) => ({ c, name }))
    const obsolete = outdated.map(o => o.name)
    for (const collection of current) {
      const json = JSON.stringify(collection)
      const file = saved.get(collection)
      if (file?.json === json) {
        names.push(file.name)
        continue
      }
      const name = `${crypto.randomUUID()}.json`
      await Filesystem.writeFile({ ...options(name), data: json, recursive: true })
      saved.set(collection, { name, json })
      names.push(name)
      if (file) obsolete.push(file.name)
    }
    await writePreference(STORAGE_ID_FILES, [...names, ...unreadable])
    for (const { c } of outdated) saved.delete(c)
    for (const name of obsolete) await Filesystem.deleteFile(options(name)).catch(() => {})
  }
  // one at a time: two at once would delete each other's files
  const queueSave = () => (last = last.then(save).catch(onError))

  const load = async () => {
    const names: string[] | undefined = await readPreference(STORAGE_ID_FILES)
    const old: BookCollection[] | undefined = await readPreference(STORAGE_ID_OLD)
    const stored: BookCollection[] = []
    for (const name of names || []) {
      try {
        const collection = await readCollection(name)
        saved.set(collection, { name, json: JSON.stringify(collection) })
        stored.push(collection)
      } catch (err) {
        unreadable.push(name)
        onError(err as Error)
      }
    }
    const isMigrating = !names && !!old
    const early = collections.value.map(c => toRaw(c))
    collections.value = [...stored, ...(isMigrating ? old : []), ...early]
    isLoaded.value = true
    watch(collections, queueSave, { deep: true })
    if (isMigrating) await save()
    else if (early.length) await queueSave()
    if (old) await Preferences.remove({ key: STORAGE_ID_OLD })
  }
  void load().catch(onError)

  return { collections, isLoaded }
}
