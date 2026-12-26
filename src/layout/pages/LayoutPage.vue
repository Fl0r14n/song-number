<template>
  <ion-page>
    <ion-tabs>
      <ion-router-outlet></ion-router-outlet>
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="main" href="/main">
          <ion-icon :icon="home" aria-hidden="true" />
          <ion-label>{{ t('pages.tabs.songs') }}</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="info" href="/info">
          <ion-icon :icon="informationCircle" aria-hidden="true" />
          <ion-label>{{ t('pages.tabs.announcements') }}</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="books" href="/books">
          <ion-icon :icon="list" aria-hidden="true" />
          <ion-label>{{ t('pages.tabs.books') }}</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="config" href="/config">
          <ion-icon :icon="settings" aria-hidden="true" />
          <ion-label>{{ t('pages.tabs.settings') }}</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  </ion-page>
</template>
<script setup lang="ts">
  import { IonIcon, IonLabel, IonPage, IonRouterOutlet, IonTabBar, IonTabButton, IonTabs } from '@ionic/vue'
  import { home, informationCircle, list, settings } from 'ionicons/icons'
  import { useI18n } from 'vue-i18n'

  const { t } = useI18n()
</script>
