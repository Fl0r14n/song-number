<template>
  <ion-page>
    <ion-header :translucent="true">
      <ion-toolbar>
        <ion-title>
          <ion-icon :icon="settings" />
          {{ t('pages.tabs.settings') }}
        </ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content :fullscreen="true" class="page">
      <ion-item-group>
        <ion-item-divider>
          <ion-label>{{ t('pages.tabs.settings') }}</ion-label>
        </ion-item-divider>
        <ion-item>
          <ion-toggle v-model="debug">{{ t('pages.config.debug') }}</ion-toggle>
        </ion-item>
        <ion-item>
          <ion-select v-model="digitsLength" :label="t('pages.config.digits')">
            <ion-select-option v-for="value in possibleDigits" :value="value" :key="value">{{ value }}</ion-select-option>
          </ion-select>
        </ion-item>
        <ion-item>
          <ion-input v-model="endpoint" :label="t('pages.config.collections')" label-placement="floating" />
        </ion-item>
      </ion-item-group>
    </ion-content>
  </ion-page>
</template>
<script setup lang="ts">
  import {
    IonContent,
    IonHeader,
    IonIcon,
    IonInput,
    IonItem,
    IonItemDivider,
    IonItemGroup,
    IonLabel,
    IonPage,
    IonSelect,
    IonSelectOption,
    IonTitle,
    IonToggle,
    IonToolbar
  } from '@ionic/vue'
  import { settings } from 'ionicons/icons'
  import { storeToRefs } from 'pinia'
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { LogLevel, useLoggerStore, useSongBooksStore, useSongNumberStore } from '@/store'

  const { t } = useI18n()
  const possibleDigits = [1, 2, 3, 4, 5]
  const songNumberStore = useSongNumberStore()
  const { digitsLength } = storeToRefs(songNumberStore)
  const { logLevel } = storeToRefs(useLoggerStore())
  const debug = computed({
    get: () => logLevel.value === LogLevel.DEBUG,
    set: value => (logLevel.value = (value && LogLevel.DEBUG) || LogLevel.INFO)
  })
  const { endpoint } = storeToRefs(useSongBooksStore())
</script>
