import {
  CheckCircle2,
  ChevronRight,
  Clock,
  CornerDownRight,
  Info,
  Search,
  Truck,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import type { Lang, OrderItem, RequestStatusId } from '../types/order'
import {
  computeMatchedTotalKopecks,
  formatKopecks,
  getShippingGroupKey,
  getShortEta,
  localizeUnit,
} from '../utils/format'
import { StatusBadge } from './StatusBadge'

type FilterKey = 'all' | 'matched' | 'pending' | 'fast' | 'standard'
type ViewMode = 'paired' | 'compare'

interface ItemsTableProps {
  items: OrderItem[]
  lang: Lang
  requestStatus: RequestStatusId
  activeFilter: FilterKey
  onFilterChange: (filter: FilterKey) => void
  onSelectItem: (item: OrderItem) => void
  highlightedItemId: number | null
}

export function ItemsTable({
  items,
  lang,
  requestStatus,
  activeFilter,
  onFilterChange,
  onSelectItem,
  highlightedItemId,
}: ItemsTableProps) {
  const [query, setQuery] = useState('')
  const [viewMode, setViewMode] = useState<ViewMode>('paired')

  const isPreMatch = requestStatus === 'received'

  const counts = useMemo(() => {
    const matched = items.filter((i) => i.status === 'matched').length
    const pending = items.filter((i) => i.status === 'pending').length
    const fast = items.filter((i) => getShippingGroupKey(i.shippingEta) === 'fast').length
    const standard = items.filter((i) => getShippingGroupKey(i.shippingEta) === 'standard').length
    return { all: items.length, matched, pending, fast, standard }
  }, [items])

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items.filter((item) => {
      if (activeFilter === 'matched' && item.status !== 'matched') return false
      if (activeFilter === 'pending' && item.status !== 'pending') return false
      if (activeFilter === 'fast' && getShippingGroupKey(item.shippingEta) !== 'fast') return false
      if (activeFilter === 'standard' && getShippingGroupKey(item.shippingEta) !== 'standard') {
        return false
      }
      if (!q) return true
      return (
        item.clientName.toLowerCase().includes(q) ||
        (item.supplierName?.toLowerCase().includes(q) ?? false) ||
        (item.supplierSku?.toLowerCase().includes(q) ?? false) ||
        String(item.id) === q
      )
    })
  }, [items, activeFilter, query])

  const matchedTotalKopecks = useMemo(() => computeMatchedTotalKopecks(items), [items])

  const filters: { key: FilterKey; label: string; count: number; accent?: 'amber' }[] = [
    { key: 'all', label: lang === 'ru' ? 'Все' : 'All', count: counts.all },
    { key: 'matched', label: lang === 'ru' ? 'Подобраны' : 'Matched', count: counts.matched },
    {
      key: 'pending',
      label: lang === 'ru' ? 'Ожидают подбора' : 'Pending',
      count: counts.pending,
      accent: 'amber',
    },
    { key: 'fast', label: lang === 'ru' ? '2–3 дня' : '2–3 days', count: counts.fast },
    { key: 'standard', label: lang === 'ru' ? '5–7 дней' : '5–7 days', count: counts.standard },
  ]

  const getPendingSubtitle = () => {
    if (requestStatus === 'ready_for_approval') {
      return lang === 'ru'
        ? 'Предлагаем вынести в отдельный дозаказ'
        : 'Suggested to split into a separate backorder'
    }
    if (requestStatus === 'in_fulfillment' || requestStatus === 'shipped') {
      return lang === 'ru'
        ? 'Вынесена в отдельный заказ (вне счёта DEMO-853933)'
        : 'Split into a separate order (outside DEMO-853933)'
    }
    return lang === 'ru'
      ? 'Менеджер уточняет наличие и цену у поставщика'
      : 'Manager is confirming stock and price with supplier'
  }

  return (
    <section
      id="order-items"
      className="w-full min-w-0 overflow-hidden rounded-2xl border border-[#E4E7EC] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
    >
      {/* Header */}
      <div className="border-b border-[#EAECF0] px-4 py-4 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold tracking-tight text-[#101828]">
              {lang === 'ru' ? 'Состав заявки' : 'Order line items'}
            </h2>
            <p className="mt-0.5 text-xs text-[#667085]">
              {isPreMatch
                ? lang === 'ru'
                  ? 'Исходный список из 10 позиций — подбор предложений ещё не начался.'
                  : 'Original list of 10 requested items — supplier matching has not started yet.'
                : lang === 'ru'
                  ? 'Показана связь между вашей исходной строкой и предложением поставщика. Нажмите на позицию для подробностей.'
                  : 'Shows how each requested item maps to the supplier offer. Click any row for full details.'}
            </p>
          </div>

          {/* Desktop view mode toggle */}
          {!isPreMatch && (
            <div className="hidden shrink-0 items-center rounded-lg border border-[#E4E7EC] bg-[#F8FAFC] p-0.5 lg:inline-flex">
              <button
                type="button"
                onClick={() => setViewMode('paired')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  viewMode === 'paired'
                    ? 'bg-white text-[#101828] shadow-xs'
                    : 'text-[#667085] hover:text-[#101828]'
                }`}
              >
                {lang === 'ru' ? 'Связанный вид' : 'Paired view'}
              </button>
              <button
                type="button"
                onClick={() => setViewMode('compare')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  viewMode === 'compare'
                    ? 'bg-white text-[#101828] shadow-xs'
                    : 'text-[#667085] hover:text-[#101828]'
                }`}
              >
                {lang === 'ru' ? 'Две колонки' : 'Side-by-side'}
              </button>
            </div>
          )}
        </div>

        {/* Filters + Search */}
        <div className="mt-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {filters.map((f) => {
              const active = activeFilter === f.key
              const isAmber = f.accent === 'amber' && f.count > 0 && !isPreMatch
              return (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => onFilterChange(f.key)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    active
                      ? isAmber
                        ? 'border-[#D97706] bg-[#B54708] text-white'
                        : 'border-[#101828] bg-[#101828] text-white'
                      : isAmber
                        ? 'border-[#FEDF89] bg-[#FFFAEB] text-[#B54708] hover:bg-[#FEF0C7]'
                        : 'border-[#E4E7EC] bg-white text-[#475467] hover:bg-[#F9FAFB] hover:text-[#101828]'
                  }`}
                >
                  <span>{f.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none tabular-nums ${
                      active
                        ? 'bg-white/20 text-white'
                        : isAmber
                          ? 'bg-[#FEF0C7] text-[#B54708]'
                          : 'bg-[#F2F4F7] text-[#475467]'
                    }`}
                  >
                    {f.count}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#98A2B3]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={lang === 'ru' ? 'Поиск по названию или SKU...' : 'Search name or SKU...'}
              className="w-full rounded-lg border border-[#D0D5DD] bg-white py-1.5 pr-7 pl-8 text-xs text-[#101828] placeholder:text-[#98A2B3] outline-none transition-colors focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#DBEAFE]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute top-1/2 right-2 -translate-y-1/2 text-[#98A2B3] hover:text-[#475467]"
                aria-label={lang === 'ru' ? 'Очистить поиск' : 'Clear search'}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Empty search state */}
      {filteredItems.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="text-sm font-medium text-[#344054]">
            {lang === 'ru' ? 'По вашему фильтру позиции не найдены' : 'No items match the current filter'}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('')
              onFilterChange('all')
            }}
            className="mt-2 text-xs font-semibold text-[#1D4ED8] hover:underline"
          >
            {lang === 'ru' ? 'Сбросить фильтр и поиск' : 'Reset filter and search'}
          </button>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#EAECF0] bg-[#F8FAFC] text-[11px] font-semibold uppercase tracking-wide text-[#667085]">
                  <th className="w-9 py-3 pl-4 pr-1.5">№</th>
                  {viewMode === 'compare' && !isPreMatch ? (
                    <>
                      <th className="w-[24%] px-2.5 py-3 leading-tight">
                        {lang === 'ru' ? 'Ваша заявка' : 'Your request'}
                      </th>
                      <th className="w-[29%] px-2.5 py-3 leading-tight">
                        {lang === 'ru' ? 'Поставщик' : 'Supplier offer'}
                      </th>
                    </>
                  ) : (
                    <th className="px-3 py-3 leading-tight">
                      {isPreMatch
                        ? lang === 'ru'
                          ? 'Позиция из заявки'
                          : 'Requested item'
                        : lang === 'ru'
                          ? 'Товар поставщика и заявка'
                          : 'Supplier offer & requested line'}
                    </th>
                  )}
                  <th className="whitespace-nowrap px-2.5 py-3 text-right">
                    {lang === 'ru' ? 'Кол-во' : 'Qty'}
                  </th>
                  <th className="whitespace-nowrap px-2.5 py-3 text-right">
                    {lang === 'ru' ? 'Цена' : 'Price'}
                  </th>
                  <th className="whitespace-nowrap px-2.5 py-3 text-right">
                    {lang === 'ru' ? 'Сумма' : 'Total'}
                  </th>
                  <th className="whitespace-nowrap py-3 pl-2.5 pr-4 text-right">
                    {lang === 'ru' ? 'Отгрузка' : 'ETA'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAECF0] text-sm">
                {filteredItems.map((item) => {
                  const isPending = item.status === 'pending' || isPreMatch
                  const isHighlighted = highlightedItemId === item.id
                  const isFast = getShippingGroupKey(item.shippingEta) === 'fast'

                  return (
                    <tr
                      key={item.id}
                      id={`item-row-${item.id}`}
                      onClick={() => onSelectItem(item)}
                      className={`group cursor-pointer transition-colors ${
                        item.status === 'pending' && !isPreMatch
                          ? 'bg-[#FFFAEB]/65 hover:bg-[#FEF3C7]/45'
                          : isHighlighted
                            ? 'bg-[#EFF6FF]'
                            : 'bg-white hover:bg-[#F8FAFC]'
                      }`}
                    >
                      {/* # */}
                      <td className="py-3.5 pl-4 pr-1.5 align-top text-xs font-medium text-[#667085] tabular-nums">
                        <span
                          className={`inline-flex h-6 w-6 items-center justify-center rounded-md ${
                            item.status === 'pending' && !isPreMatch
                              ? 'bg-[#FEF0C7] font-semibold text-[#B54708] ring-1 ring-dashed ring-[#F59E0B]'
                              : 'bg-[#F2F4F7] text-[#475467]'
                          }`}
                        >
                          {item.id}
                        </span>
                      </td>

                      {/* Item columns */}
                      {viewMode === 'compare' && !isPreMatch ? (
                        <>
                          <td className="px-2.5 py-3.5 align-top">
                            <p className="break-words text-xs leading-snug text-[#344054]">
                              {item.clientName}
                            </p>
                          </td>
                          <td className="px-2.5 py-3.5 align-top">
                            {item.status === 'matched' ? (
                              <div>
                                <p className="text-[13px] font-medium leading-snug text-[#101828]">
                                  {item.supplierName}
                                </p>
                                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#067647]">
                                    <CheckCircle2 className="h-3 w-3" />
                                    {lang === 'ru' ? 'Подобрано' : 'Matched'}
                                  </span>
                                  {item.supplierSku && (
                                    <span className="rounded bg-[#F2F4F7] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#475467]">
                                      {item.supplierSku}
                                    </span>
                                  )}
                                </div>
                              </div>
                            ) : (
                              <div>
                                <StatusBadge
                                  tone="warning"
                                  size="sm"
                                  icon={<Clock className="h-3 w-3" />}
                                >
                                  {lang === 'ru' ? 'Ожидает подбора' : 'Awaiting match'}
                                </StatusBadge>
                                <p className="mt-1 text-xs leading-snug text-[#B54708]/90">
                                  {getPendingSubtitle()}
                                </p>
                              </div>
                            )}
                          </td>
                        </>
                      ) : (
                        <td className="px-3 py-3.5 align-top">
                          {isPreMatch ? (
                            <div>
                              <p className="font-medium leading-snug text-[#101828]">
                                {item.clientName}
                              </p>
                              <div className="mt-1.5">
                                <StatusBadge tone="neutral" size="sm" dot>
                                  {lang === 'ru' ? 'Ожидает начала подбора' : 'Queued for matching'}
                                </StatusBadge>
                              </div>
                            </div>
                          ) : item.status === 'matched' ? (
                            <div className="space-y-1.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-medium leading-snug text-[#101828] group-hover:text-[#1D4ED8] transition-colors">
                                  {item.supplierName}
                                </span>
                              </div>
                              <div className="flex items-start gap-1.5 text-xs leading-snug text-[#667085]">
                                <CornerDownRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#98A2B3]" />
                                <span className="min-w-0">
                                  <span className="font-medium text-[#475467]">
                                    {lang === 'ru' ? 'Из заявки:' : 'Requested:'}
                                  </span>{' '}
                                  {item.clientName}
                                </span>
                              </div>
                              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                                <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF3] px-2 py-0.5 text-[11px] font-medium text-[#067647]">
                                  <CheckCircle2 className="h-3 w-3" />
                                  {lang === 'ru' ? 'Подобрано' : 'Matched'}
                                </span>
                                {item.supplierSku && (
                                  <span className="rounded bg-[#F2F4F7] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#475467]">
                                    {item.supplierSku}
                                  </span>
                                )}
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-1.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-medium leading-snug text-[#101828]">
                                  {item.clientName}
                                </span>
                                <StatusBadge
                                  tone="warning"
                                  size="sm"
                                  icon={<Clock className="h-3 w-3" />}
                                >
                                  {lang === 'ru' ? 'Ожидает подбора' : 'Awaiting match'}
                                </StatusBadge>
                              </div>
                              <p className="text-xs leading-snug text-[#9A3412]">
                                {getPendingSubtitle()}
                              </p>
                              <p className="inline-flex items-center gap-1 text-[11px] font-medium text-[#B54708]">
                                <Info className="h-3 w-3" />
                                {lang === 'ru'
                                  ? 'Не включена в расчёт 131 786,00 ₽ и текущий счёт'
                                  : 'Not included in the 131,786.00 ₽ total or current invoice'}
                              </p>
                            </div>
                          )}
                        </td>
                      )}

                      {/* Qty */}
                      <td className="whitespace-nowrap px-2.5 py-3.5 text-right align-top text-xs font-medium text-[#344054] tabular-nums">
                        {item.quantity} {localizeUnit(item.unit, lang)}
                      </td>

                      {/* Unit Price */}
                      <td className="whitespace-nowrap px-2.5 py-3.5 text-right align-top tabular-nums">
                        {!isPending && item.unitPriceKopecks !== null ? (
                          <span className="text-xs text-[#344054]">
                            {formatKopecks(item.unitPriceKopecks)}
                          </span>
                        ) : (
                          <span className="inline-flex flex-col items-end">
                            <span className="text-sm font-medium text-[#98A2B3]">—</span>
                            <span className="text-[10px] font-medium text-[#B54708]">
                              {lang === 'ru' ? 'Уточняется' : 'TBD'}
                            </span>
                          </span>
                        )}
                      </td>

                      {/* Total */}
                      <td className="whitespace-nowrap px-2.5 py-3.5 text-right align-top tabular-nums">
                        {!isPending && item.lineTotalKopecks !== null ? (
                          <span className="text-xs font-semibold text-[#101828]">
                            {formatKopecks(item.lineTotalKopecks)}
                          </span>
                        ) : (
                          <span className="inline-flex flex-col items-end">
                            <span className="text-sm font-medium text-[#98A2B3]">—</span>
                            <span className="text-[10px] font-medium text-[#B54708]">
                              {lang === 'ru' ? 'Не оценено' : 'Unpriced'}
                            </span>
                          </span>
                        )}
                      </td>

                      {/* Shipping */}
                      <td className="whitespace-nowrap py-3.5 pl-2.5 pr-4 text-right align-top">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {!isPending && item.shippingEta ? (
                            <span
                              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium ${
                                isFast
                                  ? 'bg-[#ECFDF3] text-[#067647]'
                                  : 'bg-[#EFF6FF] text-[#1D4ED8]'
                              }`}
                            >
                              <Truck className="h-3 w-3 shrink-0" />
                              {getShortEta(item.shippingEta, lang)}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-md border border-dashed border-[#FEDF89] bg-[#FFFAEB] px-2 py-0.5 text-[11px] font-medium text-[#B54708]">
                              {lang === 'ru' ? 'Уточняется' : 'TBD'}
                            </span>
                          )}
                          <ChevronRight className="h-4 w-4 shrink-0 text-[#D0D5DD] transition-transform group-hover:translate-x-0.5 group-hover:text-[#667085]" />
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Responsive Cards */}
          <div className="min-w-0 divide-y divide-[#EAECF0] md:hidden">
            {filteredItems.map((item) => {
              const isPending = item.status === 'pending' || isPreMatch
              const isAmber = item.status === 'pending' && !isPreMatch
              const isFast = getShippingGroupKey(item.shippingEta) === 'fast'

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectItem(item)}
                  className={`block w-full min-w-0 overflow-hidden px-4 py-4 text-left transition-colors ${
                    isAmber ? 'bg-[#FFFAEB]/75 hover:bg-[#FEF3C7]/45' : 'bg-white hover:bg-[#F8FAFC]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex h-5 w-5 items-center justify-center rounded text-[11px] font-semibold tabular-nums ${
                          isAmber
                            ? 'bg-[#FEF0C7] text-[#B54708] ring-1 ring-dashed ring-[#F59E0B]'
                            : 'bg-[#F2F4F7] text-[#475467]'
                        }`}
                      >
                        {item.id}
                      </span>
                      {!isPending && item.supplierSku ? (
                        <span className="rounded bg-[#F2F4F7] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#475467]">
                          {item.supplierSku}
                        </span>
                      ) : isAmber ? (
                        <StatusBadge tone="warning" size="sm" icon={<Clock className="h-3 w-3" />}>
                          {lang === 'ru' ? 'Ожидает подбора' : 'Awaiting match'}
                        </StatusBadge>
                      ) : (
                        <StatusBadge tone="neutral" size="sm" dot>
                          {lang === 'ru' ? 'Ожидает' : 'Queued'}
                        </StatusBadge>
                      )}
                    </div>

                    {!isPending && item.shippingEta ? (
                      <span
                        className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium ${
                          isFast ? 'bg-[#ECFDF3] text-[#067647]' : 'bg-[#EFF6FF] text-[#1D4ED8]'
                        }`}
                      >
                        {getShortEta(item.shippingEta, lang)}
                      </span>
                    ) : (
                      <span className="shrink-0 rounded border border-dashed border-[#FEDF89] bg-[#FFFAEB] px-1.5 py-0.5 text-[10px] font-medium text-[#B54708]">
                        {lang === 'ru' ? 'Срок уточняется' : 'ETA TBD'}
                      </span>
                    )}
                  </div>

                  <div className="mt-2.5 min-w-0">
                    {!isPending && item.supplierName ? (
                      <>
                        <p className="break-words text-sm font-semibold leading-snug text-[#101828]">
                          {item.supplierName}
                        </p>
                        <div className="mt-1 flex min-w-0 items-start gap-1.5 text-xs leading-snug text-[#667085]">
                          <CornerDownRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#98A2B3]" />
                          <span className="min-w-0 flex-1 break-words">
                            {lang === 'ru' ? 'Из заявки: ' : 'Requested: '}
                            {item.clientName}
                          </span>
                        </div>
                      </>
                    ) : (
                      <>
                        <p className="break-words text-sm font-semibold leading-snug text-[#101828]">
                          {item.clientName}
                        </p>
                        {isAmber && (
                          <p className="mt-1 break-words text-xs leading-snug text-[#9A3412]">
                            {getPendingSubtitle()}
                          </p>
                        )}
                      </>
                    )}
                  </div>

                  <div className="mt-3 flex items-baseline justify-between border-t border-[#EAECF0]/80 pt-2.5">
                    <div className="text-xs text-[#475467] tabular-nums">
                      <span className="font-medium text-[#101828]">
                        {item.quantity} {localizeUnit(item.unit, lang)}
                      </span>
                      {!isPending && item.unitPriceKopecks !== null ? (
                        <span> × {formatKopecks(item.unitPriceKopecks)}</span>
                      ) : (
                        <span className="text-[#B54708]">
                          {' · '}
                          {lang === 'ru' ? 'цена уточняется' : 'price TBD'}
                        </span>
                      )}
                    </div>

                    <div className="text-right tabular-nums">
                      {!isPending && item.lineTotalKopecks !== null ? (
                        <span className="text-sm font-semibold text-[#101828]">
                          {formatKopecks(item.lineTotalKopecks)}
                        </span>
                      ) : (
                        <span className="text-xs font-medium text-[#B54708]">
                          {lang === 'ru' ? 'Не оценено' : 'Unpriced'}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </>
      )}

      {/* Footer Totals Band */}
      <div className="border-t border-[#EAECF0] bg-[#F8FAFC] px-4 py-4 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            {isPreMatch ? (
              <p className="text-xs text-[#475467]">
                {lang === 'ru'
                  ? 'Стоимость будет рассчитана после подбора предложений поставщиков по всем 10 позициям.'
                  : 'Total will be calculated once supplier offers are matched for the 10 items.'}
              </p>
            ) : (
              <>
                <div className="flex items-start gap-2 text-xs text-[#9A3412]">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D97706]" />
                  <span>
                    {requestStatus === 'in_selection'
                      ? lang === 'ru'
                        ? 'Итоговая сумма может измениться: позиция №10 («Тройник DN160/110 45°», 4 шт.) ещё не оценена и не включена в 131 786,00 ₽.'
                        : 'Final total may still change: item #10 (“Тройник DN160/110 45°”, 4 pcs) is not yet priced and is excluded from 131,786.00 ₽.'
                      : lang === 'ru'
                        ? 'В сумму включены только 9 подобранных позиций. Позиция №10 вынесена за пределы счёта DEMO-853933.'
                        : 'Total covers the 9 matched items only. Item #10 is outside invoice DEMO-853933.'}
                  </span>
                </div>
                <p className="pl-5.5 text-[11px] text-[#667085]">
                  {lang === 'ru'
                    ? 'Учебная сумма; отдельное начисление НДС не предусмотрено.'
                    : 'Training amount; separate VAT calculation is not applied.'}
                </p>
              </>
            )}
          </div>

          <div className="flex shrink-0 items-baseline justify-between gap-4 border-t border-[#E4E7EC] pt-2.5 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
            <span className="text-xs font-medium text-[#475467]">
              {isPreMatch
                ? lang === 'ru'
                  ? 'Предварительный итог'
                  : 'Estimated total'
                : requestStatus === 'in_selection'
                  ? lang === 'ru'
                    ? 'Оценено (9 из 10 поз.)'
                    : 'Priced (9 of 10 items)'
                  : lang === 'ru'
                    ? 'Итого (9 поз.)'
                    : 'Total (9 items)'}
            </span>
            <span className="text-xl font-bold tracking-tight text-[#101828] tabular-nums">
              {isPreMatch ? '—' : formatKopecks(matchedTotalKopecks)}
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
