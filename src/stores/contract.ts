import { computed } from 'vue'
import { defineStore } from 'pinia'
import { useLocalStorage } from '@vueuse/core'
import {
  cloneContract,
  emptyContract,
  emptyGuarantee,
  type GuaranteeCheck,
  type SaleContract,
} from '@/types/contract'
import { inferAccountKind, normalizeAccountValue } from '@/utils/bank'
import { digitsOnly } from '@/utils/format'
import { normalizeJalaliDate, normalizeTime24 } from '@/utils/jalali'

const STORAGE_KEY = 'contract.sale-agreements'

function normalizeGuarantee(source: Partial<GuaranteeCheck> | undefined): GuaranteeCheck {
  const base = emptyGuarantee()
  if (!source) return base
  return {
    enabled: Boolean(source.enabled),
    number: digitsOnly(source.number ?? ''),
    sayadId: digitsOnly(source.sayadId ?? ''),
    bank: source.bank ?? '',
    amountRial: digitsOnly(source.amountRial ?? ''),
    date: normalizeJalaliDate(source.date ?? ''),
  }
}

function normalizeContract(item: SaleContract): SaleContract {
  const buyerAccountType =
    item.payment.buyerAccountType ?? inferAccountKind(item.payment.buyerAccount)
  const sellerAccountType =
    item.payment.sellerAccountType ?? inferAccountKind(item.payment.sellerAccount)

  return {
    ...item,
    payment: {
      ...item.payment,
      buyerAccountType,
      sellerAccountType,
      buyerAccount: normalizeAccountValue(buyerAccountType, item.payment.buyerAccount),
      sellerAccount: normalizeAccountValue(sellerAccountType, item.payment.sellerAccount),
      date: normalizeJalaliDate(item.payment.date),
      time: normalizeTime24(item.payment.time),
      guarantee: normalizeGuarantee(item.payment.guarantee),
    },
    transferDate: normalizeJalaliDate(item.transferDate),
    deliveryDate: normalizeJalaliDate(item.deliveryDate),
    deliveryTime: normalizeTime24(item.deliveryTime),
    contractDate: normalizeJalaliDate(item.contractDate),
    contractTime: normalizeTime24(item.contractTime),
  }
}

export const useContractStore = defineStore('contract', () => {
  const items = useLocalStorage<SaleContract[]>(STORAGE_KEY, [])
  items.value = Array.isArray(items.value) ? items.value.map(normalizeContract) : []

  const sorted = computed(() =>
    [...items.value].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
  )

  function byId(id: string): SaleContract | undefined {
    return items.value.find((item) => item.id === id)
  }

  function save(draft: SaleContract): SaleContract {
    const now = new Date().toISOString()
    const next = normalizeContract(cloneContract(draft))
    if (!next.id) {
      next.id = crypto.randomUUID()
      next.createdAt = now
    }
    next.updatedAt = now
    const index = items.value.findIndex((item) => item.id === next.id)
    if (index >= 0) items.value[index] = next
    else items.value.unshift(next)
    return next
  }

  function remove(id: string) {
    items.value = items.value.filter((item) => item.id !== id)
  }

  function createDraft(): SaleContract {
    return emptyContract()
  }

  return { items, sorted, byId, save, remove, createDraft }
})
