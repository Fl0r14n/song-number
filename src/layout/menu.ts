import { type ActionSheetButton, actionSheetController } from '@ionic/vue'
import { i18n } from '@/i18n'

export type MenuEntry = { text: string; icon: string; isDestructive?: boolean; run: () => unknown }

/** Lets the user choose what to do with something, and does it once the menu is gone */
export const openMenu = async (header: string, entries: MenuEntry[]) => {
  const buttons: ActionSheetButton<MenuEntry>[] = entries.map(entry => ({
    text: entry.text,
    icon: entry.icon,
    role: entry.isDestructive ? 'destructive' : undefined,
    data: entry
  }))
  const menu = await actionSheetController.create({
    header,
    buttons: [...buttons, { text: i18n.global.t('pages.books.cancel'), role: 'cancel' }]
  })
  await menu.present()
  const { data } = await menu.onDidDismiss<MenuEntry>()
  await data?.run()
}
