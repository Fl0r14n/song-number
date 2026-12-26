<template>
  <section>
    <header v-if="songs.length">
      <h2>{{ t('pages.main.songs') }}</h2>
      <ion-button class="clear" fill="clear" color="medium" size="small" :aria-label="t('pages.main.clearDialog')" @click="confirmClear()">
        <ion-icon slot="icon-only" :icon="close" />
      </ion-button>
    </header>
    <swipe-item v-for="song in songs" :key="objectKey(song)" @remove="remove(song)">
      <ion-item button :detail="false" :class="{ current: isCurrent(song) }" @click="pick(song)">
        <ion-thumbnail slot="start">
          <img v-if="findBook(song)?.thumb" :src="findBook(song)?.thumb" alt="" />
        </ion-thumbnail>
        <ion-text slot="start" class="number">{{ song.number }}</ion-text>
        <ion-label>
          <h3>{{ song.title }}</h3>
          <p v-if="song.notes">{{ song.notes }}</p>
        </ion-label>
        <ion-icon v-if="isOnTv(song)" slot="end" color="primary" :icon="tv" :aria-label="t('pages.main.onTv')" />
        <ion-button
          slot="end"
          fill="clear"
          color="medium"
          :aria-label="t('pages.main.removeSong', { value: song.number })"
          @click.stop="remove(song)">
          <ion-icon slot="icon-only" :icon="close" />
        </ion-button>
      </ion-item>
    </swipe-item>
    <ion-button class="add" expand="block" fill="outline" :disabled="!canAdd" @click="add()">
      <ion-icon slot="start" :icon="addOutline" />
      {{ t('pages.main.addSong') }}
    </ion-button>
  </section>
</template>
<script setup lang="ts">
  import { alertController, IonButton, IonIcon, IonItem, IonLabel, IonText, IonThumbnail } from '@ionic/vue'
  import { addOutline, close, tv } from 'ionicons/icons'
  import { storeToRefs } from 'pinia'
  import { useI18n } from 'vue-i18n'
  import SwipeItem from '@/layout/components/SwipeItem.vue'
  import { objectKey, useSongListStore } from '@/store'

  const { t } = useI18n()
  const songListStore = useSongListStore()
  const { isCurrent, isOnTv, findBook, add, pick, remove, clear } = songListStore
  const { songs, canAdd } = storeToRefs(songListStore)

  const confirmClear = async () => {
    const alert = await alertController.create({
      header: t('pages.main.clearDialog'),
      buttons: [
        { text: t('pages.books.cancel'), role: 'cancel' },
        { text: t('pages.main.clearSongs'), role: 'destructive', handler: () => void clear() }
      ]
    })
    await alert.present()
  }
</script>
<style scoped>
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  h2 {
    margin: 0;
    font-size: 1rem;
    font-weight: 600;
  }

  /* in line with the ones of the songs, which sit inside an item */
  .clear {
    margin-inline-end: 16px;
  }

  ion-thumbnail {
    --size: 40px;
    margin-inline-end: 12px;
  }

  .number {
    min-width: 2em;
    margin-inline-end: 12px;
    font-size: 1.5rem;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  .current .number {
    color: var(--ion-color-primary);
  }

  .add {
    margin-top: 12px;
  }
</style>
