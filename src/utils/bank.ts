import { isShebaValid, verifyCardNumber } from '@persian-tools/persian-tools'
import { digitsOnly, toEnDigits, toFaDigits } from './format'
import type { AccountKind } from '@/types/contract'

export const ACCOUNT_KIND_LABEL: Record<AccountKind, string> = {
  card: 'کارت',
  sheba: 'شبا',
  account: 'حساب',
}

export function inferAccountKind(value: string): AccountKind {
  const raw = toEnDigits(value).replace(/\s/g, '').toUpperCase()
  const digits = digitsOnly(raw)
  if (raw.startsWith('IR') || digits.length === 24) return 'sheba'
  if (digits.length === 16) return 'card'
  return 'account'
}

export function normalizeAccountValue(kind: AccountKind, value: string): string {
  const raw = toEnDigits(value).replace(/\s/g, '').toUpperCase()
  if (kind === 'sheba') {
    const digits = digitsOnly(raw.startsWith('IR') ? raw.slice(2) : raw)
    return digits ? `IR${digits}` : raw.startsWith('IR') ? 'IR' : ''
  }
  return digitsOnly(raw)
}

export function isValidAccountValue(kind: AccountKind, value: string): boolean {
  const normalized = normalizeAccountValue(kind, value)
  if (kind === 'card') {
    if (!/^\d{16}$/.test(normalized)) return false
    return verifyCardNumber(Number(normalized)) === true
  }
  if (kind === 'sheba') return isShebaValid(normalized)
  return /^\d{5,20}$/.test(normalized)
}

export function formatAccountValue(kind: AccountKind, value: string): string {
  const normalized = normalizeAccountValue(kind, value)
  if (!normalized) return ''
  if (kind === 'card') {
    return toFaDigits(normalized.replace(/(\d{4})(?=\d)/g, '$1 '))
  }
  if (kind === 'sheba') {
    const digits = normalized.slice(2)
    return `IR${toFaDigits(digits.replace(/(\d{4})(?=\d)/g, '$1 '))}`
  }
  return toFaDigits(normalized)
}

export function accountPlaceholder(kind: AccountKind): string {
  if (kind === 'card') return '۱۶ رقم کارت'
  if (kind === 'sheba') return 'IR به‌علاوه ۲۴ رقم'
  return 'شماره حساب'
}
