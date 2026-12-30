import type { OrderItem } from '../types/order'

const NUMBER_FORMATTER = new Intl.NumberFormat('ru-RU', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/**
 * Formats integer kopecks into a precise RUB currency string (e.g. 13178600 -> "131 786,00 ₽").
 * Keeps all financial arithmetic in integers to avoid floating-point rounding drift.
 */
export function formatKopecks(kopecks: number, options?: { showSymbol?: boolean; trimZeroDecimals?: boolean }): string {
  const showSymbol = options?.showSymbol ?? true
  const rubles = kopecks / 100
  if (options?.trimZeroDecimals && kopecks % 100 === 0) {
    const intFormatted = new Intl.NumberFormat('ru-RU', {
      maximumFractionDigits: 0,
    }).format(rubles)
    return showSymbol ? `${intFormatted}\u00A0₽` : intFormatted
  }
  const formatted = NUMBER_FORMATTER.format(rubles)
  return showSymbol ? `${formatted}\u00A0₽` : formatted
}

export function computeMatchedTotalKopecks(items: OrderItem[]): number {
  return items.reduce((sum, item) => {
    if (item.status === 'matched' && item.lineTotalKopecks !== null) {
      return sum + item.lineTotalKopecks
    }
    return sum
  }, 0)
}

export function verifyOrderTotals(items: OrderItem[], expectedTotalKopecks: number): {
  computedKopecks: number
  isConsistent: boolean
  mismatchedLineIds: number[]
} {
  const mismatchedLineIds: number[] = []
  let computedKopecks = 0
  for (const item of items) {
    if (item.status === 'matched') {
      if (item.unitPriceKopecks === null || item.lineTotalKopecks === null) {
        mismatchedLineIds.push(item.id)
        continue
      }
      if (item.unitPriceKopecks * item.quantity !== item.lineTotalKopecks) {
        mismatchedLineIds.push(item.id)
      }
      computedKopecks += item.lineTotalKopecks
    }
  }
  return {
    computedKopecks,
    isConsistent: computedKopecks === expectedTotalKopecks && mismatchedLineIds.length === 0,
    mismatchedLineIds,
  }
}

export function getShortEta(eta: string | null, lang: 'ru' | 'en'): string {
  if (!eta) return lang === 'ru' ? 'Уточняется' : 'TBD'
  if (eta.startsWith('2-3')) return lang === 'ru' ? '2–3 раб. дня' : '2–3 bus. days'
  if (eta.startsWith('5-7')) return lang === 'ru' ? '5–7 раб. дней' : '5–7 bus. days'
  return eta
}

export function getShippingGroupKey(eta: string | null): 'fast' | 'standard' | 'pending' {
  if (!eta) return 'pending'
  if (eta.startsWith('2-3')) return 'fast'
  return 'standard'
}

export function getDifferenceNote(item: OrderItem, lang: 'ru' | 'en'): string | null {
  if (!item.supplierName) return null
  if (item.id === 1) {
    return lang === 'ru'
      ? 'Уточнены бренд (Sinikon), толщина стенки (3,2 мм) и единица длины (3000 мм).'
      : 'Supplier specifies brand (Sinikon), wall thickness (3.2 mm), and length in mm (3000 mm).'
  }
  if (item.id === 2) {
    return lang === 'ru'
      ? 'Уточнено назначение (наружная канализация) и формат длины (2000 мм вместо 2 м).'
      : 'Specifies application (outdoor drainage) and length in mm (2000 mm).'
  }
  if (item.id === 8) {
    return lang === 'ru'
      ? 'Уточнены материал (ПВХ), класс жёсткости SN4 и длина 3000 мм.'
      : 'Specifies material (PVC), stiffness class SN4, and length 3000 mm.'
  }
  return lang === 'ru'
    ? 'Полное наименование по номенклатуре поставщика соответствует запрошенному типоразмеру.'
    : 'Full supplier catalog title matches the requested specification.'
}

export function localizeUnit(unit: string, lang: 'ru' | 'en'): string {
  if (lang === 'ru') return unit
  if (unit === 'шт.') return 'pcs'
  return unit
}

export function localizeEta(eta: string | null, lang: 'ru' | 'en'): string {
  if (!eta) return lang === 'ru' ? 'Уточняется поставщиком' : 'Pending supplier confirmation'
  if (lang === 'ru') return eta.replace('2-3', '2–3').replace('5-7', '5–7')
  if (eta.startsWith('2-3')) return '2–3 business days after payment'
  if (eta.startsWith('5-7')) return '5–7 business days after payment'
  return eta
}
