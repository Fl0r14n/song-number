import { Capacitor, registerPlugin } from '@capacitor/core'

/** each one as #rrggbb */
export type Accent = { color: string; contrast: string; shade: string; tint: string }

export type PhoneColors = { light: Accent; dark: Accent }

export interface ThemePlugin {
  /** nothing in it before Android 12, which has no such colours */
  getColors(): Promise<Partial<PhoneColors>>
}

const Theme = registerPlugin<ThemePlugin>('Theme')

export const getPhoneColors = async () => {
  if (!Capacitor.isPluginAvailable('Theme')) return undefined
  const { light, dark } = await Theme.getColors()
  return light && dark ? { light, dark } : undefined
}
