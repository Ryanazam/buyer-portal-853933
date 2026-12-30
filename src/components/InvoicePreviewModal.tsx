import { Download, ExternalLink, ShieldAlert, X } from 'lucide-react'
import { useState } from 'react'
import type { Lang, OrderData } from '../types/order'
import { formatKopecks } from '../utils/format'

interface InvoicePreviewModalProps {
  open: boolean
  order: OrderData
  lang: Lang
  onClose: () => void
  onDownload: () => void
}

export function InvoicePreviewModal({
  open,
  order,
  lang,
  onClose,
  onDownload,
}: InvoicePreviewModalProps) {
  const [previewMode, setPreviewMode] = useState<'document' | 'pdf'>('document')

  if (!open) return null

  const matchedItems = order.items.filter((i) => i.status === 'matched')

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/55 p-3 backdrop-blur-[2px] sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'ru' ? 'Предпросмотр учебного счёта' : 'Training invoice preview'}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAECF0] px-4 py-3 sm:px-5 sm:py-3.5">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-[#101828]">
              {lang === 'ru'
                ? `Предпросмотр счёта ${order.invoice.number}`
                : `Invoice preview ${order.invoice.number}`}
            </h3>
            <p className="text-xs text-[#667085]">
              {order.invoice.filename} ·{' '}
              {lang === 'ru' ? `Заявка №${order.number}` : `Request #${order.number}`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Switcher (md+) */}
            <div className="hidden items-center rounded-lg border border-[#E4E7EC] bg-[#F8FAFC] p-0.5 md:inline-flex">
              <button
                type="button"
                onClick={() => setPreviewMode('document')}
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  previewMode === 'document'
                    ? 'bg-white text-[#101828] shadow-xs'
                    : 'text-[#667085] hover:text-[#101828]'
                }`}
              >
                {lang === 'ru' ? 'Макет счёта' : 'Document'}
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode('pdf')}
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  previewMode === 'pdf'
                    ? 'bg-white text-[#101828] shadow-xs'
                    : 'text-[#667085] hover:text-[#101828]'
                }`}
              >
                {lang === 'ru' ? 'PDF-файл' : 'Embedded PDF'}
              </button>
            </div>

            <a
              href={order.invoice.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D0D5DD] bg-white px-3 py-1.5 text-xs font-semibold text-[#344054] hover:bg-[#F9FAFB]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {lang === 'ru' ? 'Открыть PDF' : 'Open PDF'}
              </span>
            </a>
            <a
              href={order.invoice.url}
              download={order.invoice.filename}
              onClick={onDownload}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1E40AF]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{lang === 'ru' ? 'Скачать PDF' : 'Download PDF'}</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-[#667085] hover:bg-[#F2F4F7] hover:text-[#101828]"
              aria-label={lang === 'ru' ? 'Закрыть' : 'Close'}
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Warning strip */}
        <div className="flex items-center gap-2 border-b border-[#EAD89B] bg-[#FDF6DC] px-4 py-2 text-xs font-medium text-[#78350F] sm:px-5">
          <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-[#B45309]" />
          <span>
            {lang === 'ru'
              ? 'ВЫМЫШЛЕННЫЕ ДАННЫЕ. НЕ ДЛЯ РЕАЛЬНЫХ ПЛАТЕЖЕЙ.'
              : 'FICTIONAL DATA. NOT FOR REAL PAYMENTS.'}
          </span>
        </div>

        {/* Preview area */}
        <div className="flex-1 overflow-y-auto bg-[#F1F5F9] p-3 sm:p-6">
          {previewMode === 'pdf' ? (
            <div className="hidden h-[66vh] w-full overflow-hidden rounded-xl border border-[#CBD5E1] bg-white shadow-sm md:block">
              <iframe
                src={order.invoice.url}
                title={`PDF ${order.invoice.number}`}
                className="h-full w-full"
              />
            </div>
          ) : null}

          {/* Crisp A4-styled document preview matching public/materials/invoice-demo.pdf */}
          <div
            className={`mx-auto max-w-[760px] rounded-xl border border-[#CBD5E1] bg-white p-5 shadow-md sm:p-9 ${
              previewMode === 'pdf' ? 'md:hidden' : 'block'
            }`}
          >
            <h2 className="text-xl font-bold tracking-tight text-[#1E293B] sm:text-2xl">
              УЧЕБНЫЙ СЧЁТ
            </h2>
            <p className="mt-1 text-xs font-bold text-[#1E293B] sm:text-sm">
              {order.invoice.number} / Заявка №{order.number}
            </p>

            <div className="mt-4 border border-[#EAD89B] bg-[#FDF6DC] px-3.5 py-2.5 text-xs font-bold text-[#1F2937]">
              ВЫМЫШЛЕННЫЕ ДАННЫЕ. НЕ ДЛЯ РЕАЛЬНЫХ ПЛАТЕЖЕЙ.
            </div>

            <div className="mt-5 space-y-0.5 text-xs leading-relaxed text-[#374151] sm:text-[13px]">
              <div>Поставщик: ООО Учебный поставщик (вымышленная организация).</div>
              <div>Плательщик: {order.payer.name}</div>
              <div>
                Тестовые ИНН {order.payer.inn} / КПП {order.payer.kpp}
              </div>
              <div>
                {order.payer.address} / {order.payer.email}
              </div>
              <div>Банковские реквизиты не указаны: документ учебный.</div>
            </div>

            {/* Desktop table inside document */}
            <div className="mt-5 hidden overflow-hidden sm:block">
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#CBD5E1] bg-[#E9EDF3] text-left text-[#1E293B]">
                    <th className="w-8 px-2.5 py-2 font-bold">№</th>
                    <th className="px-2.5 py-2 font-bold">Товар поставщика</th>
                    <th className="whitespace-nowrap px-2.5 py-2 font-bold">Кол-во</th>
                    <th className="whitespace-nowrap px-2.5 py-2 text-right font-bold">
                      Цена, руб.
                    </th>
                    <th className="whitespace-nowrap px-2.5 py-2 text-right font-bold">
                      Сумма, руб.
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB] text-[#374151]">
                  {matchedItems.map((item) => (
                    <tr key={item.id}>
                      <td className="px-2.5 py-2 text-[#4B5563]">{item.id}</td>
                      <td className="px-2.5 py-2">{item.supplierName}</td>
                      <td className="whitespace-nowrap px-2.5 py-2">
                        {item.quantity} {item.unit}
                      </td>
                      <td className="whitespace-nowrap px-2.5 py-2 text-right tabular-nums">
                        {item.unitPriceKopecks !== null
                          ? formatKopecks(item.unitPriceKopecks, { showSymbol: false })
                          : '—'}
                      </td>
                      <td className="whitespace-nowrap px-2.5 py-2 text-right tabular-nums">
                        {item.lineTotalKopecks !== null
                          ? formatKopecks(item.lineTotalKopecks, { showSymbol: false })
                          : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile item list inside document */}
            <div className="mt-4 divide-y divide-[#EAECF0] border-y border-[#EAECF0] sm:hidden">
              {matchedItems.map((item) => (
                <div key={item.id} className="py-2 text-xs">
                  <div className="font-medium text-[#101828]">
                    {item.id}. {item.supplierName}
                  </div>
                  <div className="mt-0.5 flex justify-between text-[#475467] tabular-nums">
                    <span>
                      {item.quantity} {item.unit} ×{' '}
                      {item.unitPriceKopecks !== null
                        ? formatKopecks(item.unitPriceKopecks)
                        : '—'}
                    </span>
                    <span className="font-semibold text-[#101828]">
                      {item.lineTotalKopecks !== null
                        ? formatKopecks(item.lineTotalKopecks)
                        : '—'}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 text-right">
              <div className="text-lg font-bold text-[#111827] tabular-nums sm:text-xl">
                Итого к оплате: {formatKopecks(order.totalKopecks, { showSymbol: false })} руб.
              </div>
            </div>
            <p className="mt-1 text-[11px] text-[#4B5563]">
              Учебная сумма; отдельное начисление НДС не предусмотрено.
            </p>

            <div className="mt-4 space-y-1.5 text-[11px] leading-relaxed text-[#4B5563]">
              <p>
                Позиция 10: Тройник DN160/110 45°, 4 шт. - ожидает подбора, в счёт и итог не
                включена.
              </p>
              <p>
                В счёт включены только 9 подобранных позиций. Сроки отгрузки по каждой позиции
                приведены в order.json. Статус оплаты: не оплачено.
              </p>
            </div>

            <div className="mt-7 flex items-center justify-between border-t border-[#CBD5E1] pt-2.5 text-[10px] text-[#6B7280]">
              <span>Учебный документ / Вымышленные реквизиты / Не для реальных платежей</span>
              <span>1</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
