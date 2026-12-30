import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Info,
  ShieldAlert,
} from 'lucide-react'
import { PAYMENT_STATUS_MAP } from '../data/statuses'
import type { InvoiceInfo, Lang, PaymentStatusId, RequestStatusMeta } from '../types/order'
import { formatKopecks } from '../utils/format'
import { StatusBadge } from './StatusBadge'

interface InvoiceCardProps {
  invoice: InvoiceInfo
  totalKopecks: number
  requestStatus: RequestStatusMeta
  paymentStatus: PaymentStatusId
  lang: Lang
  onDownload: () => void
  onPreview: () => void
}

export function InvoiceCard({
  invoice,
  totalKopecks,
  requestStatus,
  paymentStatus,
  lang,
  onDownload,
  onPreview,
}: InvoiceCardProps) {
  const payMeta = PAYMENT_STATUS_MAP[paymentStatus]
  const unavailable = requestStatus.invoiceMode === 'unavailable'
  const isPreliminary = requestStatus.invoiceMode === 'preliminary'
  const paidKopecks = payMeta.paidKopecks(totalKopecks)
  const remainingKopecks = Math.max(0, totalKopecks - paidKopecks)
  const paidPercent = totalKopecks > 0 ? Math.min(100, Math.round((paidKopecks / totalKopecks) * 100)) : 0

  return (
    <div className="overflow-hidden rounded-2xl border border-[#E4E7EC] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 border-b border-[#EAECF0] px-5 py-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#1D4ED8] ring-1 ring-[#BFDBFE]">
            <FileText className="h-4.5 w-4.5" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-[#101828]">
              {lang === 'ru' ? 'Счёт на оплату' : 'Invoice'}
            </h3>
            <p className="font-mono text-xs text-[#667085]">{invoice.number}</p>
          </div>
        </div>

        <StatusBadge tone={payMeta.tone} dot size="sm">
          {payMeta.shortLabel[lang]}
        </StatusBadge>
      </div>

      {/* Body */}
      <div className="space-y-4 px-5 py-4">
        {/* Amount */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#667085]">
              {unavailable
                ? lang === 'ru'
                  ? 'Сумма к оплате'
                  : 'Amount due'
                : isPreliminary
                  ? lang === 'ru'
                    ? 'Предварительная сумма'
                    : 'Preliminary amount'
                  : lang === 'ru'
                    ? 'Итого по счёту'
                    : 'Invoice total'}
            </span>
            {!unavailable && (
              <span
                className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                  isPreliminary
                    ? 'bg-[#FFFAEB] text-[#B54708] ring-1 ring-[#FEDF89]'
                    : 'bg-[#ECFDF3] text-[#067647] ring-1 ring-[#ABEFC6]'
                }`}
              >
                {isPreliminary
                  ? lang === 'ru'
                    ? 'Предварительный'
                    : 'Preliminary'
                  : lang === 'ru'
                    ? 'Финальный'
                    : 'Final'}
              </span>
            )}
          </div>

          <div className="mt-1 text-2xl font-bold tracking-tight text-[#101828] tabular-nums">
            {unavailable ? '—' : formatKopecks(totalKopecks)}
          </div>

          {!unavailable && (
            <p className="mt-1 text-xs text-[#667085]">
              {lang === 'ru'
                ? '9 из 10 позиций · без поз. №10 · без отдельного НДС'
                : '9 of 10 items · excludes item #10 · no separate VAT'}
            </p>
          )}
        </div>

        {/* Partial / Paid / Overdue contextual block */}
        {!unavailable && paymentStatus === 'partially_paid' && (
          <div className="space-y-2 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-3">
            <div className="flex justify-between text-xs tabular-nums">
              <span className="font-medium text-[#1E3A8A]">
                {lang === 'ru' ? 'Оплачено (демо)' : 'Paid (demo)'}
              </span>
              <span className="font-semibold text-[#1D4ED8]">{formatKopecks(paidKopecks)}</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#DBEAFE]">
              <div
                className="h-full rounded-full bg-[#1D4ED8] transition-all duration-300"
                style={{ width: `${paidPercent}%` }}
              />
            </div>
            <div className="flex justify-between text-xs tabular-nums">
              <span className="text-[#475467]">
                {lang === 'ru' ? 'Остаток к доплате' : 'Remaining balance'}
              </span>
              <span className="font-semibold text-[#101828]">
                {formatKopecks(remainingKopecks)}
              </span>
            </div>
          </div>
        )}

        {!unavailable && paymentStatus === 'paid' && (
          <div className="flex items-start gap-2 rounded-xl border border-[#ABEFC6] bg-[#ECFDF3] p-3 text-xs text-[#067647]">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              {lang === 'ru'
                ? 'Оплата подтверждена. Отсчёт сроков отгрузки (2–3 и 5–7 раб. дней) запущен.'
                : 'Payment confirmed. Shipping countdown (2–3 and 5–7 bus. days) is active.'}
            </span>
          </div>
        )}

        {!unavailable && paymentStatus === 'overdue' && (
          <div className="flex items-start gap-2 rounded-xl border border-[#FECDCA] bg-[#FEF3F2] p-3 text-xs text-[#B42318]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              {lang === 'ru'
                ? 'Демо-состояние: срок резерва по счёту истёк. Уточните актуальность цен перед оплатой.'
                : 'Demo state: invoice reservation expired. Re-confirm pricing before paying.'}
            </span>
          </div>
        )}

        {!unavailable && isPreliminary && (
          <div className="flex items-start gap-2 rounded-xl border border-[#FEDF89] bg-[#FFFAEB] p-3 text-xs leading-relaxed text-[#9A3412]">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D97706]" />
            <span>
              {lang === 'ru'
                ? 'Итог может измениться после подбора позиции №10 («Тройник DN160/110 45°», 4 шт.).'
                : 'Total may change after matching item #10 (“Тройник DN160/110 45°”, 4 pcs).'}
            </span>
          </div>
        )}

        {/* Payment status description */}
        <p className="text-xs leading-relaxed text-[#475467]">{payMeta.description[lang]}</p>

        {/* Actions */}
        <div className="flex flex-col gap-2 pt-1">
          <a
            href={unavailable ? undefined : invoice.url}
            download={unavailable ? undefined : invoice.filename}
            onClick={(e) => {
              if (unavailable) {
                e.preventDefault()
                return
              }
              onDownload()
            }}
            aria-disabled={unavailable}
            className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
              unavailable
                ? 'pointer-events-none bg-[#F2F4F7] text-[#98A2B3]'
                : 'bg-[#1D4ED8] text-white shadow-xs hover:bg-[#1E40AF] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] focus:ring-offset-2'
            }`}
          >
            <Download className="h-4 w-4" />
            {unavailable
              ? lang === 'ru'
                ? 'Счёт ещё не сформирован'
                : 'Invoice not ready yet'
              : lang === 'ru'
                ? 'Скачать счёт (PDF)'
                : 'Download invoice (PDF)'}
          </a>

          {!unavailable && (
            <button
              type="button"
              onClick={onPreview}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#D0D5DD] bg-white px-4 py-2 text-xs font-semibold text-[#344054] transition-colors hover:bg-[#F9FAFB]"
            >
              <Eye className="h-3.5 w-3.5" />
              {lang === 'ru' ? 'Предпросмотр документа' : 'Preview document'}
            </button>
          )}
        </div>
      </div>

      {/* Training disclaimer strip matching the PDF */}
      <div className="flex items-start gap-2 border-t border-[#EAD89B] bg-[#FDF6DC] px-5 py-3 text-[11px] leading-snug text-[#78350F]">
        <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B45309]" />
        <span>
          {lang === 'ru'
            ? 'Учебный документ. Вымышленные реквизиты — не для реальных платежей.'
            : 'Training document. Fictional details — not intended for real payments.'}
        </span>
      </div>
    </div>
  )
}
