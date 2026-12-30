import {
  Check,
  CheckCircle2,
  CircleAlert,
  Copy,
  Download,
  FileText,
  Info,
  Package,
  ShieldCheck,
  Truck,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { DemoToolbar } from './components/DemoToolbar'
import { InvoiceCard } from './components/InvoiceCard'
import { InvoicePreviewModal } from './components/InvoicePreviewModal'
import { ItemDetailDrawer } from './components/ItemDetailDrawer'
import { ItemsTable } from './components/ItemsTable'
import { ActivityCard, PayerCard, ShippingSummaryCard } from './components/SidebarInfo'
import { StatusBadge } from './components/StatusBadge'
import { StatusMapModal } from './components/StatusMapModal'
import { StatusStepper } from './components/StatusStepper'
import rawOrderData from './data/order.json'
import {
  buildActivityLog,
  PAYMENT_STATUS_MAP,
  REQUEST_STATUS_MAP,
} from './data/statuses'
import type {
  Lang,
  OrderData,
  OrderItem,
  PaymentStatusId,
  RequestStatusId,
} from './types/order'
import { formatKopecks, verifyOrderTotals } from './utils/format'

const order = rawOrderData as OrderData

export function App() {
  const [lang, setLang] = useState<Lang>('ru')
  const [requestStatus, setRequestStatus] = useState<RequestStatusId>('in_selection')
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatusId>('unpaid')
  const [itemFilter, setItemFilter] = useState<'all' | 'matched' | 'pending' | 'fast' | 'standard'>('all')
  const [selectedItem, setSelectedItem] = useState<OrderItem | null>(null)
  const [highlightedItemId, setHighlightedItemId] = useState<number | null>(null)
  const [invoicePreviewOpen, setInvoicePreviewOpen] = useState(false)
  const [statusMapOpen, setStatusMapOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [copiedOrderNo, setCopiedOrderNo] = useState(false)

  const currentRequestMeta = REQUEST_STATUS_MAP[requestStatus]
  const currentPaymentMeta = PAYMENT_STATUS_MAP[paymentStatus]
  const isBaseline = requestStatus === 'in_selection' && paymentStatus === 'unpaid'
  const invoiceAvailable = currentRequestMeta.invoiceMode !== 'unavailable'

  const integrity = useMemo(
    () => verifyOrderTotals(order.items, order.totalKopecks),
    [],
  )

  const activityEvents = useMemo(
    () => buildActivityLog(requestStatus, paymentStatus),
    [requestStatus, paymentStatus],
  )

  const showToast = useCallback((message: string) => {
    setToast(message)
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 2600)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    document.documentElement.lang = lang
    document.title =
      lang === 'ru'
        ? `Заявка №${order.number} — Кабинет покупателя`
        : `Request #${order.number} — Buyer Portal`
  }, [lang])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedItem(null)
        setInvoicePreviewOpen(false)
        setStatusMapOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const handleCopy = useCallback(
    async (text: string, label: string) => {
      try {
        await navigator.clipboard.writeText(text)
      } catch {
        const textarea = document.createElement('textarea')
        textarea.value = text
        document.body.appendChild(textarea)
        textarea.select()
        document.execCommand('copy')
        document.body.removeChild(textarea)
      }
      showToast(lang === 'ru' ? `Скопировано: ${label}` : `Copied: ${label}`)
    },
    [lang, showToast],
  )

  const handleChangeRequestStatus = (next: RequestStatusId) => {
    setRequestStatus(next)
    setPaymentStatus(REQUEST_STATUS_MAP[next].defaultPaymentStatus)
    if (next === 'received') {
      setItemFilter('all')
    }
  }

  const handleReset = () => {
    setRequestStatus('in_selection')
    setPaymentStatus('unpaid')
    setItemFilter('all')
    setHighlightedItemId(null)
    showToast(
      lang === 'ru'
        ? 'Возвращено к исходным данным заявки №853933'
        : 'Reset to baseline training request #853933',
    )
  }

  const handleInvoiceDownload = () => {
    showToast(
      lang === 'ru'
        ? `Скачивание ${order.invoice.filename}`
        : `Downloading ${order.invoice.filename}`,
    )
  }

  const handleJumpToPending = () => {
    setItemFilter('all')
    setHighlightedItemId(10)
    window.setTimeout(() => {
      const target = document.getElementById('item-row-10') ?? document.getElementById('order-items')
      target?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 60)
    window.setTimeout(() => setHighlightedItemId(null), 2600)
  }

  const handleApproveDemo = () => {
    setRequestStatus('in_fulfillment')
    setPaymentStatus('awaiting_payment')
    showToast(
      lang === 'ru'
        ? 'Предложение согласовано (демо). Счёт готов к оплате.'
        : 'Quote approved (demo). Invoice is now awaiting payment.',
    )
  }

  const handleSelectShippingGroup = (group: 'fast' | 'standard' | 'pending') => {
    setItemFilter(group)
    document.getElementById('order-items')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const anyActionRequired = currentRequestMeta.actionRequired || currentPaymentMeta.actionRequired

  return (
    <div className="min-h-screen overflow-x-clip bg-[#F7F8FA] text-[#101828]">
      {/* Prototype state switcher bar */}
      <DemoToolbar
        lang={lang}
        requestStatus={requestStatus}
        paymentStatus={paymentStatus}
        isBaseline={isBaseline}
        onChangeRequestStatus={handleChangeRequestStatus}
        onChangePaymentStatus={setPaymentStatus}
        onReset={handleReset}
        onOpenStatusMap={() => setStatusMapOpen(true)}
        onToggleLang={() => setLang((prev) => (prev === 'ru' ? 'en' : 'ru'))}
      />

      {/* Sticky Brand Header */}
      <header className="sticky top-0 z-30 border-b border-[#E4E7EC] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#101828] text-white shadow-xs">
              <Package className="h-4.5 w-4.5" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2 truncate text-sm font-semibold text-[#101828]">
                <span className="truncate">
                  {lang === 'ru' ? 'ООО Учебный поставщик' : 'OOO Training Supplier'}
                </span>
                <span className="hidden rounded bg-[#F2F4F7] px-1.5 py-0.5 text-[10px] font-medium text-[#475467] sm:inline">
                  {lang === 'ru' ? 'Кабинет покупателя' : 'Buyer portal'}
                </span>
              </div>
              <div className="truncate text-xs text-[#667085]">
                {lang === 'ru' ? 'Заявки' : 'Requests'} /{' '}
                <span className="font-medium text-[#344054]">№{order.number}</span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            {invoiceAvailable ? (
              <a
                href={order.invoice.url}
                download={order.invoice.filename}
                onClick={handleInvoiceDownload}
                className="inline-flex items-center gap-2 rounded-xl bg-[#1D4ED8] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#1E40AF] sm:px-4 sm:text-sm"
              >
                <Download className="h-4 w-4 shrink-0" />
                <span className="hidden sm:inline">
                  {lang === 'ru' ? 'Скачать счёт (PDF)' : 'Download invoice'}
                </span>
                <span className="sm:hidden">PDF</span>
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="inline-flex items-center gap-2 rounded-xl bg-[#F2F4F7] px-3.5 py-2 text-xs font-semibold text-[#98A2B3]"
                title={
                  lang === 'ru'
                    ? 'Счёт появится после подбора позиций'
                    : 'Invoice becomes available after matching'
                }
              >
                <Download className="h-4 w-4 shrink-0" />
                <span className="hidden sm:inline">
                  {lang === 'ru' ? 'Счёт формируется' : 'Invoice pending'}
                </span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-[1280px] space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        {/* Simulated state notice (only when switched away from baseline) */}
        {!isBaseline && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-4 py-2.5 text-xs text-[#1E3A8A]">
            <div className="flex items-center gap-2">
              <Info className="h-4 w-4 shrink-0 text-[#1D4ED8]" />
              <span>
                {lang === 'ru'
                  ? 'Вы просматриваете демонстрационное состояние. Исходные данные задания — этап «Идёт подбор» и статус оплаты «Не оплачен».'
                  : 'Viewing a simulated state. Baseline training data is “Matching items” with payment status “Unpaid”.'}
              </span>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="font-semibold text-[#1D4ED8] hover:underline"
            >
              {lang === 'ru' ? 'Вернуться к исходному' : 'Restore baseline'}
            </button>
          </div>
        )}

        {/* Hero Card: Order identity + Dual Status + Stepper */}
        <section className="rounded-2xl border border-[#E4E7EC] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-6">
          <div className="flex flex-col gap-4 border-b border-[#EAECF0] pb-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-bold tracking-tight text-[#101828] sm:text-[28px]">
                  {lang === 'ru' ? `Заявка №${order.number}` : `Request #${order.number}`}
                </h1>
                <button
                  type="button"
                  onClick={() => {
                    handleCopy(order.number, lang === 'ru' ? 'номер заявки' : 'request number')
                    setCopiedOrderNo(true)
                    window.setTimeout(() => setCopiedOrderNo(false), 1500)
                  }}
                  className="inline-flex h-7 items-center gap-1 rounded-lg border border-[#E4E7EC] bg-[#F8FAFC] px-2 text-xs font-medium text-[#475467] transition-colors hover:bg-[#F2F4F7] hover:text-[#101828]"
                  title={lang === 'ru' ? 'Скопировать номер заявки' : 'Copy request number'}
                >
                  {copiedOrderNo ? (
                    <Check className="h-3.5 w-3.5 text-[#16A34A]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span className="hidden sm:inline">
                    {copiedOrderNo
                      ? lang === 'ru'
                        ? 'Скопировано'
                        : 'Copied'
                      : lang === 'ru'
                        ? 'Копировать'
                        : 'Copy'}
                  </span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#475467]">
                <span>
                  {lang === 'ru' ? 'Плательщик:' : 'Payer:'}{' '}
                  <strong className="font-semibold text-[#101828]">{order.payer.name}</strong>
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#667085]">
                  <FileText className="h-3.5 w-3.5 text-[#98A2B3]" />
                  {order.invoice.number}
                </span>
                <span className="inline-flex items-center gap-1 text-[#667085]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#16A34A]" />
                  {integrity.isConsistent
                    ? lang === 'ru'
                      ? 'Суммы проверены'
                      : 'Totals verified'
                    : lang === 'ru'
                      ? 'Проверьте суммы'
                      : 'Check totals'}
                </span>
              </div>
            </div>

            {/* Dual-track status pills + Action pill */}
            <div className="flex flex-wrap items-center gap-2 lg:justify-end">
              <div className="flex flex-col items-start gap-1 rounded-xl border border-[#EAECF0] bg-[#F8FAFC] px-3 py-2">
                <span className="text-[10px] font-semibold uppercase tracking-wide text-[#667085]">
                  {lang === 'ru' ? 'Обработка заявки' : 'Processing'}
                </span>
                <StatusBadge tone={currentRequestMeta.tone} dot>
                  {currentRequestMeta.label[lang]}
                  {currentRequestMeta.id === 'in_selection' && ' (9/10)'}
                </StatusBadge>
              </div>

              <div className="flex flex-col items-start gap-1 rounded-xl border border-[#EAECF0] bg-[#F8FAFC] px-3 py-2">
                <span className="text-[10px] font-semibold uppercase tracking-wide text-[#667085]">
                  {lang === 'ru' ? 'Оплата' : 'Payment'}
                </span>
                <StatusBadge tone={currentPaymentMeta.tone} dot>
                  {currentPaymentMeta.label[lang]}
                </StatusBadge>
              </div>

              <div
                className={`flex flex-col items-start gap-1 rounded-xl border px-3 py-2 ${
                  anyActionRequired
                    ? 'border-[#FEDF89] bg-[#FFFAEB]'
                    : 'border-[#ABEFC6] bg-[#ECFDF3]/70'
                }`}
              >
                <span
                  className={`text-[10px] font-semibold uppercase tracking-wide ${
                    anyActionRequired ? 'text-[#B54708]' : 'text-[#067647]'
                  }`}
                >
                  {lang === 'ru' ? 'Ваши действия' : 'Buyer action'}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                    anyActionRequired ? 'text-[#B54708]' : 'text-[#067647]'
                  }`}
                >
                  {anyActionRequired ? (
                    <CircleAlert className="h-3.5 w-3.5" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  )}
                  {anyActionRequired
                    ? lang === 'ru'
                      ? 'Требуется действие'
                      : 'Action needed'
                    : lang === 'ru'
                      ? 'Ничего не требуется'
                      : 'Nothing needed'}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-5">
            <StatusStepper
              current={currentRequestMeta}
              lang={lang}
              invoiceAvailable={invoiceAvailable}
              onJumpToPending={handleJumpToPending}
              onApproveDemo={handleApproveDemo}
              onOpenInvoicePreview={() => setInvoicePreviewOpen(true)}
            />
          </div>
        </section>

        {/* Main 2-column Workspace */}
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left: Metrics + Items Table */}
          <div className="min-w-0 space-y-6 lg:col-span-8">
            {/* Compact KPI Strip */}
            <div className="grid gap-4 sm:grid-cols-3">
              {/* Matched progress */}
              <div className="rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
                <div className="flex items-center justify-between text-xs font-medium text-[#667085]">
                  <span>{lang === 'ru' ? 'Позиций подобрано' : 'Items matched'}</span>
                  <Package className="h-4 w-4 text-[#98A2B3]" />
                </div>
                <div className="mt-2 flex items-baseline gap-1.5 tabular-nums">
                  <span className="text-2xl font-bold tracking-tight text-[#101828]">
                    {requestStatus === 'received' ? '0' : order.processedCount}
                  </span>
                  <span className="text-sm font-medium text-[#667085]">
                    {lang === 'ru' ? `из ${order.totalCount}` : `of ${order.totalCount}`}
                  </span>
                </div>
                {/* 10-segment progress indicator */}
                <div
                  className="mt-3 grid grid-cols-10 gap-1"
                  aria-label={`${requestStatus === 'received' ? 0 : order.processedCount} / ${order.totalCount}`}
                >
                  {order.items.map((item) => {
                    const matched = requestStatus !== 'received' && item.status === 'matched'
                    const pending = requestStatus !== 'received' && item.status === 'pending'
                    return (
                      <span
                        key={item.id}
                        className={`h-1.5 rounded-full ${
                          matched
                            ? 'bg-[#16A34A]'
                            : pending
                              ? 'bg-[#F59E0B]/80 ring-1 ring-dashed ring-[#B54708]/50'
                              : 'bg-[#E4E7EC]'
                        }`}
                        title={`#${item.id}: ${item.clientName}`}
                      />
                    )
                  })}
                </div>
                <p className="mt-2 text-[11px] text-[#667085]">
                  {requestStatus === 'received'
                    ? lang === 'ru'
                      ? 'Все 10 позиций в очереди на подбор'
                      : 'All 10 items queued for sourcing'
                    : lang === 'ru'
                      ? '1 позиция ожидает подбора (поз. №10)'
                      : '1 item awaiting match (line #10)'}
                </p>
              </div>

              {/* Total */}
              <div className="rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
                <div className="flex items-center justify-between text-xs font-medium text-[#667085]">
                  <span>
                    {requestStatus === 'in_selection'
                      ? lang === 'ru'
                        ? 'Предварительный итог'
                        : 'Preliminary total'
                      : lang === 'ru'
                        ? 'Оценено по 9 поз.'
                        : 'Priced (9 items)'}
                  </span>
                  <FileText className="h-4 w-4 text-[#98A2B3]" />
                </div>
                <div className="mt-2 text-2xl font-bold tracking-tight text-[#101828] tabular-nums">
                  {requestStatus === 'received'
                    ? '—'
                    : formatKopecks(integrity.computedKopecks, { trimZeroDecimals: true })}
                </div>
                <div className="mt-2 inline-flex items-center gap-1 rounded-md bg-[#FFFAEB] px-2 py-0.5 text-[11px] font-medium text-[#B54708]">
                  <Info className="h-3 w-3 shrink-0" />
                  <span>
                    {requestStatus === 'received'
                      ? lang === 'ru'
                        ? 'После подбора'
                        : 'After sourcing'
                      : requestStatus === 'in_selection'
                        ? lang === 'ru'
                          ? 'Может измениться'
                          : 'May still change'
                        : lang === 'ru'
                          ? 'Без поз. №10'
                          : 'Excludes item #10'}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] text-[#667085]">
                  {lang === 'ru' ? 'Без отдельного начисления НДС' : 'No separate VAT applied'}
                </p>
              </div>

              {/* Shipping ETA */}
              <div className="rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
                <div className="flex items-center justify-between text-xs font-medium text-[#667085]">
                  <span>{lang === 'ru' ? 'Сроки отгрузки' : 'Shipping ETA'}</span>
                  <Truck className="h-4 w-4 text-[#98A2B3]" />
                </div>
                <div className="mt-2 text-2xl font-bold tracking-tight text-[#101828] tabular-nums">
                  {requestStatus === 'received'
                    ? '—'
                    : lang === 'ru'
                      ? '2–7 дн.'
                      : '2–7 days'}
                </div>
                <p className="mt-2 text-[11px] font-medium text-[#344054]">
                  {requestStatus === 'received'
                    ? lang === 'ru'
                      ? 'Уточнятся после подбора'
                      : 'Confirmed after sourcing'
                    : lang === 'ru'
                      ? '7 поз.: 2–3 дн. · 2 поз.: 5–7 дн.'
                      : '7 items: 2–3 d · 2 items: 5–7 d'}
                </p>
                <p className="mt-1 text-[11px] text-[#667085]">
                  {lang === 'ru' ? 'В рабочих днях после оплаты' : 'Business days after payment'}
                </p>
              </div>
            </div>

            {/* Product Items Table / Mobile Cards */}
            <ItemsTable
              items={order.items}
              lang={lang}
              requestStatus={requestStatus}
              activeFilter={itemFilter}
              onFilterChange={setItemFilter}
              onSelectItem={setSelectedItem}
              highlightedItemId={highlightedItemId}
            />
          </div>

          {/* Right Sticky Sidebar */}
          <aside className="min-w-0 space-y-5 lg:sticky lg:top-[84px] lg:col-span-4">
            <InvoiceCard
              invoice={order.invoice}
              totalKopecks={integrity.computedKopecks}
              requestStatus={currentRequestMeta}
              paymentStatus={paymentStatus}
              lang={lang}
              onDownload={handleInvoiceDownload}
              onPreview={() => setInvoicePreviewOpen(true)}
            />

            <PayerCard payer={order.payer} lang={lang} onCopy={handleCopy} />

            <ShippingSummaryCard
              items={order.items}
              lang={lang}
              onSelectGroup={handleSelectShippingGroup}
            />

            <ActivityCard events={activityEvents} lang={lang} />
          </aside>
        </div>
      </main>

      {/* Clean Footer */}
      <footer className="mt-8 border-t border-[#E4E7EC] bg-white">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-2 px-4 py-5 text-xs text-[#667085] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>
            {lang === 'ru'
              ? 'Учебный прототип кабинета покупателя · Все реквизиты, цены и документы вымышленные.'
              : 'Training buyer portal prototype · All details, prices, and documents are fictional.'}
          </span>
          <button
            type="button"
            onClick={() => setStatusMapOpen(true)}
            className="w-fit font-medium text-[#1D4ED8] hover:underline"
          >
            {lang === 'ru' ? 'Описание статусов и переходов' : 'Status model & transitions'}
          </button>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <ItemDetailDrawer
        item={selectedItem}
        lang={lang}
        onClose={() => setSelectedItem(null)}
        onCopy={handleCopy}
      />

      <InvoicePreviewModal
        open={invoicePreviewOpen}
        order={order}
        lang={lang}
        onClose={() => setInvoicePreviewOpen(false)}
        onDownload={handleInvoiceDownload}
      />

      <StatusMapModal
        open={statusMapOpen}
        lang={lang}
        activeRequestStatus={requestStatus}
        activePaymentStatus={paymentStatus}
        onSelectRequestStatus={handleChangeRequestStatus}
        onSelectPaymentStatus={setPaymentStatus}
        onClose={() => setStatusMapOpen(false)}
      />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#0F172A] px-4 py-2 text-xs font-medium text-white shadow-lg ring-1 ring-white/10">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#4ADE80]" />
            <span>{toast}</span>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
