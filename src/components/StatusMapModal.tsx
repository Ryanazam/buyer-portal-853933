import { ArrowRight, GitBranch, X } from 'lucide-react'
import { PAYMENT_STATUSES, REQUEST_STATUSES } from '../data/statuses'
import type { Lang, PaymentStatusId, RequestStatusId } from '../types/order'
import { StatusBadge } from './StatusBadge'

interface StatusMapModalProps {
  open: boolean
  lang: Lang
  activeRequestStatus: RequestStatusId
  activePaymentStatus: PaymentStatusId
  onSelectRequestStatus: (status: RequestStatusId) => void
  onSelectPaymentStatus: (status: PaymentStatusId) => void
  onClose: () => void
}

export function StatusMapModal({
  open,
  lang,
  activeRequestStatus,
  activePaymentStatus,
  onSelectRequestStatus,
  onSelectPaymentStatus,
  onClose,
}: StatusMapModalProps) {
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/50 p-3 backdrop-blur-[2px] sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'ru' ? 'Схема статусов и переходов' : 'Status model and transitions'}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#EAECF0] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#1D4ED8] ring-1 ring-[#BFDBFE]">
              <GitBranch className="h-4.5 w-4.5" />
            </span>
            <div>
              <h3 className="text-base font-semibold text-[#101828]">
                {lang === 'ru'
                  ? 'Двухтрековая система статусов'
                  : 'Two-track status architecture'}
              </h3>
              <p className="text-xs text-[#667085]">
                {lang === 'ru'
                  ? 'Обработка заявки и оплата разделены, чтобы не путать готовность товаров с фактом платежа.'
                  : 'Request processing and payment are tracked independently so sourcing progress is never confused with payment.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#667085] hover:bg-[#F2F4F7] hover:text-[#101828]"
            aria-label={lang === 'ru' ? 'Закрыть' : 'Close'}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {/* Why separate */}
          <div className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF]/70 p-4 text-xs leading-relaxed text-[#1E3A8A]">
            <strong className="font-semibold">
              {lang === 'ru' ? 'Почему статусы разделены:' : 'Why two separate tracks:'}
            </strong>{' '}
            {lang === 'ru'
              ? 'В реальной B2B-поставке заявка может быть уже частично подобрана (9 из 10) при неоплаченном предварительном счёте, а после согласования — оплачена частично или просрочена, не теряя этапа обработки. Нажмите на любой статус ниже, чтобы переключить демо.'
              : 'In real B2B supply, a request can be 90% matched while the preliminary invoice is unpaid, or partially paid / overdue after approval without losing fulfillment context. Click any state below to preview it.'}
          </div>

          {/* Track 1: Request Processing */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-[#667085]">
              {lang === 'ru'
                ? 'Трек 1 · Обработка заявки (5 этапов)'
                : 'Track 1 · Request processing (5 stages)'}
            </h4>

            <div className="mt-3 space-y-2">
              {REQUEST_STATUSES.map((st, idx) => {
                const isActive = st.id === activeRequestStatus
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onSelectRequestStatus(st.id)}
                    className={`flex w-full flex-col gap-2 rounded-xl border p-3.5 text-left transition-colors sm:flex-row sm:items-center sm:justify-between ${
                      isActive
                        ? 'border-[#1D4ED8] bg-[#EFF6FF]/50 ring-1 ring-[#1D4ED8]'
                        : 'border-[#E4E7EC] bg-white hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#F2F4F7] text-[11px] font-bold text-[#344054]">
                          {st.order}
                        </span>
                        <span className="text-sm font-semibold text-[#101828]">
                          {st.label[lang]}
                        </span>
                        {st.actionRequired && (
                          <StatusBadge tone="warning" size="sm">
                            {lang === 'ru' ? 'Действие клиента' : 'Buyer action'}
                          </StatusBadge>
                        )}
                        {isActive && (
                          <StatusBadge tone="info" size="sm">
                            {lang === 'ru' ? 'Активно' : 'Active'}
                          </StatusBadge>
                        )}
                      </div>
                      <p className="mt-1 text-xs leading-snug text-[#475467]">
                        {st.description[lang]}
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-[11px] text-[#667085]">
                        <ArrowRight className="h-3 w-3 shrink-0" />
                        <span>
                          <strong className="font-medium text-[#344054]">
                            {lang === 'ru' ? 'Триггер перехода:' : 'Transition trigger:'}
                          </strong>{' '}
                          {st.transitionTrigger[lang]}
                        </span>
                      </p>
                    </div>

                    {idx < REQUEST_STATUSES.length - 1 && (
                      <span className="hidden shrink-0 text-[11px] text-[#98A2B3] sm:inline">
                        → {REQUEST_STATUSES[idx + 1].shortLabel[lang]}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Track 2: Payment */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-[#667085]">
              {lang === 'ru'
                ? 'Трек 2 · Статус оплаты (независимый)'
                : 'Track 2 · Payment status (independent)'}
            </h4>

            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {PAYMENT_STATUSES.map((ps) => {
                const isActive = ps.id === activePaymentStatus
                return (
                  <button
                    key={ps.id}
                    type="button"
                    onClick={() => onSelectPaymentStatus(ps.id)}
                    className={`rounded-xl border p-3.5 text-left transition-colors ${
                      isActive
                        ? 'border-[#1D4ED8] bg-[#EFF6FF]/50 ring-1 ring-[#1D4ED8]'
                        : 'border-[#E4E7EC] bg-white hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <StatusBadge tone={ps.tone} dot size="sm">
                        {ps.label[lang]}
                      </StatusBadge>
                      {ps.actionRequired && (
                        <span className="text-[10px] font-semibold text-[#B54708]">
                          {lang === 'ru' ? 'Действие клиента' : 'Action needed'}
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-xs leading-snug text-[#475467]">
                      {ps.description[lang]}
                    </p>
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-[#EAECF0] bg-[#F8FAFC] px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#101828] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E293B]"
          >
            {lang === 'ru' ? 'Понятно, закрыть' : 'Got it, close'}
          </button>
        </div>
      </div>
    </div>
  )
}
