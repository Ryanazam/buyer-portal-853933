import { GitBranch, RotateCcw, SlidersHorizontal } from 'lucide-react'
import { PAYMENT_STATUSES, REQUEST_STATUSES } from '../data/statuses'
import type { Lang, PaymentStatusId, RequestStatusId } from '../types/order'

interface DemoToolbarProps {
  lang: Lang
  requestStatus: RequestStatusId
  paymentStatus: PaymentStatusId
  isBaseline: boolean
  onChangeRequestStatus: (status: RequestStatusId) => void
  onChangePaymentStatus: (status: PaymentStatusId) => void
  onReset: () => void
  onOpenStatusMap: () => void
  onToggleLang: () => void
}

export function DemoToolbar({
  lang,
  requestStatus,
  paymentStatus,
  isBaseline,
  onChangeRequestStatus,
  onChangePaymentStatus,
  onReset,
  onOpenStatusMap,
  onToggleLang,
}: DemoToolbarProps) {
  return (
    <div className="border-b border-[#1E293B] bg-[#0F172A] text-[#E2E8F0]">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-2.5 px-4 py-2.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
        {/* Left: Prototype badge + request status pills */}
        <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center">
          <div className="flex shrink-0 items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded bg-[#1E293B] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#93C5FD] ring-1 ring-[#334155]">
              <SlidersHorizontal className="h-3 w-3" />
              {lang === 'ru' ? 'Демо-состояния' : 'Demo states'}
            </span>
            <span className="hidden text-xs text-[#94A3B8] xl:inline">
              {lang === 'ru' ? 'Обработка:' : 'Request:'}
            </span>
          </div>

          <div
            className="flex flex-wrap items-center gap-1"
            role="group"
            aria-label={lang === 'ru' ? 'Состояние обработки заявки' : 'Request status demo switcher'}
          >
            {REQUEST_STATUSES.map((status) => {
              const active = status.id === requestStatus
              const isDefault = status.id === 'in_selection'
              return (
                <button
                  key={status.id}
                  type="button"
                  onClick={() => onChangeRequestStatus(status.id)}
                  className={`shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#2563EB] text-white shadow-xs'
                      : 'text-[#CBD5E1] hover:bg-[#1E293B] hover:text-white'
                  }`}
                >
                  {status.shortLabel[lang]}
                  {isDefault && !active ? (
                    <span className="ml-1 inline-block h-1.5 w-1.5 rounded-full bg-[#F59E0B] align-middle" title={lang === 'ru' ? 'Исходные данные задания' : 'Baseline training data'} />
                  ) : null}
                </button>
              )
            })}
          </div>
        </div>

        {/* Right: Payment select + Map + Lang + Reset */}
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1.5 text-xs text-[#94A3B8]">
            <span>{lang === 'ru' ? 'Оплата:' : 'Payment:'}</span>
            <select
              value={paymentStatus}
              onChange={(e) => onChangePaymentStatus(e.target.value as PaymentStatusId)}
              className="rounded-md border border-[#334155] bg-[#1E293B] px-2 py-1 text-xs font-medium text-[#F8FAFC] outline-none transition-colors hover:border-[#475569] focus:border-[#60A5FA]"
            >
              {PAYMENT_STATUSES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label[lang]}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={onOpenStatusMap}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#334155] bg-[#1E293B] px-2.5 py-1 text-xs font-medium text-[#E2E8F0] transition-colors hover:border-[#475569] hover:bg-[#334155] hover:text-white"
          >
            <GitBranch className="h-3.5 w-3.5 text-[#93C5FD]" />
            <span>{lang === 'ru' ? 'Схема статусов' : 'Status map'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleLang}
            className="inline-flex items-center rounded-md border border-[#334155] px-2 py-1 text-xs font-semibold text-[#CBD5E1] transition-colors hover:border-[#475569] hover:bg-[#1E293B] hover:text-white"
            title={lang === 'ru' ? 'Переключить язык интерфейса' : 'Switch interface language'}
          >
            {lang === 'ru' ? 'RU / EN' : 'EN / RU'}
          </button>

          {!isBaseline && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#FCD34D] transition-colors hover:bg-[#1E293B] hover:text-[#FDE68A]"
              title={lang === 'ru' ? 'Вернуться к исходным данным заявки №853933' : 'Reset to training baseline'}
            >
              <RotateCcw className="h-3 w-3" />
              <span>{lang === 'ru' ? 'Сброс' : 'Reset'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
