import { mock } from 'bun:test'

/** What the phone has stored, and what the app and the TV said to each other */
export const preferences = new Map<string, string>()
export const files = new Map<string, string>()
export const sent: any[] = []
export const listeners: Record<string, (event: any) => void> = {}
export const picker = { nothingFound: false }
export const failing = { writes: false }

await mock.module('@capacitor/preferences', () => ({
  Preferences: {
    get: async ({ key }: any) => ({ value: preferences.get(key) ?? null }),
    set: async ({ key, value }: any) => void preferences.set(key, value),
    remove: async ({ key }: any) => void preferences.delete(key)
  }
}))

await mock.module('@capacitor/filesystem', () => ({
  Directory: { Data: 'DATA' },
  Encoding: { UTF8: 'utf8' },
  Filesystem: {
    readFile: async ({ path }: any) => {
      if (!files.has(path)) throw new Error(`no such file: ${path}`)
      return { data: files.get(path) }
    },
    writeFile: async ({ path, data }: any) => {
      if (failing.writes) throw new Error('disk full')
      files.set(path, data)
    },
    deleteFile: async ({ path }: any) => void files.delete(path)
  }
}))

await mock.module('@capacitor/camera', () => ({ Camera: {}, MediaTypeSelection: {} }))
await mock.module('@ionic/vue', () => ({ toastController: { create: async () => ({ present: async () => {} }) }, alertController: {} }))
await mock.module('cast-plugin', () => ({
  PERMISSION_DENIED: 'PERMISSION_DENIED',
  Cast: {
    addListener: async (name: string, listener: any) => (listeners[name] = listener),
    initialize: async () => {},
    requestSession: async () => ({ nothingFound: picker.nothingFound }),
    send: async ({ message }: any) => void sent.push(JSON.parse(message)),
    endSession: async () => void sent.push('ended')
  }
}))

export const settle = () => Bun.sleep(5)
