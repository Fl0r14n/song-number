<template>
  <ion-page>
    <ion-header :translucent="true">
      <ion-toolbar>
        <ion-title>
          <ion-icon :icon="list" />
          {{ t('pages.tabs.books') }}
        </ion-title>
        <ion-buttons slot="primary">
          <ion-button :aria-label="t('pages.collectionModal.title')" @click="reorderCollections()">
            <ion-icon slot="icon-only" :icon="ellipsisVertical" />
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content :fullscreen="true" class="page with-fab">
      <div v-if="isLoaded && !collections.length" class="empty">
        <ion-icon :icon="libraryOutline" aria-hidden="true" />
        <h2>{{ t('pages.books.empty') }}</h2>
        <p>{{ t('pages.books.emptyHint') }}</p>
        <ion-button @click="importCollection()">
          <ion-icon slot="start" :icon="downloadOutline" />
          {{ t('pages.books.import') }}
        </ion-button>
      </div>
      <ion-item-group v-for="collection in collections" :key="objectKey(collection)">
        <ion-item-divider>
          <ion-label>{{ collection.name }}</ion-label>
          <ion-button v-if="reordered === collection" slot="end" fill="clear" @click="reordered = undefined">
            {{ t('pages.books.done') }}
          </ion-button>
          <ion-button
            v-else
            slot="end"
            fill="clear"
            color="medium"
            :aria-label="t('pages.books.options', { value: collection.name })"
            @click="openCollectionMenu(collection)">
            <ion-icon slot="icon-only" :icon="ellipsisVertical" />
          </ion-button>
        </ion-item-divider>
        <ion-reorder-group :disabled="reordered !== collection" @ionItemReorder="reorderBook(collection, $event)">
          <swipe-item
            v-for="b in collection.books"
            :key="objectKey(b)"
            editable
            :disabled="reordered === collection"
            @edit="editBook(b, collection)"
            @remove="removeBook(b, collection)">
            <ion-item :color="isSameBook(b, book) ? 'primary' : ''">
              <ion-thumbnail slot="start">
                <img :src="b.thumb" alt="" />
              </ion-thumbnail>
              <ion-label>
                <h2>{{ b.title }}</h2>
                <p>{{ b.description }}</p>
              </ion-label>
              <ion-button
                v-if="reordered !== collection"
                slot="end"
                fill="clear"
                :color="isSameBook(b, book) ? 'light' : 'medium'"
                :aria-label="t('pages.books.options', { value: b.title })"
                @click="openBookMenu(b, collection)">
                <ion-icon slot="icon-only" :icon="ellipsisVertical" />
              </ion-button>
              <ion-reorder slot="end" />
            </ion-item>
          </swipe-item>
        </ion-reorder-group>
      </ion-item-group>
      <ion-fab vertical="bottom" horizontal="end" slot="fixed">
        <ion-fab-button :aria-label="t('pages.books.add')" @click="openAddMenu()">
          <ion-icon :icon="add" />
        </ion-fab-button>
      </ion-fab>
    </ion-content>
  </ion-page>
