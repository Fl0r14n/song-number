<template>
  <ion-footer>
    <div class="bar">
      <button
        type="button"
        class="tv"
        aria-live="polite"
        :disabled="connecting || castButton.disabled"
        @click="connected ? readPresented() : cast()">
        <ion-icon :icon="tvOutline" aria-hidden="true" />
        <span class="text">
          <span>{{ tvText }}</span>
          <small v-if="tvNotes">{{ tvNotes }}</small>
        </span>
      </button>
      <ion-button v-if="presenting" class="clear" fill="clear" color="medium" :aria-label="t('pages.cast.clear')" @click="clear()">
        <ion-icon slot="icon-only" :icon="close" />
      </ion-button>
      <ion-fab-button v-if="shown" class="main" color="danger" :aria-label="t('pages.cast.stop')" @click="clear()">
        <ion-icon :icon="square" />
      </ion-fab-button>
      <ion-fab-button
        v-else
        class="main"
        color="success"
        :disabled="!connected || disabled"
        :aria-label="t('pages.cast.show')"
        @click="emit('present')">
        <ion-icon :icon="play" />
      </ion-fab-button>
    </div>
  </ion-footer>
</template>
<script setup lang="ts">
  import { IonButton, IonFabButton, IonFooter, IonIcon } from '@ionic/vue'
  import { close, play, square, tvOutline } from 'ionicons/icons'
  import { storeToRefs } from 'pinia'
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { type OnTv, useSongNumberStore } from '@/store'

  // shown: the TV already displays exactly what this page would send
  defineProps<{ shown: boolean; disabled?: boolean }>()
  const emit = defineEmits<{ present: [] }>()
  const { t } = useI18n()
  const songNumberStore = useSongNumberStore()
  const { cast, clear, readPresented } = songNumberStore
  const { castButton, connected, connecting, onTv, presenting } = storeToRefs(songNumberStore)

  const song = (tv: OnTv) => [tv.number, tv.title].filter(Boolean).join(' · ')
  const tvText = computed(() => {
    if (!connected.value) return t(connecting.value ? 'pages.cast.connecting' : 'pages.cast.connect')
    const tv = onTv.value
    if (!tv) return t('pages.cast.connected')
    const value = tv.info || song(tv) || tv.notes
    return value ? t('pages.cast.onTv', { value }) : t('pages.cast.empty')
  })
  const tvNotes = computed(() => (onTv.value && song(onTv.value) && onTv.value.notes) || '')
</script>
<style scoped>
  /* the page scrolls behind it */
  ion-footer {
    background: var(--ion-background-color, #fff);
  }

  .bar {
    display: flex;
    align-items: center;
    gap: 4px;
    max-width: 720px;
    margin: 0 auto;
    padding: 8px 16px;
  }

  .tv {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
    min-height: 48px;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-align: start;
  }

  .tv ion-icon {
    flex: none;
  }

  .text {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .text > * {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .clear {
    flex: none;
  }

  .main {
    flex: none;
    margin: 0;
    margin-inline-start: auto;
  }

  @media (orientation: landscape) and (max-height: 500px) {
    .bar {
      padding: 4px 16px;
    }

    .main {
      width: 48px;
      height: 48px;
    }
  }
</style>
