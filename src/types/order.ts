export type Lang = 'ru' | 'en'

export type RawItemStatus = 'matched' | 'pending'

export type RequestStatusId =
  | 'received'
  | 'in_selection'
  | 'ready_for_approval'
  | 'in_fulfillment'
  | 'shipped'

export type PaymentStatusId =
  | 'not_issued'
  | 'unpaid'
  | 'awaiting_payment'
  | 'partially_paid'
  | 'paid'
  | 'overdue'

export interface OrderItem {
  id: number
  clientName: string
  supplierName: string | null
  supplierSku: string | null
  quantity: number
  unit: string
  unitPriceKopecks: number | null
  lineTotalKopecks: number | null
  shippingEta: string | null
  status: RawItemStatus
}

export interface PayerInfo {
  name: string
  inn: string
  kpp: string
  address: string
  email: string
  isFictional: boolean
  note: string
}

export interface InvoiceInfo {
  number: string
  filename: string
  url: string
  isTraining: boolean
  note: string
}

export interface OrderData {
  number: string
  paymentStatus: 'unpaid'
  processedCount: number
  totalCount: number
  currency: 'RUB'
  totalKopecks: number
  payer: PayerInfo
  invoice: InvoiceInfo
  items: OrderItem[]
  processingNote: string
}

export interface BilingualText {
  ru: string
  en: string
}

export interface RequestStatusMeta {
  id: RequestStatusId
  order: number
  label: BilingualText
  shortLabel: BilingualText
  description: BilingualText
  nowSummary: BilingualText
  nextStep: BilingualText
  actionRequired: boolean
  actionLabel: BilingualText
  actionHint: BilingualText
  invoiceMode: 'unavailable' | 'preliminary' | 'final'
  defaultPaymentStatus: PaymentStatusId
  tone: 'neutral' | 'info' | 'warning' | 'success'
  completedSummary: BilingualText
  transitionTrigger: BilingualText
}

export interface PaymentStatusMeta {
  id: PaymentStatusId
  label: BilingualText
  shortLabel: BilingualText
  description: BilingualText
  actionRequired: boolean
  tone: 'neutral' | 'info' | 'warning' | 'danger' | 'success'
  paidKopecks: (totalKopecks: number) => number
}

export interface ActivityEvent {
  id: string
  timestamp: BilingualText
  title: BilingualText
  detail: BilingualText
  stage: 'received' | 'in_selection' | 'ready_for_approval' | 'payment' | 'in_fulfillment' | 'shipped'
  tone: 'neutral' | 'info' | 'warning' | 'success' | 'danger'
}
