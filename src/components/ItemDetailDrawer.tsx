import { ArrowDown, CheckCircle2, Clock, Copy, Info, Truck, X } from 'lucide-react'
import type { Lang, OrderItem } from '../types/order'
import { formatKopecks, getDifferenceNote, localizeEta, localizeUnit } from '../utils/format'
import { StatusBadge } from './StatusBadge'

interface ItemDetailDrawerProps {
  item: OrderItem | null
  lang: Lang
  onClose: () => void
  onCopy: (text: string, label: string) => void
}

export function ItemDetailDrawer({ item, lang, onClose, onCopy }: ItemDetailDrawerProps) {
  if (!item) return null

  const isMatched = item.status === 'matched' && item.supplierName !== null
  const diffNote = getDifferenceNote(item, lang)

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0F172A]/40 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'ru' ? `Позиция №${item.id}` : `Line item #${item.id}`}
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#EAECF0] px-5 py-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-[#667085]">
                {lang === 'ru' ? `Позиция №${item.id}` : `Item #${item.id}`}
              </span>
              {isMatched ? (
                <StatusBadge
                  tone="success"
                  size="sm"
                  icon={<CheckCircle2 className="h-3 w-3" />}
                >
                  {lang === 'ru' ? 'Подобрано' : 'Matched'}
                </StatusBadge>
              ) : (
                <StatusBadge tone="warning" size="sm" icon={<Clock className="h-3 w-3" />}>
                  {lang === 'ru' ? 'Ожидает подбора' : 'Awaiting match'}
                </StatusBadge>
              )}
            </div>
            <h3 className="mt-1.5 text-base font-semibold leading-snug text-[#101828]">
              {item.supplierName ?? item.clientName}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#667085] transition-colors hover:bg-[#F2F4F7] hover:text-[#101828]"
            aria-label={lang === 'ru' ? 'Закрыть' : 'Close'}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          {/* Mapping comparison */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-[#667085]">
              {lang === 'ru' ? 'Связь наименований' : 'Item mapping'}
            </h4>

            <div className="rounded-xl border border-[#E4E7EC] bg-[#F8FAFC] p-3.5">
              <div className="text-[11px] font-medium text-[#667085]">
                {lang === 'ru' ? 'В вашей исходной заявке' : 'In your original request'}
              </div>
              <p className="mt-1 text-sm font-medium leading-snug text-[#101828]">
                {item.clientName}
              </p>
            </div>

            <div className="flex justify-center">
              <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#E4E7EC] bg-white text-[#667085]">
                <ArrowDown className="h-3.5 w-3.5" />
              </span>
            </div>

            {isMatched ? (
              <div className="rounded-xl border border-[#ABEFC6] bg-[#ECFDF3]/60 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-[#067647]">
                    {lang === 'ru' ? 'Предложение поставщика' : 'Supplier offer'}
                  </span>
                  {item.supplierSku && (
                    <button
                      type="button"
                      onClick={() =>
                        onCopy(item.supplierSku!, lang === 'ru' ? 'Артикул' : 'SKU')
                      }
                      className="inline-flex items-center gap-1 rounded bg-white px-1.5 py-0.5 font-mono text-[11px] font-medium text-[#344054] ring-1 ring-[#ABEFC6] hover:bg-[#F9FAFB]"
                    >
                      {item.supplierSku}
                      <Copy className="h-3 w-3 text-[#667085]" />
                    </button>
                  )}
                </div>
                <p className="mt-1 text-sm font-semibold leading-snug text-[#101828]">
                  {item.supplierName}
                </p>
                {diffNote && (
                  <p className="mt-2 flex items-start gap-1.5 text-xs leading-snug text-[#065F46]">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{diffNote}</span>
                  </p>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[#FEDF89] bg-[#FFFAEB] p-3.5">
                <div className="text-xs font-semibold text-[#B54708]">
                  {lang === 'ru'
                    ? 'Предложение ещё не поступило'
                    : 'Supplier offer not yet available'}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#9A3412]">
                  {lang === 'ru'
                    ? 'Отсутствие цены не означает бесплатный товар или ошибку. Позиция не включена в текущую сумму 131 786,00 ₽ и счёт DEMO-853933.'
                    : 'Missing price does not mean a free item or an error. This line is excluded from the 131,786.00 ₽ total and invoice DEMO-853933.'}
                </p>
              </div>
            )}
          </div>

          {/* Pricing breakdown */}
          <div className="space-y-2.5 rounded-xl border border-[#E4E7EC] bg-white p-4">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-[#667085]">
              {lang === 'ru' ? 'Расчёт стоимости' : 'Pricing breakdown'}
            </h4>

            <dl className="space-y-2 text-sm tabular-nums">
              <div className="flex justify-between">
                <dt className="text-[#475467]">{lang === 'ru' ? 'Количество' : 'Quantity'}</dt>
                <dd className="font-medium text-[#101828]">
                  {item.quantity} {localizeUnit(item.unit, lang)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#475467]">{lang === 'ru' ? 'Цена за единицу' : 'Unit price'}</dt>
                <dd className="font-medium text-[#101828]">
                  {isMatched && item.unitPriceKopecks !== null
                    ? formatKopecks(item.unitPriceKopecks)
                    : lang === 'ru'
                      ? 'Уточняется'
                      : 'TBD'}
                </dd>
              </div>
              <div className="flex justify-between border-t border-[#EAECF0] pt-2">
                <dt className="font-semibold text-[#101828]">
                  {lang === 'ru' ? 'Сумма по позиции' : 'Line total'}
                </dt>
                <dd className="text-base font-bold text-[#101828]">
                  {isMatched && item.lineTotalKopecks !== null
                    ? formatKopecks(item.lineTotalKopecks)
                    : '—'}
                </dd>
              </div>
            </dl>

            {isMatched && item.unitPriceKopecks !== null && item.lineTotalKopecks !== null && (
              <p className="rounded-lg bg-[#F8FAFC] px-2.5 py-1.5 font-mono text-[11px] text-[#667085] tabular-nums">
                {item.quantity} {localizeUnit(item.unit, lang)} ×{' '}
                {formatKopecks(item.unitPriceKopecks)} = {formatKopecks(item.lineTotalKopecks)}
              </p>
            )}
          </div>

          {/* Shipping */}
          <div className="flex items-start gap-3 rounded-xl border border-[#E4E7EC] bg-[#F8FAFC] p-4">
            <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#475467]" />
            <div>
              <div className="text-xs font-semibold text-[#101828]">
                {lang === 'ru' ? 'Срок отгрузки' : 'Shipping ETA'}
              </div>
              <div className="mt-0.5 text-sm text-[#344054]">
                {localizeEta(item.shippingEta, lang)}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-[#EAECF0] bg-[#F8FAFC] px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl border border-[#D0D5DD] bg-white px-4 py-2 text-sm font-semibold text-[#344054] transition-colors hover:bg-[#F9FAFB]"
          >
            {lang === 'ru' ? 'Закрыть' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  )
}
