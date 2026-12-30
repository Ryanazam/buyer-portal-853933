import type {
  ActivityEvent,
  PaymentStatusId,
  PaymentStatusMeta,
  RequestStatusId,
  RequestStatusMeta,
} from '../types/order'

/**
 * Simulated partial payment amount (used only when the reviewer switches
 * Payment Status to "partially_paid" to inspect partial-balance UI handling).
 */
export const DEMO_PARTIAL_PAID_KOPECKS = 6000000 // 60 000,00 ₽

export const REQUEST_STATUSES: RequestStatusMeta[] = [
  {
    id: 'received',
    order: 1,
    label: {
      ru: 'Заявка получена',
      en: 'Request received',
    },
    shortLabel: {
      ru: 'Получена',
      en: 'Received',
    },
    description: {
      ru: 'Список позиций зарегистрирован в учётной системе и ожидает распределения менеджеру.',
      en: 'Your item list is registered in the accounting system and queued for a manager.',
    },
    nowSummary: {
      ru: 'Проверяем номенклатуру из заявки и передаём список в отдел закупок.',
      en: 'Reviewing your submitted line items and routing the request to procurement.',
    },
    nextStep: {
      ru: 'Менеджер начнёт подбор предложений и остатков у поставщиков.',
      en: 'A manager will begin sourcing matching items and stock from suppliers.',
    },
    actionRequired: false,
    actionLabel: {
      ru: 'От вас ничего не требуется',
      en: 'No action needed',
    },
    actionHint: {
      ru: 'Вы получите уведомление, когда появятся первые подобранные позиции.',
      en: 'You will be notified once the first supplier offers are added.',
    },
    invoiceMode: 'unavailable',
    defaultPaymentStatus: 'not_issued',
    tone: 'neutral',
    completedSummary: {
      ru: 'Заявка отправлена и зарегистрирована',
      en: 'Request submitted and registered',
    },
    transitionTrigger: {
      ru: 'Автоматически при поступлении заявки от клиента',
      en: 'Automatic upon request submission',
    },
  },
  {
    id: 'in_selection',
    order: 2,
    label: {
      ru: 'Идёт подбор',
      en: 'Matching items',
    },
    shortLabel: {
      ru: 'Идёт подбор',
      en: 'Matching',
    },
    description: {
      ru: '9 из 10 позиций подобраны у поставщиков. По позиции №10 ещё уточняются наличие и цена.',
      en: '9 of 10 items have supplier offers. Item #10 is still awaiting availability and price.',
    },
    nowSummary: {
      ru: '9 позиций уже оценены и сведены в предварительный счёт. По позиции №10 («Тройник DN160/110 45°», 4 шт.) менеджер запрашивает остатки у поставщика.',
      en: '9 items are priced in a preliminary invoice. For item #10 (“Тройник DN160/110 45°”, 4 pcs), the manager is confirming stock with the supplier.',
    },
    nextStep: {
      ru: 'После подбора позиции №10 обновим итог и переведём заявку на ваше согласование.',
      en: 'Once item #10 is matched, we will update the total and send the quote for your approval.',
    },
    actionRequired: false,
    actionLabel: {
      ru: 'Действия не требуются',
      en: 'No action required',
    },
    actionHint: {
      ru: 'Можно заранее проверить 9 подобранных позиций и скачать предварительный счёт.',
      en: 'You can already review the 9 matched items and download the preliminary invoice.',
    },
    invoiceMode: 'preliminary',
    defaultPaymentStatus: 'unpaid',
    tone: 'info',
    completedSummary: {
      ru: 'Заявка принята, 9 позиций подобраны',
      en: 'Request accepted, 9 items matched',
    },
    transitionTrigger: {
      ru: 'Менеджер начал подбор и внёс первое предложение поставщика',
      en: 'Manager started sourcing and entered the first supplier offer',
    },
  },
  {
    id: 'ready_for_approval',
    order: 3,
    label: {
      ru: 'Ожидает согласования',
      en: 'Awaiting approval',
    },
    shortLabel: {
      ru: 'Согласование',
      en: 'Approval',
    },
    description: {
      ru: 'Предложение готово: проверьте наименования поставщиков, сроки отгрузки и подтвердите состав.',
      en: 'The quote is ready: review supplier items, shipping ETAs, and confirm the order scope.',
    },
    nowSummary: {
      ru: '9 позиций готовы к отгрузке на сумму 131 786,00 ₽. Позицию №10 предлагаем выделить в отдельный дозаказ, чтобы не задерживать основную поставку.',
      en: '9 items totaling 131,786.00 ₽ are ready to proceed. We recommend moving item #10 to a separate backorder so the main shipment is not delayed.',
    },
    nextStep: {
      ru: 'После вашего подтверждения зафиксируем финальный счёт DEMO-853933 для оплаты.',
      en: 'After your confirmation, invoice DEMO-853933 becomes final for payment.',
    },
    actionRequired: true,
    actionLabel: {
      ru: 'Требуется ваше действие',
      en: 'Action required',
    },
    actionHint: {
      ru: 'Проверьте соответствие товаров поставщика вашей заявке и подтвердите предложение.',
      en: 'Verify supplier item equivalents and approve the quote to proceed.',
    },
    invoiceMode: 'preliminary',
    defaultPaymentStatus: 'awaiting_payment',
    tone: 'warning',
    completedSummary: {
      ru: 'Подбор по основной партии завершён',
      en: 'Main batch sourcing completed',
    },
    transitionTrigger: {
      ru: 'Менеджер закрыл подбор по доступным позициям и отправил предложение клиенту',
      en: 'Manager finalized available offers and sent the quote for buyer review',
    },
  },
  {
    id: 'in_fulfillment',
    order: 4,
    label: {
      ru: 'В комплектации',
      en: 'In fulfillment',
    },
    shortLabel: {
      ru: 'Комплектация',
      en: 'Fulfillment',
    },
    description: {
      ru: 'Заявка согласована. После подтверждения оплаты склад комплектует две партии отгрузки.',
      en: 'Quote approved. Once payment is confirmed, the warehouse prepares two shipment batches.',
    },
    nowSummary: {
      ru: 'Собираем согласованные 9 позиций: первая партия (7 поз. DN110) — 2–3 раб. дня, вторая (2 поз. DN160 и клапан) — 5–7 раб. дней.',
      en: 'Picking the 9 approved items: batch 1 (7 DN110 items) in 2–3 business days, batch 2 (DN160 pipe & check valve) in 5–7 business days.',
    },
    nextStep: {
      ru: 'Передадим груз в доставку и обновим трекинг по каждой партии.',
      en: 'Handover to carrier and tracking update for each batch.',
    },
    actionRequired: false,
    actionLabel: {
      ru: 'Контролировать не нужно',
      en: 'No action needed',
    },
    actionHint: {
      ru: 'Все документы доступны в карточке счёта. Позиция №10 отслеживается отдельно.',
      en: 'Documents remain available in the invoice card. Item #10 is tracked separately.',
    },
    invoiceMode: 'final',
    defaultPaymentStatus: 'paid',
    tone: 'info',
    completedSummary: {
      ru: 'Предложение согласовано, передано на склад',
      en: 'Quote approved and handed to warehouse',
    },
    transitionTrigger: {
      ru: 'Покупатель согласовал состав заявки (для запуска отгрузки требуется оплата)',
      en: 'Buyer approved quote (shipment starts after payment confirmation)',
    },
  },
  {
    id: 'shipped',
    order: 5,
    label: {
      ru: 'Отгружена',
      en: 'Shipped',
    },
    shortLabel: {
      ru: 'Отгружена',
      en: 'Shipped',
    },
    description: {
      ru: 'Согласованные 9 позиций отгружены со склада. Закрывающие документы подготовлены.',
      en: 'All 9 approved items have been dispatched. Closing documents are prepared.',
    },
    nowSummary: {
      ru: 'Партии по счёту DEMO-853933 переданы в службу доставки (учебное демо-состояние).',
      en: 'Batches under invoice DEMO-853933 have been handed to delivery (demo state).',
    },
    nextStep: {
      ru: 'При получении проверьте количество и целостность упаковки по накладной.',
      en: 'Inspect item quantities and packaging upon delivery.',
    },
    actionRequired: false,
    actionLabel: {
      ru: 'Ожидайте доставку',
      en: 'Awaiting delivery',
    },
    actionHint: {
      ru: 'Заявка выполнена по 9 согласованным позициям; счёт доступен для архива.',
      en: '9 approved items fulfilled; invoice PDF remains available for your records.',
    },
    invoiceMode: 'final',
    defaultPaymentStatus: 'paid',
    tone: 'success',
    completedSummary: {
      ru: 'Все согласованные позиции отгружены',
      en: 'All approved items shipped',
    },
    transitionTrigger: {
      ru: 'Склад подтвердил передачу партий перевозчику',
      en: 'Warehouse confirmed carrier handover',
    },
  },
]