</template>
<script setup lang="ts">
  import {
    alertController,
    IonButton,
    IonButtons,
    IonContent,
    IonFab,
    IonFabButton,
    IonHeader,
    IonIcon,
    IonItem,
    IonItemDivider,
    IonItemGroup,
    IonLabel,
    IonPage,
    IonReorder,
    IonReorderGroup,
    IonThumbnail,
    IonTitle,
    IonToolbar,
    type ItemReorderEventDetail,
    modalController
  } from '@ionic/vue'
  import { add, create, downloadOutline, ellipsisVertical, libraryOutline, list, reorderFourOutline, trash } from 'ionicons/icons'
  import { storeToRefs } from 'pinia'
  import { ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { useCollectionDialogs } from '@/books/collection-dialogs'
  import BookModal from '@/books/components/BookModal.vue'
  import CollectionModal from '@/books/components/CollectionModal.vue'
  import ImportModal from '@/books/components/ImportModal.vue'
  import SwipeItem from '@/layout/components/SwipeItem.vue'
  import { openMenu } from '@/layout/menu'
  import { type Book, type BookCollection, isSameBook, objectKey, useSongBooksStore, useSongNumberStore } from '@/store'

  const { t } = useI18n()
  const songNumberStore = useSongNumberStore()
  const { book } = storeToRefs(songNumberStore)
  const songBooksStore = useSongBooksStore()
  const { addBook: addToCollection, deleteBook: delFromCollection, editBook: editInCollection } = songBooksStore
  const { collections, isLoaded } = storeToRefs(songBooksStore)
  const { renameCollection, removeCollection } = useCollectionDialogs()
  const reordered = ref<BookCollection>()

  const addBook = async () => {
    const modal = await modalController.create({
      component: BookModal,
      componentProps: {
        book: {},
        collections: collections.value
      }
    })
    await modal.present()
    const { data } = await modal.onDidDismiss()
    if (data) {
      const { label } = data
      delete data.label
      addToCollection(data, label)
      book.value = data
    }
  }
  const importCollection = async () => {
    const modal = await modalController.create({
      component: ImportModal
    })
    await modal.present()
  }
  const reorderCollections = async () => {
    const modal = await modalController.create({
      component: CollectionModal
    })
    await modal.present()
  }
  const reorderBook = async (collection: BookCollection, { detail }: CustomEvent<ItemReorderEventDetail>) => {
    const { books } = collection
    if (books) books.splice(detail.to, 0, books.splice(detail.from, 1)[0])
    await detail.complete(false)
  }
  const editBook = async (b: Book, c: BookCollection) => {
    const modal = await modalController.create({
      component: BookModal,
      componentProps: {
        book: b,
        collection: c,
        collections: collections.value
      }
    })
    await modal.present()
    const { data } = await modal.onDidDismiss()
    if (data) {
      if (data.label === c.name) {
        delete data.label
        editInCollection(b, data)
      } else {
        delFromCollection(b, c)
        const { label } = data
        delete data.label
        addToCollection(data, label)
      }
      delete data.label
      book.value = data
    }
  }
  const removeBook = async (item: Book, collection: BookCollection) => {
    const confirm = await alertController.create({
      header: t('pages.books.removeBook', { value: item.title }),
      message: t('pages.books.permanentRemoval'),
      buttons: [
        { text: t('pages.books.cancel'), role: 'cancel' },
        { text: t('pages.books.remove'), role: 'destructive', handler: () => delFromCollection(item, collection) }
      ]
    })
    await confirm.present()
  }
  const openAddMenu = () =>
    openMenu(t('pages.books.add'), [
      { text: t('pages.books.addBook'), icon: add, run: addBook },
      { text: t('pages.books.import'), icon: downloadOutline, run: importCollection }
    ])
  const openBookMenu = (b: Book, collection: BookCollection) =>
    openMenu(b.title || '', [
      { text: t('pages.books.edit'), icon: create, run: () => editBook(b, collection) },
      { text: t('pages.books.delete'), icon: trash, isDestructive: true, run: () => removeBook(b, collection) }
    ])
  const openCollectionMenu = (collection: BookCollection) =>
    openMenu(collection.name || '', [
      { text: t('pages.collectionModal.edit'), icon: create, run: () => renameCollection(collection) },
      { text: t('pages.books.reorder'), icon: reorderFourOutline, run: () => (reordered.value = collection) },
      { text: t('pages.books.delete'), icon: trash, isDestructive: true, run: () => removeCollection(collection) }
    ])
</script>
<style scoped>
  .empty {
    padding: 48px 16px;
    text-align: center;
  }

  .empty > ion-icon {
    font-size: 4rem;
    opacity: 0.4;
  }
</style>
