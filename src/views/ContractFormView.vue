<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BankAccountFields from '@/components/BankAccountFields.vue'
import JalaliDateInput from '@/components/JalaliDateInput.vue'
import PartyFields from '@/components/PartyFields.vue'
import Time24Input from '@/components/Time24Input.vue'
import { useContractStore } from '@/stores/contract'
import { cloneContract, emptyContract, emptyGuarantee, type SaleContract } from '@/types/contract'
import { addCommas, digitsOnly, nowTime } from '@/utils/format'
import { inferAccountKind, normalizeAccountValue } from '@/utils/bank'
import { normalizeJalaliDate, normalizeTime24, todayJalali } from '@/utils/jalali'
import { validateContract } from '@/utils/validate'

const store = useContractStore()
const route = useRoute()
const router = useRouter()
const errors = ref<string[]>([])
const draft = reactive(emptyContract())

const isEdit = computed(() => Boolean(route.params.id))

function normalizeDraft(source: SaleContract) {
  if (!source.payment.buyerAccountType) {
    source.payment.buyerAccountType = inferAccountKind(source.payment.buyerAccount)
  }
  if (!source.payment.sellerAccountType) {
    source.payment.sellerAccountType = inferAccountKind(source.payment.sellerAccount)
  }
  source.payment.buyerAccount = normalizeAccountValue(
    source.payment.buyerAccountType,
    source.payment.buyerAccount,
  )
  source.payment.sellerAccount = normalizeAccountValue(
    source.payment.sellerAccountType,
    source.payment.sellerAccount,
  )
  source.payment.date = normalizeJalaliDate(source.payment.date)
  source.payment.time = normalizeTime24(source.payment.time)
  if (!source.payment.guarantee) source.payment.guarantee = emptyGuarantee()
  source.payment.guarantee.date = normalizeJalaliDate(source.payment.guarantee.date)
  source.transferDate = normalizeJalaliDate(source.transferDate)
  source.deliveryDate = normalizeJalaliDate(source.deliveryDate)
  source.deliveryTime = normalizeTime24(source.deliveryTime)
  source.contractDate = normalizeJalaliDate(source.contractDate)
  source.contractTime = normalizeTime24(source.contractTime)
}

function fillDefaults() {
  const today = todayJalali()
  const time = nowTime()
  if (!draft.contractDate) draft.contractDate = today
  if (!draft.contractTime) draft.contractTime = time
  if (!draft.payment.date) draft.payment.date = today
  if (!draft.payment.time) draft.payment.time = time
  if (!draft.deliveryDate) draft.deliveryDate = today
  if (!draft.deliveryTime) draft.deliveryTime = time
  if (!draft.transferDate) draft.transferDate = today
}

function load() {
  errors.value = []
  const id = typeof route.params.id === 'string' ? route.params.id : ''
  if (id) {
    const found = store.byId(id)
    if (!found) {
      router.replace('/')
      return
    }
    Object.assign(draft, cloneContract(found))
    normalizeDraft(draft)
    return
  }
  Object.assign(draft, emptyContract())
  fillDefaults()
}

watch(() => route.fullPath, load, { immediate: true })

function onAmountInput(event: Event) {
  const input = event.target as HTMLInputElement
  draft.payment.amountRial = digitsOnly(input.value)
  input.value = addCommas(draft.payment.amountRial)
}

function onGuaranteeAmountInput(event: Event) {
  const input = event.target as HTMLInputElement
  draft.payment.guarantee.amountRial = digitsOnly(input.value)
  input.value = addCommas(draft.payment.guarantee.amountRial)
}

function onGuaranteeNumberInput(event: Event) {
  const input = event.target as HTMLInputElement
  draft.payment.guarantee.number = digitsOnly(input.value)
  input.value = draft.payment.guarantee.number
}

function onSayadInput(event: Event) {
  const input = event.target as HTMLInputElement
  draft.payment.guarantee.sayadId = digitsOnly(input.value).slice(0, 16)
  input.value = draft.payment.guarantee.sayadId
}

function onGuaranteeToggle() {
  if (draft.payment.guarantee.enabled && !draft.payment.guarantee.date) {
    draft.payment.guarantee.date = todayJalali()
  }
}

function submit() {
  errors.value = validateContract(draft)
  if (errors.value.length) return
  const saved = store.save(draft)
  router.push(`/${saved.id}`)
}
</script>

