<template>
  <div class="ion-padding">
    <h2>{{ t('pages.noTv.title') }}</h2>
    <ol>
      <li v-for="step in steps" :key="step">{{ t(`pages.noTv.${step}`) }}</li>
    </ol>
    <ion-button expand="block" @click="modalController.dismiss(undefined, 'retry')">{{ t('pages.noTv.retry') }}</ion-button>
    <ion-button expand="block" fill="clear" @click="modalController.dismiss()">{{ t('pages.close') }}</ion-button>
  </div>
</template>
<script setup lang="ts">
  import { Capacitor } from '@capacitor/core'
  import { IonButton, modalController } from '@ionic/vue'
  import { useI18n } from 'vue-i18n'

  const { t } = useI18n()
  // Android never gets here without access to the local network: the plugin asks before it opens the picker
  const steps = Capacitor.getPlatform() === 'ios' ? ['wifi', 'localNetwork'] : ['wifi', 'mobileData', 'dualBand']
</script>
<style scoped>
  h2 {
    margin-top: 16px;
  }

  ol {
    padding-inline-start: 24px;
    line-height: 1.4;
  }

  li {
    margin-bottom: 12px;
  }
</style>
