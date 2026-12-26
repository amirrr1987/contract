<script setup lang="ts">
import { computed } from 'vue'
import { pad2 } from '@/utils/jalali'
import { toFaDigits } from '@/utils/format'

const model = defineModel<string>({ required: true })

const hours = Array.from({ length: 24 }, (_, index) => index)
const minutes = Array.from({ length: 60 }, (_, index) => index)

const hour = computed(() => {
  const value = Number(model.value.split(':')[0])
  return Number.isInteger(value) && value >= 0 && value <= 23 ? value : 0
})

const minute = computed(() => {
  const value = Number(model.value.split(':')[1])
  return Number.isInteger(value) && value >= 0 && value <= 59 ? value : 0
})

function setHour(value: number) {
  model.value = `${pad2(value)}:${pad2(minute.value)}`
}

function setMinute(value: number) {
  model.value = `${pad2(hour.value)}:${pad2(value)}`
}
</script>

<template>
  <div class="split-input time-input">
    <select :value="hour" aria-label="ساعت" @change="setHour(Number(($event.target as HTMLSelectElement).value))">
      <option v-for="item in hours" :key="item" :value="item">{{ toFaDigits(pad2(item)) }}</option>
    </select>
    <span>:</span>
    <select :value="minute" aria-label="دقیقه" @change="setMinute(Number(($event.target as HTMLSelectElement).value))">
      <option v-for="item in minutes" :key="item" :value="item">{{ toFaDigits(pad2(item)) }}</option>
    </select>
  </div>
</template>
