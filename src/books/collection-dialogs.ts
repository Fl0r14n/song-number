import { alertController } from '@ionic/vue'
import { storeToRefs } from 'pinia'
import { useI18n } from 'vue-i18n'
import { type BookCollection, useSongBooksStore } from '@/store'

/** The dialogs around a collection, for the Books page and the list of collections */
export const useCollectionDialogs = () => {
  const { t } = useI18n()
  const { collections } = storeToRefs(useSongBooksStore())

  const askName = async (header: string, submit: string, value: string, save: (name: string) => void) => {
    const alert = await alertController.create({
      header,
      inputs: [{ name: 'label', type: 'text', placeholder: t('pages.collectionModal.collection'), value }],
      buttons: [
        { text: t('pages.collectionModal.cancel'), role: 'cancel' },
        {
          text: submit,
          handler: ({ label }: { label: string }) => {
            const name = label.trim()
            if (name) save(name)
            return !!name
          }
        }
      ]
    })
    await alert.present()
  }

  const addCollection = () =>
    askName(t('pages.collectionModal.addDialog'), t('pages.collectionModal.add'), '', name => collections.value.push({ name }))

  const renameCollection = (collection: BookCollection) =>
    askName(
      t('pages.collectionModal.editDialog', { value: collection.name }),
      t('pages.collectionModal.edit'),
      collection.name || '',
      name => (collection.name = name)
    )

  const removeCollection = async (collection: BookCollection) => {
    const alert = await alertController.create({
      header: t('pages.collectionModal.removeDialog', { value: collection.name }),
      message: t('pages.collectionModal.permanentRemoval'),
      buttons: [
        { text: t('pages.collectionModal.cancel'), role: 'cancel' },
        {
          text: t('pages.collectionModal.remove'),
          role: 'destructive',
          handler: () => {
            const idx = collections.value.indexOf(collection)
            if (idx > -1) collections.value.splice(idx, 1)
          }
        }
      ]
    })
    await alert.present()
  }

  return { addCollection, renameCollection, removeCollection }
}
