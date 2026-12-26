<script setup lang="ts">
import type { SaleContract } from '@/types/contract'
import { blank, toFaDigits } from '@/utils/format'

defineProps<{
  contract: SaleContract
  variant: 'page' | 'final'
}>()

function show(value: string): string {
  return toFaDigits(blank(value))
}
</script>

<template>
  <div :class="variant === 'page' ? 'sheet-signs' : 'sign-grid'">
    <div class="sign-box">
      <p>فروشنده: {{ show(contract.seller.fullName) }}</p>
      <p>امضا و اثر انگشت:</p>
    </div>
    <div class="sign-box">
      <p>خریدار: {{ show(contract.buyer.fullName) }}</p>
      <p>امضا و اثر انگشت:</p>
    </div>
    <div class="sign-box">
      <p>شاهد: {{ show(contract.witness1Name) }}</p>
      <p>امضا و اثر انگشت:</p>
    </div>
    <div class="sign-box">
      <p>شاهد: {{ show(contract.witness2Name) }}</p>
      <p>امضا و اثر انگشت:</p>
    </div>
  </div>
</template>