export const PAYMENT_STATUSES: PaymentStatusMeta[] = [
  {
    id: 'not_issued',
    label: {
      ru: 'Счёт не выставлен',
      en: 'Invoice not issued',
    },
    shortLabel: {
      ru: 'Не выставлен',
      en: 'Not issued',
    },
    description: {
      ru: 'Счёт сформируется после подбора и расчёта стоимости товарных позиций.',
      en: 'The invoice will be generated after supplier matching and pricing.',
    },
    actionRequired: false,
    tone: 'neutral',
    paidKopecks: () => 0,
  },
  {
    id: 'unpaid',
    label: {
      ru: 'Не оплачен',
      en: 'Unpaid',
    },
    shortLabel: {
      ru: 'Не оплачен',
      en: 'Unpaid',
    },
    description: {
      ru: 'Предварительный счёт сформирован на 9 оценённых позиций. Оплата ещё не поступала.',
      en: 'Preliminary invoice covers 9 priced items. No payment received yet.',
    },
    actionRequired: false,
    tone: 'neutral',
    paidKopecks: () => 0,
  },
  {
    id: 'awaiting_payment',
    label: {
      ru: 'Ожидает оплаты',
      en: 'Awaiting payment',
    },
    shortLabel: {
      ru: 'К оплате',
      en: 'Due',
    },
    description: {
      ru: 'Счёт DEMO-853933 готов к оплате. После зачисления средств запустится отгрузка.',
      en: 'Invoice DEMO-853933 is ready for payment. Shipping countdown starts once paid.',
    },
    actionRequired: true,
    tone: 'warning',
    paidKopecks: () => 0,
  },
  {
    id: 'partially_paid',
    label: {
      ru: 'Частично оплачен',
      en: 'Partially paid',
    },
    shortLabel: {
      ru: 'Частично',
      en: 'Partial',
    },
    description: {
      ru: 'Демо-состояние: зачислена часть суммы (60 000,00 ₽), остаток ожидается до отгрузки.',
      en: 'Demo state: partial payment (60,000.00 ₽) received; balance due prior to dispatch.',
    },
    actionRequired: true,
    tone: 'info',
    paidKopecks: () => DEMO_PARTIAL_PAID_KOPECKS,
  },
  {
    id: 'paid',
    label: {
      ru: 'Оплачен',
      en: 'Paid',
    },
    shortLabel: {
      ru: 'Оплачен',
      en: 'Paid',
    },
    description: {
      ru: 'Оплата подтверждена полностью. Отсчёт сроков отгрузки (2–3 / 5–7 раб. дней) запущен.',
      en: 'Payment confirmed in full. Shipping lead times (2–3 / 5–7 bus. days) are active.',
    },
    actionRequired: false,
    tone: 'success',
    paidKopecks: (total) => total,
  },
  {
    id: 'overdue',
    label: {
      ru: 'Просрочена оплата',
      en: 'Payment overdue',
    },
    shortLabel: {
      ru: 'Просрочен',
      en: 'Overdue',
    },
    description: {
      ru: 'Демо-состояние: срок резерва по счёту истёк. Цены и наличие могут потребовать актуализации.',
      en: 'Demo state: invoice reservation expired. Prices and stock may need re-confirmation.',
    },
    actionRequired: true,
    tone: 'danger',
    paidKopecks: () => 0,
  },
]

