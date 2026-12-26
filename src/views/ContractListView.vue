<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useContractStore } from '@/stores/contract'
import { getNumberPlateInfo } from '@persian-tools/persian-tools'
import { formatJalali, toFaDigits } from '@/utils/format'

const store = useContractStore()
const router = useRouter()

function remove(id: string, title: string) {
  if (window.confirm(`مبایعه‌نامه «${title}» حذف شود؟`)) store.remove(id)
}

function titleOf(seller: string, buyer: string) {
  return `${seller || 'فروشنده'} / ${buyer || 'خریدار'}`
}

function plateOf(plateNo: string) {
  if (!plateNo.trim()) return '—'
  try {
    const plate = getNumberPlateInfo(plateNo)
    return plate.isValid ? toFaDigits(plate.info.template) : toFaDigits(plateNo)
  } catch {
    return toFaDigits(plateNo)
  }
}
</script>

<template>
  <section class="page mx-auto">
    <div class="page-head mb-4 flex items-end justify-between gap-4">
      <div>
        <h1 class="m-0 text-2xl">فهرست مبایعه‌نامه‌ها</h1>
        <p class="mt-1 text-stone-600">قرارداد را ثبت کنید و بعد در نمای چاپی ببینید.</p>
      </div>
      <RouterLink class="btn" to="/new">ثبت مبایعه‌نامه</RouterLink>
    </div>

    <div v-if="!store.sorted.length" class="card empty">
      <h2>هنوز مبایعه‌نامه‌ای ثبت نشده</h2>
      <p>اولین قرارداد خودرو را از فرم ثبت کنید.</p>
      <RouterLink class="btn" to="/new">شروع ثبت</RouterLink>
    </div>

    <div v-else class="list">
      <article v-for="item in store.sorted" :key="item.id" class="card list-item">
        <div>
          <h2>{{ titleOf(item.seller.fullName, item.buyer.fullName) }}</h2>
          <p>
            {{ item.vehicle.type || 'دستگاه' }}
            {{ item.vehicle.model }}
            —
            پلاک {{ plateOf(item.vehicle.plateNo) }}
            —
            {{ formatJalali(item.contractDate) || 'بدون تاریخ' }}
          </p>
        </div>
        <div class="actions">
          <button class="btn btn-secondary" type="button" @click="router.push(`/${item.id}`)">
            مشاهده
          </button>
          <button
            class="btn btn-secondary"
            type="button"
            @click="router.push(`/${item.id}/edit`)"
          >
            ویرایش
          </button>
          <button
            class="btn btn-danger"
            type="button"
            @click="remove(item.id, titleOf(item.seller.fullName, item.buyer.fullName))"
          >
            حذف
          </button>
        </div>
      </article>
    </div>
  </section>
</template>
