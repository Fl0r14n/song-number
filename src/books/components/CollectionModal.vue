<template>
  <ion-header>
    <ion-toolbar>
      <ion-title class="ion-text-center">
        {{ t('pages.collectionModal.title') }}
      </ion-title>
      <ion-buttons slot="primary">
        <ion-button :aria-label="t('pages.close')" @click="dismiss()">
          <ion-icon slot="icon-only" :icon="close" />
        </ion-button>
      </ion-buttons>
    </ion-toolbar>
  </ion-header>
  <ion-content class="ion-padding">
    <ion-reorder-group :disabled="false" @ionItemReorder="reorderCollection($event)">
      <swipe-item
        v-for="collection in collections"
        :key="objectKey(collection)"
        editable
        @edit="renameCollection(collection)"
        @remove="removeCollection(collection)">
        <ion-item>
          <ion-reorder slot="start" />
          <ion-label>{{ collection.name }}</ion-label>
          <ion-button
            slot="end"
            fill="clear"
            color="medium"
            :aria-label="t('pages.books.options', { value: collection.name })"
            @click="openCollectionMenu(collection)">
            <ion-icon slot="icon-only" :icon="ellipsisVertical" />
          </ion-button>
        </ion-item>
      </swipe-item>
    </ion-reorder-group>
    <ion-fab vertical="bottom" horizontal="end" slot="fixed">
      <ion-fab-button @click="addCollection()">
        <ion-icon :icon="add" />
      </ion-fab-button>
    </ion-fab>
  </ion-content>
</template>
<script lang="ts" setup>
  import {
    IonButton,
    IonButtons,
    IonContent,
    IonFab,
    IonFabButton,
    IonHeader,
    IonIcon,
    IonItem,
    IonLabel,
    IonReorder,
    IonReorderGroup,
    IonTitle,
    IonToolbar,
    type ItemReorderEventDetail,
    modalController
  } from '@ionic/vue'
  import { add, close, create, ellipsisVertical, trash } from 'ionicons/icons'
  import { storeToRefs } from 'pinia'
  import { useI18n } from 'vue-i18n'
  import { useCollectionDialogs } from '@/books/collection-dialogs'
  import SwipeItem from '@/layout/components/SwipeItem.vue'
  import { openMenu } from '@/layout/menu'
  import { type BookCollection, objectKey, useSongBooksStore } from '@/store'

  const { t } = useI18n()
  const { dismiss } = modalController
  const { collections } = storeToRefs(useSongBooksStore())
  const { addCollection, renameCollection, removeCollection } = useCollectionDialogs()

  const openCollectionMenu = (collection: BookCollection) =>
    openMenu(collection.name || '', [
      { text: t('pages.collectionModal.edit'), icon: create, run: () => renameCollection(collection) },
      { text: t('pages.books.delete'), icon: trash, isDestructive: true, run: () => removeCollection(collection) }
    ])
  const reorderCollection = async ({ detail }: CustomEvent<ItemReorderEventDetail>) => {
    collections.value.splice(detail.to, 0, collections.value.splice(detail.from, 1)[0])
    await detail.complete(false)
  }
</script>
