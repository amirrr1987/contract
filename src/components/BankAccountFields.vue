<script setup lang="ts">
import { computed } from 'vue'
import type { AccountKind } from '@/types/contract'
import {
  ACCOUNT_KIND_LABEL,
  accountPlaceholder,
  normalizeAccountValue,
} from '@/utils/bank'

const kind = defineModel<AccountKind>('kind', { required: true })
const value = defineModel<string>('value', { required: true })

defineProps<{
  role: string
}>()

const kinds: AccountKind[] = ['card', 'sheba', 'account']

const placeholder = computed(() => accountPlaceholder(kind.value))

function onKindChange(event: Event) {
  kind.value = (event.target as HTMLSelectElement).value as AccountKind
  value.value = ''
}

function onValueInput(event: Event) {
  const input = event.target as HTMLInputElement
  value.value = normalizeAccountValue(kind.value, input.value)
  input.value = value.value
}
</script>

<template>
  <div class="field">
    <label>نوع شماره {{ role }}</label>
    <select :value="kind" @change="onKindChange">
      <option v-for="item in kinds" :key="item" :value="item">
        {{ ACCOUNT_KIND_LABEL[item] }}
      </option>
    </select>
  </div>
  <div class="field">
    <label>شماره {{ ACCOUNT_KIND_LABEL[kind] }} {{ role }}</label>
    <input :value="value" :placeholder="placeholder" @input="onValueInput" />
  </div>
</template>
