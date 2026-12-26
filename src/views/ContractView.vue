<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ContractDocument from '@/components/ContractDocument.vue'
import { useContractStore } from '@/stores/contract'

const store = useContractStore()
const route = useRoute()
const router = useRouter()

const contract = computed(() => {
  const id = typeof route.params.id === 'string' ? route.params.id : ''
  return store.byId(id)
})

watch(
  contract,
  (value) => {
    if (!value) router.replace('/')
  },
  { immediate: true },
)

function printDoc() {
  window.print()
}

function remove() {
  if (!contract.value) return
  if (window.confirm('این مبایعه‌نامه حذف شود؟')) {
    store.remove(contract.value.id)
    router.push('/')
  }
}
</script>

<template>
  <section v-if="contract" class="page doc-wrap mx-auto">
    <div class="page-head mb-4">
      <div>
        <h1 class="m-0 text-2xl">نمای مبایعه‌نامه</h1>
        <p class="mt-1 text-stone-600">چاپ بر اساس دو نسخه فروشنده و خریدار انجام می‌شود.</p>
      </div>
    </div>
    <div class="doc-toolbar flex flex-wrap gap-2">
      <button class="btn" type="button" @click="printDoc">چاپ دو نسخه</button>
      <RouterLink class="btn btn-secondary" :to="`/${contract.id}/edit`">ویرایش</RouterLink>
      <RouterLink class="btn btn-secondary" to="/">فهرست</RouterLink>
      <button class="btn btn-danger" type="button" @click="remove">حذف</button>
    </div>
    <ContractDocument :contract="contract" copy="seller" />
    <ContractDocument :contract="contract" copy="buyer" />
  </section>
</template>
