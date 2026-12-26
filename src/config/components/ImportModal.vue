<template>
  <ion-header>
    <ion-toolbar>
      <ion-title class="ion-text-center">
        {{ t('pages.importModal.title') }}
      </ion-title>
      <ion-buttons slot="primary">
        <ion-button :aria-label="t('pages.close')" @click="modalController.dismiss()">
          <ion-icon slot="icon-only" :icon="close" />
        </ion-button>
      </ion-buttons>
    </ion-toolbar>
  </ion-header>
  <ion-content class="ion-padding">
    <ion-list>
      <ion-list-header>{{ t('pages.importModal.languageHeader') }}</ion-list-header>
      <ion-item>
        <ion-select v-model="language" :label="t('pages.importModal.language')">
          <ion-select-option v-for="value in catalog" :value="value" :key="value.code">{{ value.name }}</ion-select-option>
        </ion-select>
      </ion-item>
    </ion-list>
    <ion-list v-if="index">
      <ion-list-header>{{ t('pages.importModal.collectionsHeader') }}</ion-list-header>
      <ion-item v-for="(idx, i) of index" :key="i">
        <ion-checkbox slot="start" v-model="idx.selected" :aria-label="idx.name" />
        <ion-label>
          <h2>{{ idx.name }}</h2>
          <p>{{ idx.description }}</p>
        </ion-label>
        <ion-avatar>
          <img :src="idx.thumb" alt="id-thumb" v-if="idx.thumb" />
        </ion-avatar>
      </ion-item>
      <ion-button expand="block" color="primary" :disabled="!hasSelection" @click="importCollection()">
        <ion-icon slot="start" :icon="downloadOutline" />
        {{ t('pages.importModal.submit') }}
      </ion-button>
    </ion-list>
  </ion-content>
</template>
<script lang="ts" setup>
  import {
    IonAvatar,
    IonButton,
    IonButtons,
    IonCheckbox,
    IonContent,
    IonHeader,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonListHeader,
    IonSelect,
    IonSelectOption,
    IonTitle,
    IonToolbar,
    modalController
  } from '@ionic/vue'
  import { close, downloadOutline } from 'ionicons/icons'
  import { computed, onMounted, ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { type BookResourceCollection, type Language, useSongBooksStore } from '@/store'

  const { t } = useI18n()
  type Catalog = Language & { collections: BookResourceCollection[] }
  const language = ref<Catalog>()
  const catalog = ref<Catalog[]>()
  const index = computed(() => language.value?.collections)
  const hasSelection = computed(() => !!index.value?.find(idx => idx.selected))
  const { getCatalog, importCollections } = useSongBooksStore()

  onMounted(async () => {
    catalog.value = await getCatalog()
    if (catalog.value.length === 1) language.value = catalog.value[0]
  })

  const importCollection = async () => {
    const paths = new Set(index.value?.filter(v => v.selected).flatMap(v => v.paths))
    await importCollections([...paths])
    await modalController.dismiss(true)
  }
</script>
