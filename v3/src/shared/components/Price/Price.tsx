import { cx } from '@/shared/utils/cx'

export interface PriceProps {
  amount: number | string
  currency?: string
  /** e.g. "/hour" */
  unit?: string
  tone?: 'default' | 'primary'
  /** Show the currency symbol small and raised, like "$40". */
  smallCurrency?: boolean
  align?: 'start' | 'center'
}

/** Large price figure. */
export function Price({ amount, currency = '$', unit, tone = 'default', smallCurrency = true, align = 'start' }: PriceProps) {
  return (
    <p
      className={cx(
        'flex items-baseline font-extrabold',
        tone === 'primary' ? 'text-primary' : 'text-ink',
        align === 'center' && 'justify-center',
      )}
    >
      <span className={cx('tracking-tighter', smallCurrency ? 'self-start text-2xl font-semibold' : 'text-5xl')}>
        {currency}
      </span>
      <span className="text-5xl tracking-tighter">{amount}</span>
      {unit && <span className="ml-1 text-xl font-normal text-ink-muted italic">{unit}</span>}
    </p>
  )
}
