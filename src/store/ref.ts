import { Preferences } from '@capacitor/preferences'
import { ref, watch } from 'vue'

export const readPreference = async (key: string) => {
  try {
    const { value } = await Preferences.get({ key })
    return (value && JSON.parse(value)) || undefined
  } catch (err) {
    // corrupted or unreadable value: fall back to the initial one (it gets overwritten on the next change)
    console.warn(`storage: ignoring value of ${key}`, err)
    return undefined
  }
}

export const writePreference = (key: string, value: any) => Preferences.set({ key, value: JSON.stringify(value) })

export const storageRef = <T>(key: string, initial?: T, map?: (v: any) => T) => {
  const model = ref<T>(map?.(initial) || (initial as T))
  const write = () => writePreference(key, model.value)
  let isChanged = false
  const stopEarly = watch(model, () => (isChanged = true), { deep: true, flush: 'sync' })
  void readPreference(key).then(async v => {
    stopEarly()
    // what the user did while it was loading is newer than what was stored
    if (isChanged) await write()
    else model.value = map?.(v || initial) || v || initial
    watch(model, write, { deep: true })
  })
  return model
}
