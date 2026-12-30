import { ArrowRight, Check, CircleAlert, Clock } from 'lucide-react'
import { REQUEST_STATUSES } from '../data/statuses'
import type { Lang, RequestStatusMeta } from '../types/order'

interface StatusStepperProps {
  current: RequestStatusMeta
  lang: Lang
  onJumpToPending?: () => void
  onApproveDemo?: () => void
  onOpenInvoicePreview?: () => void
  invoiceAvailable: boolean
}

export function StatusStepper({
  current,
  lang,
  onJumpToPending,
  onApproveDemo,
  onOpenInvoicePreview,
  invoiceAvailable,
}: StatusStepperProps) {
  const isActionNeeded = current.actionRequired

  return (
    <div className="space-y-5">
      {/* Desktop horizontal stepper */}
      <ol className="hidden md:grid md:grid-cols-5 md:gap-2">
        {REQUEST_STATUSES.map((step, index) => {
          const isCompleted = step.order < current.order
          const isCurrent = step.order === current.order
          const isLast = index === REQUEST_STATUSES.length - 1

          return (
            <li key={step.id} className="relative flex flex-col gap-2">
              <div className="flex items-center">
                <span
                  className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 text-xs font-semibold transition-colors ${
                    isCompleted
                      ? 'border-[#16A34A] bg-[#16A34A] text-white'
                      : isCurrent
                        ? isActionNeeded
                          ? 'border-[#D97706] bg-[#FFFAEB] text-[#B54708] ring-4 ring-[#FEF3C7]'
                          : 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8] ring-4 ring-[#DBEAFE]'
                        : 'border-[#D0D5DD] bg-white text-[#98A2B3]'
                  }`}
                >
                  {isCompleted ? <Check className="h-3.5 w-3.5 stroke-[2.75]" /> : step.order}
                </span>

                {!isLast && (
                  <div
                    className={`ml-2 h-[2px] flex-1 rounded-full ${
                      isCompleted ? 'bg-[#16A34A]' : 'bg-[#E4E7EC]'
                    }`}
                  />
                )}
              </div>

              <div className="pr-2">
                <div
                  className={`text-xs font-semibold leading-snug ${
                    isCurrent
                      ? isActionNeeded
                        ? 'text-[#B54708]'
                        : 'text-[#1D4ED8]'
                      : isCompleted
                        ? 'text-[#101828]'
                        : 'text-[#667085]'
                  }`}
                >
                  {step.label[lang]}
                </div>
                <div className="mt-0.5 text-[11px] leading-tight text-[#667085]">
                  {isCompleted
                    ? lang === 'ru'
                      ? 'Пройден'
                      : 'Completed'
                    : isCurrent
                      ? step.id === 'in_selection'
                        ? lang === 'ru'
                          ? 'Сейчас · 9 из 10'
                          : 'Now · 9 of 10'
                        : lang === 'ru'
                          ? 'Текущий этап'
                          : 'Current step'
                      : lang === 'ru'
                        ? 'Далее'
                        : 'Upcoming'}
                </div>
              </div>
            </li>
          )
        })}
      </ol>

      {/* Mobile compact vertical stepper */}
      <ol className="space-y-2.5 md:hidden">
        {REQUEST_STATUSES.map((step, index) => {
          const isCompleted = step.order < current.order
          const isCurrent = step.order === current.order
          const isLast = index === REQUEST_STATUSES.length - 1
          return (
            <li key={step.id} className="relative flex items-start gap-3">
              {!isLast && (
                <span
                  className={`absolute top-6 left-[11px] h-[calc(100%-6px)] w-[2px] ${
                    isCompleted ? 'bg-[#16A34A]' : 'bg-[#E4E7EC]'
                  }`}
                />
              )}
              <span
                className={`relative z-10 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-[11px] font-semibold ${
                  isCompleted
                    ? 'border-[#16A34A] bg-[#16A34A] text-white'
                    : isCurrent
                      ? isActionNeeded
                        ? 'border-[#D97706] bg-[#FFFAEB] text-[#B54708]'
                        : 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8]'
                      : 'border-[#D0D5DD] bg-white text-[#98A2B3]'
                }`}
              >
                {isCompleted ? <Check className="h-3 w-3 stroke-[2.75]" /> : step.order}
              </span>
              <div className="min-w-0 flex-1 pb-1">
                <div
                  className={`text-sm font-medium leading-tight ${
                    isCurrent
                      ? isActionNeeded
                        ? 'text-[#B54708]'
                        : 'text-[#1D4ED8]'
                      : isCompleted
                        ? 'text-[#101828]'
                        : 'text-[#667085]'
                  }`}
                >
                  {step.label[lang]}
                  {isCurrent && step.id === 'in_selection' && (
                    <span className="ml-2 text-xs font-normal text-[#475467]">
                      {lang === 'ru' ? '· 9 из 10 подобрано' : '· 9 of 10 matched'}
                    </span>
                  )}
                </div>
              </div>
            </li>
          )
        })}
      </ol>

      {/* What's happening now / Next / Buyer action callout */}
      <div
        className={`grid gap-4 rounded-xl border p-4 lg:grid-cols-12 lg:items-center ${
          isActionNeeded
            ? 'border-[#FEDF89] bg-[#FFFAEB]'
            : 'border-[#E4E7EC] bg-[#F8FAFC]'
        }`}
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:col-span-8">
          <div className="flex items-start gap-2.5">
            <span
              className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                isActionNeeded
                  ? 'bg-[#FEF0C7] text-[#B54708]'
                  : 'bg-[#DBEAFE] text-[#1D4ED8]'
              }`}
            >
              {isActionNeeded ? (
                <CircleAlert className="h-3.5 w-3.5" />
              ) : (
                <Clock className="h-3.5 w-3.5" />
              )}
            </span>
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[#667085]">
                {lang === 'ru' ? 'Что происходит сейчас' : 'Happening now'}
              </div>
              <p className="mt-0.5 text-sm leading-relaxed text-[#101828]">
                {current.nowSummary[lang]}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-[#475467] ring-1 ring-[#E4E7EC]">
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[#667085]">
                {lang === 'ru' ? 'Что будет дальше' : 'What happens next'}
              </div>
              <p className="mt-0.5 text-sm leading-relaxed text-[#344054]">
                {current.nextStep[lang]}
              </p>
            </div>
          </div>
        </div>

        {/* Action column */}
        <div className="flex flex-col gap-2 border-t border-[#E4E7EC]/80 pt-3 lg:col-span-4 lg:items-end lg:border-t-0 lg:border-l lg:pt-0 lg:pl-4">
          <div className="text-left text-xs text-[#475467] lg:text-right">
            <span
              className={`font-semibold ${
                isActionNeeded ? 'text-[#B54708]' : 'text-[#067647]'
              }`}
            >
              {current.actionLabel[lang]}
            </span>
            <p className="mt-0.5 leading-snug text-[#475467]">
              {current.actionHint[lang]}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {current.id === 'in_selection' && onJumpToPending && (
              <button
                type="button"
                onClick={onJumpToPending}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#FEDF89] bg-white px-3 py-1.5 text-xs font-semibold text-[#B54708] transition-colors hover:bg-[#FEF0C7]/50"
              >
                {lang === 'ru' ? 'Показать позицию №10' : 'View pending item #10'}
              </button>
            )}

            {current.id === 'ready_for_approval' && onApproveDemo && (
              <button
                type="button"
                onClick={onApproveDemo}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#1E40AF]"
              >
                <Check className="h-3.5 w-3.5" />
                {lang === 'ru' ? 'Согласовать 9 позиций (демо)' : 'Approve 9 items (demo)'}
              </button>
            )}

            {invoiceAvailable && onOpenInvoicePreview && current.id !== 'ready_for_approval' && (
              <button
                type="button"
                onClick={onOpenInvoicePreview}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D0D5DD] bg-white px-3 py-1.5 text-xs font-semibold text-[#344054] transition-colors hover:bg-[#F9FAFB]"
              >
                {lang === 'ru' ? 'Предпросмотр счёта' : 'Preview invoice'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
