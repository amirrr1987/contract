<script setup lang="ts">
import { computed } from 'vue'
import {
  JALALI_MONTHS,
  formatJalaliParts,
  jalaliMonthLength,
  jalaliYearOptions,
  parseJalaliDate,
  todayJalali,
} from '@/utils/jalali'
import { toFaDigits } from '@/utils/format'

const model = defineModel<string>({ required: true })

const parts = computed(() => parseJalaliDate(model.value) ?? parseJalaliDate(todayJalali())!)

const years = jalaliYearOptions(parts.value.year)
const days = computed(() => {
  const length = jalaliMonthLength(parts.value.year, parts.value.month)
  return Array.from({ length }, (_, index) => index + 1)
})

function update(next: Partial<{ year: number; month: number; day: number }>) {
  const year = next.year ?? parts.value.year
  const month = next.month ?? parts.value.month
  const maxDay = jalaliMonthLength(year, month)
  const day = Math.min(next.day ?? parts.value.day, maxDay)
  model.value = formatJalaliParts({ year, month, day })
}
</script>

<template>
  <div class="split-input">
    <select :value="parts.year" aria-label="سال" @change="update({ year: Number(($event.target as HTMLSelectElement).value) })">
      <option v-for="year in years" :key="year" :value="year">{{ toFaDigits(year) }}</option>
    </select>
    <select :value="parts.month" aria-label="ماه" @change="update({ month: Number(($event.target as HTMLSelectElement).value) })">
      <option v-for="(month, index) in JALALI_MONTHS" :key="month" :value="index + 1">
        {{ month }}
      </option>
    </select>
    <select :value="parts.day" aria-label="روز" @change="update({ day: Number(($event.target as HTMLSelectElement).value) })">
      <option v-for="day in days" :key="day" :value="day">{{ toFaDigits(day) }}</option>
    </select>
  </div>
</template>