<template>
  <section class="page mx-auto">
    <div class="page-head mb-4">
      <div>
        <h1 class="m-0 text-2xl">{{ isEdit ? 'ویرایش مبایعه‌نامه' : 'ثبت مبایعه‌نامه' }}</h1>
        <p class="mt-1 text-stone-600">فیلدهای سند را تکمیل کنید.</p>
      </div>
    </div>

    <form class="card form rounded-[14px]" @submit.prevent="submit">
      <div v-if="errors.length" class="alert">
        برای ذخیره، این موارد را کامل کنید:
        <ul>
          <li v-for="error in errors" :key="error">{{ error }}</li>
        </ul>
      </div>

      <section class="section">
        <h2>ماده ۱: طرفین معامله</h2>
      </section>
      <PartyFields title="۱-۱ فروشنده" :model="draft.seller" />
      <PartyFields title="۱-۲ خریدار" :model="draft.buyer" />

      <section class="section">
        <h2>ماده ۲: موضوع و مشخصات مورد معامله</h2>
        <div class="grid grid-3">
          <div class="field">
            <label>نوع دستگاه</label>
            <input v-model="draft.vehicle.type" placeholder="مثلاً سواری" />
          </div>
          <div class="field">
            <label>مدل</label>
            <input v-model="draft.vehicle.model" />
          </div>
          <div class="field">
            <label>سیستم</label>
            <input v-model="draft.vehicle.system" />
          </div>
          <div class="field">
            <label>رنگ</label>
            <input v-model="draft.vehicle.color" />
          </div>
          <div class="field">
            <label>تعداد سیلندر</label>
            <input v-model="draft.vehicle.cylinderCount" inputmode="numeric" />
          </div>
          <div class="field">
            <label>تعداد چرخ</label>
            <input v-model="draft.vehicle.wheelCount" inputmode="numeric" />
          </div>
          <div class="field">
            <label>شماره شاسی</label>
            <input v-model="draft.vehicle.chassisNo" />
          </div>
          <div class="field">
            <label>شماره موتور</label>
            <input v-model="draft.vehicle.engineNo" />
          </div>
          <div class="field">
            <label>شماره انتظامی</label>
            <input v-model="draft.vehicle.plateNo" />
          </div>
        </div>
      </section>

      <section class="section">
        <h2>ماده ۳: ثمن معامله</h2>
        <div class="grid">
          <div class="field">
            <label>مبلغ (ریال)</label>
            <input
              :value="addCommas(draft.payment.amountRial)"
              inputmode="numeric"
              @input="onAmountInput"
            />
          </div>
          <div class="field">
            <label>بانک خریدار</label>
            <input v-model="draft.payment.buyerBank" />
          </div>
          <BankAccountFields
            v-model:kind="draft.payment.buyerAccountType"
            v-model:value="draft.payment.buyerAccount"
            role="خریدار"
          />
          <div class="field">
            <label>بانک فروشنده</label>
            <input v-model="draft.payment.sellerBank" />
          </div>
          <BankAccountFields
            v-model:kind="draft.payment.sellerAccountType"
            v-model:value="draft.payment.sellerAccount"
            role="فروشنده"
          />
          <div class="field">
            <label>تاریخ واریز</label>
            <JalaliDateInput v-model="draft.payment.date" />
          </div>
          <div class="field">
            <label>ساعت واریز</label>
            <Time24Input v-model="draft.payment.time" />
          </div>
          <div class="field span-2">
            <label class="check">
              <input
                v-model="draft.payment.guarantee.enabled"
                type="checkbox"
                @change="onGuaranteeToggle"
              />
              چک ضمانت دارد
            </label>
          </div>
          <template v-if="draft.payment.guarantee.enabled">
            <div class="field">
              <label>شماره چک ضمانت</label>
              <input
                :value="draft.payment.guarantee.number"
                inputmode="numeric"
                @input="onGuaranteeNumberInput"
              />
            </div>
            <div class="field">
              <label>شناسه صیاد</label>
              <input
                :value="draft.payment.guarantee.sayadId"
                inputmode="numeric"
                maxlength="16"
                placeholder="اختیاری، ۱۶ رقم"
                @input="onSayadInput"
              />
            </div>
            <div class="field">
              <label>بانک چک</label>
              <input v-model="draft.payment.guarantee.bank" />
            </div>
            <div class="field">
              <label>مبلغ چک (ریال)</label>
              <input
                :value="addCommas(draft.payment.guarantee.amountRial)"
                inputmode="numeric"
                @input="onGuaranteeAmountInput"
              />
            </div>
            <div class="field">
              <label>تاریخ چک</label>
              <JalaliDateInput v-model="draft.payment.guarantee.date" />
            </div>
          </template>
        </div>
      </section>

      <section class="section">
        <h2>ماده ۴: شرایط معامله</h2>
        <div class="grid">
          <div class="field">
            <label>تاریخ حضور برای انتقال مالکیت</label>
            <JalaliDateInput v-model="draft.transferDate" />
          </div>
          <div class="field">
            <label>مدت وکالت فروش بلاعزل (روز)</label>
            <input v-model="draft.poaDays" inputmode="numeric" />
          </div>
          <div class="field span-2">
            <label>آدرس حضور طرفین</label>
            <input v-model="draft.transferAddress" />
          </div>
          <div class="field">
            <label>تاریخ تحویل</label>
            <JalaliDateInput v-model="draft.deliveryDate" />
          </div>
          <div class="field">
            <label>ساعت تحویل</label>
            <Time24Input v-model="draft.deliveryTime" />
          </div>
        </div>
      </section>

      <section class="section">
        <h2>ماده ۵ و ۶: زمان قرارداد و امضاها</h2>
        <div class="grid">
          <div class="field">
            <label>تاریخ قرارداد</label>
            <JalaliDateInput v-model="draft.contractDate" />
          </div>
          <div class="field">
            <label>ساعت قرارداد</label>
            <Time24Input v-model="draft.contractTime" />
          </div>
          <div class="field">
            <label>نام شاهد اول</label>
            <input v-model="draft.witness1Name" />
          </div>
          <div class="field">
            <label>نام شاهد دوم</label>
            <input v-model="draft.witness2Name" />
          </div>
        </div>
      </section>

      <div class="actions">
        <button class="btn" type="submit">ذخیره و مشاهده</button>
        <RouterLink class="btn btn-secondary" to="/">انصراف</RouterLink>
      </div>
    </form>
  </section>
</template>
