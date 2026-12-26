<template>
  <ion-page>
    <ion-header :translucent="true">
      <ion-toolbar>
        <ion-title>
          <ion-icon :icon="musicalNotes" />
          {{ t('pages.tabs.songs') }}
        </ion-title>
        <ion-buttons slot="primary">
          <ion-fab-button :disabled="castButton.disabled" :color="castButton.color" @click="cast()">
            <ion-icon :src="castButton.src" />
          </ion-fab-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content :fullscreen="true" class="page">
      <div class="song">
        <song-number v-model="digits" />
        <div class="details">
          <ion-item button :detail="false" @click="openSelectBookModal()">
            <ion-thumbnail slot="start" v-if="book?.thumb">
              <img :src="book.thumb" alt="book-thumb" />
            </ion-thumbnail>
            <ion-label>
              <template v-if="book.title">
                <h3>{{ book.title }}</h3>
                <p>{{ book.description }}</p>
              </template>
              <h2 v-else>{{ t('pages.main.book') }}</h2>
            </ion-label>
          </ion-item>
          <ion-item>
            <ion-input clear-input v-model="notes" :label="t('pages.main.notes')" label-placement="floating" />
          </ion-item>
        </div>
        <song-list class="songs" />
      </div>
    </ion-content>
    <present-bar :shown="isNumberShown" @present="presentNumber()" />
  </ion-page>
</template>
<script setup lang="ts">
  import {
    IonButtons,
    IonContent,
    IonFabButton,
    IonHeader,
    IonIcon,
    IonInput,
    IonItem,
    IonLabel,
    IonPage,
    IonThumbnail,
    IonTitle,
    IonToolbar,
    modalController,
    useIonRouter
  } from '@ionic/vue'
  import { musicalNotes } from 'ionicons/icons'
  import { storeToRefs } from 'pinia'
  import { useI18n } from 'vue-i18n'
  import PresentBar from '@/layout/components/PresentBar.vue'
  import SelectBookModal from '@/main/components/SelectBookModal.vue'
  import SongList from '@/main/components/SongList.vue'
  import SongNumber from '@/main/components/SongNumber.vue'
  import { useSongBooksStore, useSongNumberStore } from '@/store'

  const { t } = useI18n()
  const router = useIonRouter()
  const songNumberStore = useSongNumberStore()
  const { cast, presentNumber } = songNumberStore
  const { book, notes, castButton, digits, isNumberShown } = storeToRefs(songNumberStore)
  const { collections, isLoaded } = storeToRefs(useSongBooksStore())

  const openSelectBookModal = async () => {
    // nothing to choose from yet: the Books page offers the import
    if (isLoaded.value && !collections.value.length) {
      router.push({ name: 'books' })
      return
    }
    const modal = await modalController.create({
      component: SelectBookModal,
      componentProps: { book: book.value }
    })
    await modal.present()
    const { data } = await modal.onDidDismiss()
    if (data) {
      book.value = data
    }
  }
</script>
<style scoped>
  .song {
    display: grid;
    gap: 16px;
  }

  @media (max-height: 600px) {
    ion-content {
      --padding-top: 8px;
    }

    .song {
      gap: 8px;
    }
  }

  @media (orientation: landscape) and (max-height: 500px) {
    .song {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px 32px;
      align-items: center;
    }

    .songs {
      grid-column: 1 / -1;
    }
  }
</style>
