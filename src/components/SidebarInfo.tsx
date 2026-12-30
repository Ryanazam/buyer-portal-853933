import { Building2, Check, Clock, Copy, Mail, MapPin, Truck } from 'lucide-react'
import { useState } from 'react'
import type { ActivityEvent, Lang, OrderItem, PayerInfo } from '../types/order'
import { getShippingGroupKey } from '../utils/format'

interface PayerCardProps {
  payer: PayerInfo
  lang: Lang
  onCopy: (text: string, label: string) => void
}

export function PayerCard({ payer, lang, onCopy }: PayerCardProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null)

  const handleCopy = (field: string, value: string, label: string) => {
    onCopy(value, label)
    setCopiedField(field)
    window.setTimeout(() => setCopiedField(null), 1500)
  }

  return (
    <div className="rounded-2xl border border-[#E4E7EC] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Building2 className="h-4 w-4 text-[#667085]" />
          <h3 className="text-sm font-semibold text-[#101828]">
            {lang === 'ru' ? 'Покупатель и плательщик' : 'Buyer & payer'}
          </h3>
        </div>
        {payer.isFictional && (
          <span className="rounded-full bg-[#FDF6DC] px-2 py-0.5 text-[10px] font-semibold text-[#92400E] ring-1 ring-[#EAD89B]">
            {lang === 'ru' ? 'Учебные' : 'Demo'}
          </span>
        )}
      </div>

      <div className="mt-3.5 space-y-3 text-xs">
        <div>
          <div className="text-[11px] font-medium text-[#667085]">
            {lang === 'ru' ? 'Организация' : 'Organization'}
          </div>
          <div className="mt-0.5 text-sm font-semibold text-[#101828]">{payer.name}</div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => handleCopy('inn', payer.inn, lang === 'ru' ? 'ИНН' : 'TIN')}
            className="group rounded-lg border border-[#EAECF0] bg-[#F8FAFC] px-2.5 py-2 text-left transition-colors hover:border-[#D0D5DD] hover:bg-[#F2F4F7]"
          >
            <div className="flex items-center justify-between text-[10px] font-medium uppercase tracking-wide text-[#667085]">
              <span>{lang === 'ru' ? 'ИНН' : 'TIN / INN'}</span>
              {copiedField === 'inn' ? (
                <Check className="h-3 w-3 text-[#16A34A]" />
              ) : (
                <Copy className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100" />
              )}
            </div>
            <div className="mt-0.5 font-mono text-xs font-semibold text-[#101828] tabular-nums">
              {payer.inn}
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleCopy('kpp', payer.kpp, lang === 'ru' ? 'КПП' : 'KPP')}
            className="group rounded-lg border border-[#EAECF0] bg-[#F8FAFC] px-2.5 py-2 text-left transition-colors hover:border-[#D0D5DD] hover:bg-[#F2F4F7]"
          >
            <div className="flex items-center justify-between text-[10px] font-medium uppercase tracking-wide text-[#667085]">
              <span>{lang === 'ru' ? 'КПП' : 'KPP'}</span>
              {copiedField === 'kpp' ? (
                <Check className="h-3 w-3 text-[#16A34A]" />
              ) : (
                <Copy className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100" />
              )}
            </div>
            <div className="mt-0.5 font-mono text-xs font-semibold text-[#101828] tabular-nums">
              {payer.kpp}
            </div>
          </button>
        </div>

        <div className="space-y-2 border-t border-[#EAECF0] pt-3">
          <div className="flex items-start gap-2 text-[#344054]">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#98A2B3]" />
            <span>{payer.address}</span>
          </div>
          <div className="flex items-center gap-2 text-[#344054]">
            <Mail className="h-3.5 w-3.5 shrink-0 text-[#98A2B3]" />
            <a
              href={`mailto:${payer.email}`}
              className="font-medium text-[#1D4ED8] hover:underline"
            >
              {payer.email}
            </a>
          </div>
        </div>

        <p className="rounded-lg bg-[#F8FAFC] px-3 py-2 text-[11px] leading-snug text-[#667085]">
          {lang === 'ru'
            ? 'Поставщик: ООО Учебный поставщик (вымышленная организация). Банковские реквизиты не указаны.'
            : 'Supplier: ООО Учебный поставщик (fictional). Bank details are omitted in this training document.'}
        </p>
      </div>
    </div>
  )
}

interface ShippingSummaryCardProps {
  items: OrderItem[]
  lang: Lang
  onSelectGroup: (group: 'fast' | 'standard' | 'pending') => void
}

