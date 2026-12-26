<script setup lang="ts">
import type { SaleContract } from '@/types/contract'
import { blank, formatAmount, formatJalali, formatTime, toFaDigits } from '@/utils/format'
import { ACCOUNT_KIND_LABEL, formatAccountValue, inferAccountKind } from '@/utils/bank'

const props = defineProps<{
  contract: SaleContract
  blockId: string
}>()

function show(value: string): string {
  return toFaDigits(blank(value))
}

function showDate(value: string): string {
  return blank(formatJalali(value))
}

function showClock(value: string): string {
  return blank(formatTime(value))
}

function accountKind(kind: SaleContract['payment']['buyerAccountType'] | undefined, value: string) {
  return kind ?? inferAccountKind(value)
}

function showAccount(
  kind: SaleContract['payment']['buyerAccountType'] | undefined,
  value: string,
): string {
  return blank(formatAccountValue(accountKind(kind, value), value))
}

function accountLabel(
  kind: SaleContract['payment']['buyerAccountType'] | undefined,
  value: string,
): string {
  return ACCOUNT_KIND_LABEL[accountKind(kind, value)]
}
</script>

<template>
  <div class="doc-block" :data-block="blockId">
    <h2 v-if="blockId === 'h1'">ماده ۱: طرفین معامله</h2>
    <p v-else-if="blockId === 'seller-h'"><strong>۱-۱ فروشنده</strong></p>
    <p v-else-if="blockId === 'seller'">
      نام و نام خانوادگی:
      <span class="fill">{{ show(contract.seller.fullName) }}</span>
      فرزند:
      <span class="fill">{{ show(contract.seller.fatherName) }}</span>
      کد ملی:
      <span class="fill">{{ show(contract.seller.nationalId) }}</span>
      ساکن:
      <span class="fill">{{ show(contract.seller.residence) }}</span>
    </p>
    <p v-else-if="blockId === 'buyer-h'"><strong>۱-۲ خریدار</strong></p>
    <p v-else-if="blockId === 'buyer'">
      نام و نام خانوادگی:
      <span class="fill">{{ show(contract.buyer.fullName) }}</span>
      فرزند:
      <span class="fill">{{ show(contract.buyer.fatherName) }}</span>
      کد ملی:
      <span class="fill">{{ show(contract.buyer.nationalId) }}</span>
      ساکن:
      <span class="fill">{{ show(contract.buyer.residence) }}</span>
    </p>

    <h2 v-else-if="blockId === 'h2'">ماده ۲: موضوع و مشخصات مورد معامله</h2>
    <p v-else-if="blockId === 'vehicle'">
      عبارت است از انتقال یک دستگاه:
      <span class="fill">{{ show(contract.vehicle.type) }}</span>
      مدل:
      <span class="fill">{{ show(contract.vehicle.model) }}</span>
      سیستم:
      <span class="fill">{{ show(contract.vehicle.system) }}</span>
      رنگ:
      <span class="fill">{{ show(contract.vehicle.color) }}</span>
      تعداد سیلندر:
      <span class="fill">{{ show(contract.vehicle.cylinderCount) }}</span>
      تعداد چرخ:
      <span class="fill">{{ show(contract.vehicle.wheelCount) }}</span>
      به شماره شاسی:
      <span class="fill">{{ show(contract.vehicle.chassisNo) }}</span>
      شماره موتور:
      <span class="fill">{{ show(contract.vehicle.engineNo) }}</span>
      و شماره انتظامی:
      <span class="fill">{{ show(contract.vehicle.plateNo) }}</span>
      که با تمام متعلقات و منصوبات، منصوبه و غیرمنصوبه در آن می‌باشد.
    </p>

    <h2 v-else-if="blockId === 'h3'">ماده ۳: ثمن معامله</h2>
    <p v-else-if="blockId === 'payment'">
      هم‌زمان با انعقاد این توافق، مبلغ
      <span class="fill">{{ blank(formatAmount(contract.payment.amountRial)) }}</span>
      ریال از طریق انتقال وجه بانکی، از حساب خریدار نزد بانک
      <span class="fill">{{ show(contract.payment.buyerBank) }}</span>
      به شماره {{ accountLabel(contract.payment.buyerAccountType, contract.payment.buyerAccount) }}
      <span class="fill">{{
        showAccount(contract.payment.buyerAccountType, contract.payment.buyerAccount)
      }}</span>
      به شماره
      {{ accountLabel(contract.payment.sellerAccountType, contract.payment.sellerAccount) }}
      <span class="fill">{{
        showAccount(contract.payment.sellerAccountType, contract.payment.sellerAccount)
      }}</span>
      فروشنده نزد بانک
      <span class="fill">{{ show(contract.payment.sellerBank) }}</span>
      به تاریخ
      <span class="fill">{{ showDate(contract.payment.date) }}</span>
      و ساعت
      <span class="fill">{{ showClock(contract.payment.time) }}</span>
      واریز گردید و فروشنده دریافت کامل مبلغ معامله را تأیید و اقرار نمود.
    </p>
    <p v-else-if="blockId === 'guarantee' && contract.payment.guarantee">
      به‌عنوان ضمانت انجام تعهدات، یک فقره چک ضمانت به شماره
      <span class="fill">{{ show(contract.payment.guarantee.number) }}</span>
      <template v-if="contract.payment.guarantee.sayadId">
        با شناسه صیاد
        <span class="fill">{{ show(contract.payment.guarantee.sayadId) }}</span>
      </template>
      عهده بانک
      <span class="fill">{{ show(contract.payment.guarantee.bank) }}</span>
      به مبلغ
      <span class="fill">{{ blank(formatAmount(contract.payment.guarantee.amountRial)) }}</span>
      ریال به تاریخ
      <span class="fill">{{ showDate(contract.payment.guarantee.date) }}</span>
      تسلیم فروشنده گردید و تا ایفای کامل تعهدات نزد فروشنده باقی می‌ماند.
    </p>

    <h2 v-else-if="blockId === 'h4'">ماده ۴: شرایط معامله</h2>
    <p v-else-if="blockId === 'c1'">
      ۴-۱ طرفین متعهد شدند جهت انتقال مالکیت، طبق قرارداد در تاریخ
      <span class="fill">{{ showDate(contract.transferDate) }}</span>
      به آدرس
      <span class="fill">{{ show(contract.transferAddress) }}</span>
      حاضر شوند و فروشنده متعهد گردید سند وکالت فروش بلاعزل به مدت
      <span class="fill">{{ show(contract.poaDays) }}</span>
      روز اموال منقول را به نام خریدار تنظیم نماید.
    </p>
    <p v-else-if="blockId === 'c2'">
      ۴-۲ مورد معامله با تمام لوازم موجود و اسناد و مدارک، با رؤیت کامل فنی، بدنه، توسط
      خریدار و کارشناس منتخب وی صورت گرفت و از کمیت و کیفیت آن آگاه می‌باشد.
    </p>
    <p v-else-if="blockId === 'c3'">
      ۴-۳ مسئولیت هر گونه تخلف اعم از راهنمایی و رانندگی، کیفری و مدنی که با استفاده از
      مورد معامله تا زمان تحویل به وقوع پیوسته باشد به عهده فروشنده است و بعد از تحویل بر
      عهده خریدار می‌باشد.
    </p>
    <p v-else-if="blockId === 'c4'">
      ۴-۴ کلیه خیارات از جمله خیار غبن به هر عنوان ادعا و به هر میزان با اقرار طرفین و با
      علم و اطلاع کامل نسبت به عرف بازار اسقاط گردید.
    </p>
    <p v-else-if="blockId === 'c5'">
      ۴-۵ مورد معامله و کلیه اوراق و مستندات در تاریخ
      <span class="fill">{{ showDate(contract.deliveryDate) }}</span>
      و ساعت
      <span class="fill">{{ showClock(contract.deliveryTime) }}</span>
      تسلیم خریدار شد.
    </p>

    <h2 v-else-if="blockId === 'h5'">ماده ۵</h2>
    <p v-else-if="blockId === 'copies'">
      این قرارداد در تاریخ
      <span class="fill">{{ showDate(contract.contractDate) }}</span>
      و ساعت
      <span class="fill">{{ showClock(contract.contractTime) }}</span>
      در دو نسخه بین دو طرف تنظیم، امضا و مبادله گردید و هر دو نسخه دارای اعتبار یکسان
      است.
    </p>
    <p v-else-if="blockId === 'closing'">
      مورد معامله و موضوع این مبایعه‌نامه کاملاً به رؤیت خریدار رسیده است و با علم و اطلاع
      از شرایط فعلی و موجود اقدام به خریداری نموده است و هر گونه اعتراض در حال و آینده را
      از خود و قائم‌مقام قانونی و ورثه خود سلب و ساقط نمود.
    </p>
  </div>
</template>
