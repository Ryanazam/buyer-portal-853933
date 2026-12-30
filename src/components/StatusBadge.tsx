import type { ReactNode } from 'react'

export type BadgeTone = 'neutral' | 'info' | 'warning' | 'danger' | 'success'

interface StatusBadgeProps {
  tone: BadgeTone
  children: ReactNode
  icon?: ReactNode
  dot?: boolean
  size?: 'sm' | 'md'
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-[#F2F4F7] text-[#344054] border-[#E4E7EC]',
  info: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',
  warning: 'bg-[#FFFAEB] text-[#B54708] border-[#FEDF89]',
  danger: 'bg-[#FEF3F2] text-[#B42318] border-[#FECDCA]',
  success: 'bg-[#ECFDF3] text-[#067647] border-[#ABEFC6]',
}

const DOT_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-[#667085]',
  info: 'bg-[#2563EB]',
  warning: 'bg-[#D97706]',
  danger: 'bg-[#DC2626]',
  success: 'bg-[#16A34A]',
}

export function StatusBadge({
  tone,
  children,
  icon,
  dot = false,
  size = 'md',
}: StatusBadgeProps) {
  const sizeClass =
    size === 'sm'
      ? 'px-2 py-0.5 text-[11px] gap-1.5'
      : 'px-2.5 py-1 text-xs gap-1.5'

  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full border font-medium leading-none ${sizeClass} ${TONE_CLASSES[tone]}`}
    >
      {icon ? (
        <span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center">{icon}</span>
      ) : dot ? (
        <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${DOT_CLASSES[tone]}`} />
      ) : null}
      <span>{children}</span>
    </span>
  )
}