export function ShippingSummaryCard({ items, lang, onSelectGroup }: ShippingSummaryCardProps) {
  const fastCount = items.filter((i) => getShippingGroupKey(i.shippingEta) === 'fast').length
  const standardCount = items.filter((i) => getShippingGroupKey(i.shippingEta) === 'standard').length
  const pendingCount = items.filter((i) => getShippingGroupKey(i.shippingEta) === 'pending').length

  return (
    <div className="rounded-2xl border border-[#E4E7EC] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="flex items-center gap-2">
        <Truck className="h-4 w-4 text-[#667085]" />
        <h3 className="text-sm font-semibold text-[#101828]">
          {lang === 'ru' ? 'Партии и сроки отгрузки' : 'Shipping schedule'}
        </h3>
      </div>

      <div className="mt-3.5 space-y-2">
        <button
          type="button"
          onClick={() => onSelectGroup('fast')}
          className="flex w-full items-center justify-between rounded-xl border border-[#ABEFC6] bg-[#ECFDF3]/60 px-3 py-2.5 text-left transition-colors hover:bg-[#ECFDF3]"
        >
          <div>
            <div className="text-xs font-semibold text-[#067647]">
              {lang === 'ru' ? '2–3 рабочих дня' : '2–3 business days'}
            </div>
            <div className="text-[11px] text-[#475467]">
              {lang === 'ru' ? 'Фитинги и трубы DN110' : 'DN110 pipes & fittings'}
            </div>
          </div>
          <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-[#067647] ring-1 ring-[#ABEFC6] tabular-nums">
            {fastCount} {lang === 'ru' ? 'поз.' : 'items'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectGroup('standard')}
          className="flex w-full items-center justify-between rounded-xl border border-[#BFDBFE] bg-[#EFF6FF]/60 px-3 py-2.5 text-left transition-colors hover:bg-[#EFF6FF]"
        >
          <div>
            <div className="text-xs font-semibold text-[#1D4ED8]">
              {lang === 'ru' ? '5–7 рабочих дней' : '5–7 business days'}
            </div>
            <div className="text-[11px] text-[#475467]">
              {lang === 'ru' ? 'Труба DN160 и обратный клапан' : 'DN160 pipe & check valve'}
            </div>
          </div>
          <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-[#1D4ED8] ring-1 ring-[#BFDBFE] tabular-nums">
            {standardCount} {lang === 'ru' ? 'поз.' : 'items'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectGroup('pending')}
          className="flex w-full items-center justify-between rounded-xl border border-dashed border-[#FEDF89] bg-[#FFFAEB] px-3 py-2.5 text-left transition-colors hover:bg-[#FEF0C7]/60"
        >
          <div>
            <div className="text-xs font-semibold text-[#B54708]">
              {lang === 'ru' ? 'Срок уточняется' : 'ETA pending'}
            </div>
            <div className="text-[11px] text-[#9A3412]">
              {lang === 'ru' ? 'Тройник DN160/110 45°' : 'Тройник DN160/110 45°'}
            </div>
          </div>
          <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-[#B54708] ring-1 ring-[#FEDF89] tabular-nums">
            {pendingCount} {lang === 'ru' ? 'поз.' : 'item'}
          </span>
        </button>
      </div>

      <p className="mt-3 text-[11px] leading-snug text-[#667085]">
        {lang === 'ru'
          ? 'Сроки отсчитываются в рабочих днях с даты подтверждения оплаты. Нажмите на партию, чтобы отфильтровать позиции.'
          : 'Lead times count in business days after payment confirmation. Click a batch to filter the table.'}
      </p>
    </div>
  )
}

interface ActivityCardProps {
  events: ActivityEvent[]
  lang: Lang
}

const DOT_TONES: Record<ActivityEvent['tone'], string> = {
  neutral: 'bg-[#98A2B3]',
  info: 'bg-[#2563EB]',
  warning: 'bg-[#D97706]',
  success: 'bg-[#16A34A]',
  danger: 'bg-[#DC2626]',
}

export function ActivityCard({ events, lang }: ActivityCardProps) {
  return (
    <div className="rounded-2xl border border-[#E4E7EC] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="flex items-center gap-2">
        <Clock className="h-4 w-4 text-[#667085]" />
        <h3 className="text-sm font-semibold text-[#101828]">
          {lang === 'ru' ? 'История заявки' : 'Activity log'}
        </h3>
      </div>

      <ol className="mt-4 space-y-4">
        {events.map((event, idx) => {
          const isLast = idx === events.length - 1
          return (
            <li key={event.id} className="relative flex gap-3">
              {!isLast && (
                <span className="absolute top-3.5 left-[4.5px] h-[calc(100%+4px)] w-px bg-[#E4E7EC]" />
              )}
              <span
                className={`relative z-10 mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ring-4 ring-white ${DOT_TONES[event.tone]}`}
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-1">
                  <p className="text-xs font-semibold text-[#101828]">{event.title[lang]}</p>
                  <span className="text-[10px] text-[#667085]">{event.timestamp[lang]}</span>
                </div>
                <p className="mt-0.5 text-[11px] leading-snug text-[#475467]">
                  {event.detail[lang]}
                </p>
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
