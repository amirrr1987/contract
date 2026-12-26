<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import ContractBlock from '@/components/ContractBlock.vue'
import ContractSigns from '@/components/ContractSigns.vue'
import type { SaleContract } from '@/types/contract'
import { toFaDigits } from '@/utils/format'

interface DocPage {
  blockIds: string[]
  showFinalSigns: boolean
}

const props = defineProps<{
  contract: SaleContract
  copy: 'seller' | 'buyer'
}>()

const copyLabel = computed(() => (props.copy === 'seller' ? 'نسخه فروشنده' : 'نسخه خریدار'))

const blockIds = computed(() => {
  const ids = [
    'h1',
    'seller-h',
    'seller',
    'buyer-h',
    'buyer',
    'h2',
    'vehicle',
    'h3',
    'payment',
  ]
  if (props.contract.payment.guarantee?.enabled) ids.push('guarantee')
  ids.push('h4', 'c1', 'c2', 'c3', 'c4', 'c5', 'h5', 'copies', 'closing')
  return ids
})

const pages = ref<DocPage[]>([{ blockIds: [], showFinalSigns: true }])
const ready = ref(false)
const measureRoot = ref<HTMLElement | null>(null)

const pageCount = computed(() => Math.max(pages.value.length, 1))
const multiPage = computed(() => pageCount.value > 1)

function pageLabel(page: number): string {
  return `صفحه ${toFaDigits(page)} از ${toFaDigits(pageCount.value)}`
}

function outerHeight(el: HTMLElement): number {
  const style = getComputedStyle(el)
  return (
    el.getBoundingClientRect().height +
    Number.parseFloat(style.marginTop || '0') +
    Number.parseFloat(style.marginBottom || '0')
  )
}

function pack(
  ids: string[],
  heights: Record<string, number>,
  firstChrome: number,
  nextChrome: number,
  limit: number,
  finalH: number,
): DocPage[] {
  const result: DocPage[] = []
  let current: string[] = []
  let used = firstChrome
  let continued = false

  const flush = () => {
    result.push({ blockIds: current, showFinalSigns: false })
    current = []
    continued = true
    used = nextChrome
  }

  for (let index = 0; index < ids.length; index += 1) {
    const id = ids[index] ?? ''
    const height = heights[id] ?? 0
    const nextId = ids[index + 1]
    const heading = id.startsWith('h') || id.endsWith('-h')
    const need = heading && nextId ? height + (heights[nextId] ?? 0) : height
    if (current.length && used + need > limit) flush()
    current.push(id)
    used += height
  }

  if (current.length && used + finalH > limit) flush()
  result.push({ blockIds: current, showFinalSigns: true })
  return result
}

async function paginate() {
  await nextTick()
  if (document.fonts?.ready) await document.fonts.ready
  const root = measureRoot.value
  if (!root) return

  const sheet = root.querySelector<HTMLElement>('.measure-sheet')
  const firstChrome = root.querySelector<HTMLElement>('[data-chrome="first"]')
  const nextChrome = root.querySelector<HTMLElement>('[data-chrome="next"]')
  const footer = root.querySelector<HTMLElement>('.sheet-foot')
  const pageSigns = root.querySelector<HTMLElement>('.sheet-signs')
  const finalSigns = root.querySelector<HTMLElement>('[data-final-signs]')
  if (!sheet || !firstChrome || !nextChrome || !footer || !pageSigns || !finalSigns) {
    pages.value = [{ blockIds: blockIds.value, showFinalSigns: true }]
    ready.value = true
    return
  }

  const heights: Record<string, number> = {}
  for (const id of blockIds.value) {
    const el = root.querySelector<HTMLElement>(`[data-block="${id}"]`)
    if (el) heights[id] = outerHeight(el)
  }

  const pageH = sheet.getBoundingClientRect().height
  const style = getComputedStyle(sheet)
  const padTop = Number.parseFloat(style.paddingTop || '0')
  const footerReserve = pageH - footer.getBoundingClientRect().top + sheet.getBoundingClientRect().top + 6
  const pageSignH = outerHeight(pageSigns)
  const usable = pageH - padTop

  const ids = blockIds.value
  const firstH = outerHeight(firstChrome)
  const nextH = outerHeight(nextChrome)
  const finalH = outerHeight(finalSigns)

  let packed = pack(ids, heights, firstH, nextH, usable - footerReserve, finalH)
  if (packed.length > 1) {
    packed = pack(
      ids,
      heights,
      firstH,
      nextH,
      usable - footerReserve - pageSignH - 8,
      finalH,
    )
  }

  pages.value = packed.length ? packed : [{ blockIds: ids, showFinalSigns: true }]
  ready.value = true
}

watch(
  () => [props.contract, props.copy, blockIds.value.join('|')] as const,
  () => {
    void paginate()
  },
  { deep: true },
)

onMounted(() => {
  void paginate()
  window.addEventListener('resize', paginate)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', paginate)
})
</script>

<template>
  <div class="contract-copy" :class="{ 'is-ready': ready }">
    <div ref="measureRoot" class="measure-host" aria-hidden="true">
      <article class="paper sheet measure-sheet">
        <div data-chrome="first">
          <p class="copy-badge">{{ copyLabel }}</p>
          <header>
            <p>به نام خدا</p>
            <h1>مبایعه‌نامه</h1>
          </header>
        </div>
        <div data-chrome="next">
          <p class="copy-badge">{{ copyLabel }}</p>
          <header>
            <p>به نام خدا</p>
            <h1>مبایعه‌نامه</h1>
            <p class="continue">ادامه قرارداد</p>
          </header>
        </div>
        <ContractBlock
          v-for="id in blockIds"
          :key="id"
          :contract="contract"
          :block-id="id"
        />
        <div data-final-signs>
          <h2>ماده ۶</h2>
          <ContractSigns :contract="contract" variant="final" />
        </div>
        <ContractSigns :contract="contract" variant="page" />
        <footer class="sheet-foot">{{ pageLabel(1) }}</footer>
      </article>
    </div>

    <article
      v-for="(page, index) in pages"
      :key="`${copy}-${index}`"
      class="paper sheet"
      :class="{ 'has-page-signs': multiPage }"
    >
      <p class="copy-badge">{{ copyLabel }}</p>
      <header>
        <p>به نام خدا</p>
        <h1>مبایعه‌نامه</h1>
        <p v-if="index > 0" class="continue">ادامه قرارداد</p>
      </header>

      <ContractBlock
        v-for="id in page.blockIds"
        :key="id"
        :contract="contract"
        :block-id="id"
      />

      <div v-if="page.showFinalSigns" class="final-signs">
        <h2>ماده ۶</h2>
        <ContractSigns :contract="contract" variant="final" />
      </div>

      <ContractSigns v-if="multiPage" :contract="contract" variant="page" />
      <footer class="sheet-foot">{{ pageLabel(index + 1) }}</footer>
    </article>
  </div>
</template>
