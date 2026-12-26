<template>
  <ion-page>
    <ion-header :translucent="true">
      <ion-toolbar>
        <ion-title>
          <ion-icon :icon="informationCircle" />
          {{ t('pages.info.title') }}
        </ion-title>
        <ion-buttons slot="primary">
          <ion-fab-button :disabled="castButton.disabled" :color="castButton.color" @click="cast()">
            <ion-icon :src="castButton.src" />
          </ion-fab-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content :fullscreen="true" class="page">
      <ion-item>
        <ion-textarea clearInput :rows="6" :placeholder="t('pages.info.textArea')" v-model="info" />
      </ion-item>
    </ion-content>
    <present-bar :label="t('pages.info.show')" :shown="isInfoShown" :disabled="!info" @present="presentInfo()" />
  </ion-page>
</template>
<script setup lang="ts">
  import { IonButtons, IonContent, IonFabButton, IonHeader, IonIcon, IonItem, IonPage, IonTextarea, IonTitle, IonToolbar } from '@ionic/vue'
  import { informationCircle } from 'ionicons/icons'
  import { storeToRefs } from 'pinia'
  import { useI18n } from 'vue-i18n'
  import PresentBar from '@/layout/components/PresentBar.vue'
  import { useSongNumberStore } from '@/store'

  const { t } = useI18n()
  const songNumberStore = useSongNumberStore()
  const { cast, presentInfo } = songNumberStore
  const { info, castButton, isInfoShown } = storeToRefs(songNumberStore)
</script>
