<template>
  <div class="digit">
    <ion-button fill="outline" @click="change(1)">
      <ion-icon slot="icon-only" :icon="chevronUpOutline" />
    </ion-button>
    <input
      ref="inputRef"
      :value="model"
      :class="{ unused }"
      :aria-label="label"
      type="text"
      inputmode="numeric"
      enterkeyhint="done"
      autocomplete="off"
      @focus="cursorToEnd()"
      @click="cursorToEnd()"
      @input="onInput($event as InputEvent)"
      @keydown.up.prevent="change(1)"
      @keydown.down.prevent="change(-1)"
      @keydown.left.prevent="emit('move', -1)"
      @keydown.right.prevent="emit('move', 1)"
      @keydown.enter="inputRef?.blur()" />
    <ion-button fill="outline" @click="change(-1)">
      <ion-icon slot="icon-only" :icon="chevronDownOutline" />
    </ion-button>
  </div>
</template>
<script lang="ts" setup>
  import { IonButton, IonIcon } from '@ionic/vue'
  import { chevronDownOutline, chevronUpOutline } from 'ionicons/icons'
  import { ref } from 'vue'

  defineProps<{ label: string; unused: boolean }>()
  const model = defineModel<number>({ required: true })
  const emit = defineEmits<{ type: [digits: string]; erase: []; move: [by: number] }>()
  const inputRef = ref<HTMLInputElement>()

  const change = (by: number) => (model.value = (model.value + by + 10) % 10)

  // not select(): on Android that opens the cut/copy menu over the arrows
  const cursorToEnd = () => inputRef.value?.setSelectionRange(1, 1)

  const onInput = (e: InputEvent) => {
    const input = e.target as HTMLInputElement
    // data is what was just typed; a paste has none, so take the whole field
    const typed = (e.data ?? input.value).replace(/\D/g, '')
    if (e.inputType.startsWith('delete')) emit('erase')
    else if (typed) emit('type', typed)
    // the model may not have changed, and then Vue leaves the typed text in place
    input.value = String(model.value)
  }

  defineExpose({ focus: () => inputRef.value?.focus(), blur: () => inputRef.value?.blur() })
</script>
<style scoped>
  .digit {
    display: flex;
    flex: 1;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    min-width: 0;
    max-width: 80px;
  }

  input {
    width: 100%;
    padding: 8px 0;
    border: 2px solid transparent;
    border-radius: 12px;
    outline: none;
    background: var(--ion-color-light);
    color: inherit;
    font: inherit;
    font-size: clamp(2.5rem, 13vw, 4rem);
    font-weight: 600;
    line-height: 1;
    text-align: center;
    caret-color: transparent;
    font-variant-numeric: tabular-nums;
  }

  input:focus {
    border-color: var(--ion-color-primary);
  }

  .unused:not(:focus) {
    color: var(--ion-color-medium);
  }

  @media (orientation: landscape) and (max-height: 500px) {
    input {
      padding: 2px 0;
      font-size: 2.5rem;
    }
  }

  @media (orientation: landscape) and (max-height: 380px) {
    .digit {
      gap: 0;
    }

    ion-button {
      height: 32px;
      min-height: 0;
    }
  }
</style>
