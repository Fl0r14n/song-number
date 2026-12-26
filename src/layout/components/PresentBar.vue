<template>
  <ion-footer>
    <div class="bar">
      <div v-if="connected" class="tv">
        <button type="button" aria-live="polite" @click="readPresented()">
          <ion-icon :icon="tvOutline" aria-hidden="true" />
          <span>{{ tvText }}</span>
        </button>
        <ion-button v-if="presenting && !shown" fill="clear" color="danger" size="small" @click="clear()">
          {{ t('pages.cast.stopPresenting') }}
        </ion-button>
      </div>
      <ion-button v-if="!connected" class="main" expand="block" :disabled="castButton.disabled || connecting" @click="cast()">
        {{ t(connecting ? 'pages.cast.connecting' : 'pages.cast.connect') }}
      </ion-button>
      <ion-button v-else-if="shown" class="main" expand="block" color="danger" @click="clear()">
        {{ t('pages.cast.stopPresenting') }}
      </ion-button>
      <ion-button v-else class="main" expand="block" :disabled="disabled" @click="emit('present')">{{ label }}</ion-button>
    </div>
  </ion-footer>
</template>
<script setup lang="ts">
  import { IonButton, IonFooter, IonIcon } from '@ionic/vue'
  import { tvOutline } from 'ionicons/icons'
  import { storeToRefs } from 'pinia'
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { useSongNumberStore } from '@/store'

  // shown: the TV already displays exactly what this page would send
  defineProps<{ label: string; shown: boolean; disabled?: boolean }>()
  const emit = defineEmits<{ present: [] }>()
  const { t } = useI18n()
  const songNumberStore = useSongNumberStore()
  const { cast, clear, readPresented } = songNumberStore
  const { castButton, connected, connecting, onTv, presenting } = storeToRefs(songNumberStore)

  const tvText = computed(() => {
    const tv = onTv.value
    if (!tv) return t('pages.cast.connected')
    const value = tv.info || [tv.number, tv.title].filter(Boolean).join(' · ') || tv.notes
    return value ? t('pages.cast.onTv', { value }) : t('pages.cast.empty')
  })
</script>
<style scoped>
  /* the page scrolls behind it */
  ion-footer {
    background: var(--ion-background-color, #fff);
  }

  .bar {
    display: flex;
    flex-direction: column;
    gap: 4px;
    max-width: 720px;
    margin: 0 auto;
    padding: 8px 16px;
  }

  .tv {
    display: flex;
    align-items: center;
    min-width: 0;
    min-height: 36px;
  }

  .tv button {
    display: flex;
    flex: 1;
    align-items: center;
    gap: 8px;
    min-width: 0;
    padding: 8px 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-align: start;
  }

  .tv ion-icon {
    flex: none;
  }

  .tv span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .main {
    min-height: 52px;
    margin: 0;
    font-size: 1.125rem;
    font-weight: 600;
  }

  @media (orientation: landscape) and (max-height: 500px) {
    .bar {
      flex-direction: row;
      align-items: center;
      gap: 16px;
      padding: 4px 16px;
    }

    .tv,
    .main {
      flex: 1;
    }

    .main {
      min-height: 44px;
    }
  }
</style>
