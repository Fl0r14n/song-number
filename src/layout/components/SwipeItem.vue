<template>
  <ion-item-sliding ref="sliding" :disabled="disabled">
    <slot />
    <ion-item-options v-if="editable" side="start">
      <ion-item-option color="medium" :aria-label="t('pages.books.edit')" @click="choose('edit')">
        <ion-icon slot="icon-only" :icon="create" />
      </ion-item-option>
    </ion-item-options>
    <ion-item-options side="end">
      <ion-item-option color="danger" :aria-label="t('pages.books.delete')" @click="choose('remove')">
        <ion-icon slot="icon-only" :icon="trash" />
      </ion-item-option>
    </ion-item-options>
  </ion-item-sliding>
</template>
<script setup lang="ts">
  import { IonIcon, IonItemOption, IonItemOptions, IonItemSliding } from '@ionic/vue'
  import { create, trash } from 'ionicons/icons'
  import { useTemplateRef } from 'vue'
  import { useI18n } from 'vue-i18n'

  // a shortcut only: nobody can see that an item can be swiped, so the same has to be reachable by a button on it
  defineProps<{ editable?: boolean; disabled?: boolean }>()
  const emit = defineEmits<{ edit: []; remove: [] }>()
  const { t } = useI18n()
  const sliding = useTemplateRef<InstanceType<typeof IonItemSliding>>('sliding')

  const choose = async (action: 'edit' | 'remove') => {
    await sliding.value?.$el.close()
    if (action === 'edit') emit('edit')
    else emit('remove')
  }
</script>
