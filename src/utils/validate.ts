import { verifyIranianNationalId } from '@persian-tools/persian-tools'
import { ACCOUNT_KIND_LABEL, isValidAccountValue } from './bank'
import { digitsOnly } from './format'
import { isJalaliDate, isValidTime24 } from './jalali'
import type { AccountKind, Party, SaleContract } from '@/types/contract'

export function isValidNationalId(value: string): boolean {
  return verifyIranianNationalId(digitsOnly(value))
}

function accountErrors(kind: AccountKind | undefined, value: string, role: string): string[] {
  if (!kind) return [`نوع شماره ${role} را انتخاب کنید.`]
  if (!value.trim()) return [`شماره ${ACCOUNT_KIND_LABEL[kind]} ${role} الزامی است.`]
  if (!isValidAccountValue(kind, value)) {
    return [`شماره ${ACCOUNT_KIND_LABEL[kind]} ${role} معتبر نیست.`]
  }
  return []
}

function partyErrors(party: Party, role: string): string[] {
  const errors: string[] = []
  if (!party.fullName.trim()) errors.push(`نام ${role} الزامی است.`)
  if (!party.fatherName.trim()) errors.push(`نام پدر ${role} الزامی است.`)
  if (!party.nationalId.trim()) errors.push(`کد ملی ${role} الزامی است.`)
  else if (!isValidNationalId(party.nationalId)) errors.push(`کد ملی ${role} معتبر نیست.`)
  if (!party.residence.trim()) errors.push(`محل سکونت ${role} الزامی است.`)
  return errors
}

export function validateContract(contract: SaleContract): string[] {
  const errors = [
    ...partyErrors(contract.seller, 'فروشنده'),
    ...partyErrors(contract.buyer, 'خریدار'),
  ]

  if (!contract.vehicle.type.trim()) errors.push('نوع دستگاه الزامی است.')
  if (!contract.vehicle.model.trim()) errors.push('مدل الزامی است.')
  if (!contract.vehicle.chassisNo.trim()) errors.push('شماره شاسی الزامی است.')
  if (!contract.vehicle.engineNo.trim()) errors.push('شماره موتور الزامی است.')
  if (!contract.vehicle.plateNo.trim()) errors.push('شماره انتظامی الزامی است.')

  const amount = digitsOnly(contract.payment.amountRial)
  if (!amount) errors.push('ثمن معامله الزامی است.')
  else if (amount === '0') errors.push('ثمن معامله باید بیشتر از صفر باشد.')

  if (!contract.payment.buyerBank.trim()) errors.push('بانک خریدار الزامی است.')
  errors.push(
    ...accountErrors(
      contract.payment.buyerAccountType,
      contract.payment.buyerAccount,
      'خریدار',
    ),
  )
  if (!contract.payment.sellerBank.trim()) errors.push('بانک فروشنده الزامی است.')
  errors.push(
    ...accountErrors(
      contract.payment.sellerAccountType,
      contract.payment.sellerAccount,
      'فروشنده',
    ),
  )
  if (!isJalaliDate(contract.payment.date)) errors.push('تاریخ واریز شمسی معتبر نیست.')
  if (!isValidTime24(contract.payment.time)) errors.push('ساعت واریز باید ۲۴ ساعته باشد.')

  if (contract.payment.guarantee?.enabled) {
    const check = contract.payment.guarantee
    if (!digitsOnly(check.number)) errors.push('شماره چک ضمانت الزامی است.')
    if (check.sayadId && digitsOnly(check.sayadId).length !== 16) {
      errors.push('شناسه صیاد چک ضمانت باید ۱۶ رقم باشد.')
    }
    if (!check.bank.trim()) errors.push('بانک چک ضمانت الزامی است.')
    const checkAmount = digitsOnly(check.amountRial)
    if (!checkAmount) errors.push('مبلغ چک ضمانت الزامی است.')
    else if (checkAmount === '0') errors.push('مبلغ چک ضمانت باید بیشتر از صفر باشد.')
    if (!isJalaliDate(check.date)) errors.push('تاریخ چک ضمانت شمسی معتبر نیست.')
  }

  if (!isJalaliDate(contract.transferDate)) errors.push('تاریخ انتقال مالکیت شمسی معتبر نیست.')
  if (!contract.transferAddress.trim()) errors.push('آدرس حضور برای انتقال الزامی است.')
  if (!digitsOnly(contract.poaDays)) errors.push('مدت وکالت فروش الزامی است.')

  if (!isJalaliDate(contract.deliveryDate)) errors.push('تاریخ تحویل شمسی معتبر نیست.')
  if (!isValidTime24(contract.deliveryTime)) errors.push('ساعت تحویل باید ۲۴ ساعته باشد.')
  if (!isJalaliDate(contract.contractDate)) errors.push('تاریخ قرارداد شمسی معتبر نیست.')
  if (!isValidTime24(contract.contractTime)) errors.push('ساعت قرارداد باید ۲۴ ساعته باشد.')

  if (!contract.witness1Name.trim()) errors.push('نام شاهد اول الزامی است.')
  if (!contract.witness2Name.trim()) errors.push('نام شاهد دوم الزامی است.')

  return errors
}
