<template>
  <div class="number">
    <song-digit
      v-for="(digit, i) in model"
      :key="digit.pos"
      ref="digitsRef"
      v-model="digit.val"
      :label="t('pages.main.digit', { value: i + 1 })"
      :unused="model.slice(0, i + 1).every(d => !d.val)"
      @type="type(i, $event)"
      @erase="erase(i)"
      @move="focus(i + $event)" />
  </div>
</template>
<script lang="ts" setup>
  import { ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import SongDigit from '@/main/components/SongDigit.vue'
  import { type Digit } from '@/store'

  const { t } = useI18n()
  const model = defineModel<Digit[]>({ required: true })
  const digitsRef = ref<InstanceType<typeof SongDigit>[]>([])
  const focus = (i: number) => digitsRef.value[i]?.focus()

  // like a one-time code: each digit moves on to the next box, and the last one closes the keyboard
  const type = (from: number, typed: string) => {
    const values = [...typed].slice(0, model.value.length - from)
    values.forEach((val, i) => (model.value[from + i].val = Number(val)))
    const next = from + values.length
    if (next < model.value.length) focus(next)
    else digitsRef.value[from]?.blur()
  }

  const erase = (i: number) => {
    model.value[i].val = 0
    focus(i - 1)
  }
</script>
<style scoped>
  .number {
    display: flex;
    justify-content: center;
    gap: 8px;
  }
</style>
