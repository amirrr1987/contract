import {
  addCommas as addPersianCommas,
  digitsArToEn,
  digitsEnToFa,
  digitsFaToEn,
} from '@persian-tools/persian-tools'
import { normalizeJalaliDate, normalizeTime24 } from './jalali'

export function toFaDigits(value: string | number): string {
  return digitsEnToFa(String(value))
}

export function toEnDigits(value: string): string {
  return digitsFaToEn(digitsArToEn(value))
}

export function digitsOnly(value: string): string {
  return toEnDigits(value).replace(/\D/g, '')
}

export function addCommas(value: string): string {
  const digits = digitsOnly(value)
  if (!digits) return ''
  return addPersianCommas(digits)
}

export function blank(value: string, fallback = '………………'): string {
  const trimmed = value.trim()
  return trimmed ? trimmed : fallback
}

export function formatJalali(value: string): string {
  const jalali = normalizeJalaliDate(value)
  return jalali ? toFaDigits(jalali) : ''
}

export function formatTime(value: string): string {
  const time = normalizeTime24(value)
  if (!time) return ''
  const [hour, minute] = time.split(':')
  if (!hour || !minute) return toFaDigits(time)
  return `${toFaDigits(hour)}:${toFaDigits(minute)}`
}

export function formatAmount(value: string): string {
  const digits = digitsOnly(value)
  if (!digits) return ''
  return toFaDigits(addCommas(digits))
}

export function nowTime(): string {
  const now = new Date()
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
}