export const REQUEST_STATUS_MAP: Record<RequestStatusId, RequestStatusMeta> = Object.fromEntries(
  REQUEST_STATUSES.map((s) => [s.id, s]),
) as Record<RequestStatusId, RequestStatusMeta>

export const PAYMENT_STATUS_MAP: Record<PaymentStatusId, PaymentStatusMeta> = Object.fromEntries(
  PAYMENT_STATUSES.map((s) => [s.id, s]),
) as Record<PaymentStatusId, PaymentStatusMeta>

export function buildActivityLog(
  requestStatus: RequestStatusId,
  paymentStatus: PaymentStatusId,
): ActivityEvent[] {
  const stepOrder = REQUEST_STATUS_MAP[requestStatus].order
  const events: ActivityEvent[] = [
    {
      id: 'ev-created',
      timestamp: { ru: 'Сегодня, 09:42', en: 'Today, 09:42' },
      title: { ru: 'Заявка №853933 получена', en: 'Request #853933 received' },
      detail: {
        ru: 'Загружено 10 товарных позиций от ООО Учебный покупатель.',
        en: '10 product lines received from ООО Учебный покупатель.',
      },
      stage: 'received',
      tone: 'neutral',
    },
  ]

  if (stepOrder >= 2) {
    events.push({
      id: 'ev-matching',
      timestamp: { ru: 'Сегодня, 11:15', en: 'Today, 11:15' },
      title: { ru: 'Подобрано 9 из 10 позиций', en: '9 of 10 items matched' },
      detail: {
        ru: 'Позиции №1–9 оценены на 131 786,00 ₽. Позиция №10 ожидает ответа поставщика.',
        en: 'Lines #1–9 priced at 131,786.00 ₽. Line #10 awaits supplier reply.',
      },
      stage: 'in_selection',
      tone: 'info',
    })
    events.push({
      id: 'ev-invoice',
      timestamp: { ru: 'Сегодня, 11:28', en: 'Today, 11:28' },
      title: { ru: 'Сформирован счёт DEMO-853933', en: 'Invoice DEMO-853933 prepared' },
      detail: {
        ru: 'В учебный PDF включены 9 подобранных позиций. Позиция №10 не включена.',
        en: 'Training PDF includes 9 matched items. Line #10 is excluded.',
      },
      stage: 'in_selection',
      tone: 'warning',
    })
  }

  if (stepOrder >= 3) {
    events.push({
      id: 'ev-approval',
      timestamp: { ru: 'Демо-этап', en: 'Demo step' },
      title: { ru: 'Предложение готово к согласованию', en: 'Quote ready for approval' },
      detail: {
        ru: 'Ожидается подтверждение состава из 9 позиций (поз. №10 — в отдельный заказ).',
        en: 'Awaiting buyer confirmation of 9 items (line #10 split into backorder).',
      },
      stage: 'ready_for_approval',
      tone: 'warning',
    })
  }

  if (paymentStatus === 'partially_paid') {
    events.push({
      id: 'ev-partial',
      timestamp: { ru: 'Демо-оплата', en: 'Demo payment' },
      title: { ru: 'Поступил частичный платёж', en: 'Partial payment received' },
      detail: {
        ru: 'Зачислено 60 000,00 ₽. Остаток к оплате: 71 786,00 ₽.',
        en: '60,000.00 ₽ received. Remaining balance: 71,786.00 ₽.',
      },
      stage: 'payment',
      tone: 'info',
    })
  } else if (paymentStatus === 'overdue') {
    events.push({
      id: 'ev-overdue',
      timestamp: { ru: 'Демо-оплата', en: 'Demo payment' },
      title: { ru: 'Истёк срок оплаты счёта', en: 'Invoice payment overdue' },
      detail: {
        ru: 'Резерв позиций снят. Требуется подтвердить актуальность цен.',
        en: 'Reservation expired. Please confirm current pricing with your manager.',
      },
      stage: 'payment',
      tone: 'danger',
    })
  } else if (paymentStatus === 'paid') {
    events.push({
      id: 'ev-paid',
      timestamp: { ru: 'Демо-оплата', en: 'Demo payment' },
      title: { ru: 'Оплата 131 786,00 ₽ подтверждена', en: 'Payment of 131,786.00 ₽ confirmed' },
      detail: {
        ru: 'Запущен отсчёт сроков отгрузки по партиям (2–3 и 5–7 раб. дней).',
        en: 'Shipping lead time countdown started for both batches.',
      },
      stage: 'payment',
      tone: 'success',
    })
  }

  if (stepOrder >= 4) {
    events.push({
      id: 'ev-fulfill',
      timestamp: { ru: 'Демо-этап', en: 'Demo step' },
      title: { ru: 'Передано в комплектацию на склад', en: 'Sent to warehouse picking' },
      detail: {
        ru: 'Сборка идёт по двум партиям: DN110 (7 поз.) и DN160/клапан (2 поз.).',
        en: 'Picking scheduled in two batches: DN110 (7 items) and DN160/valve (2 items).',
      },
      stage: 'in_fulfillment',
      tone: 'info',
    })
  }

  if (stepOrder >= 5) {
    events.push({
      id: 'ev-shipped',
      timestamp: { ru: 'Демо-этап', en: 'Demo step' },
      title: { ru: 'Заявка отгружена', en: 'Order dispatched' },
      detail: {
        ru: 'Все 9 согласованных позиций переданы перевозчику.',
        en: 'All 9 approved items handed over to carrier.',
      },
      stage: 'shipped',
      tone: 'success',
    })
  }

  return events.reverse()
}
