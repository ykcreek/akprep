import { cx } from '@/shared/utils/cx'
import { FieldError } from '../Form/Form'

export interface Choice {
  value: string
  label: string
}

export interface ChoiceGroupProps {
  /** Shared name for the radio buttons; also the base for their ids. */
  name: string
  legend: string
  choices: Choice[]
  value: string
  onChange: (value: string) => void
  required?: boolean
  hint?: string
  error?: string
  /** Lay the choices out in a row (wraps on small screens). */
  inline?: boolean
}

/** A labelled set of radio buttons, shown as selectable tiles. */
export function ChoiceGroup({ name, legend, choices, value, onChange, required, hint, error, inline = true }: ChoiceGroupProps) {
  const hintId = hint ? `${name}-hint` : undefined
  const errorId = error ? `${name}-error` : undefined

  return (
    // The legend floats so browsers lay it out like normal content
    <fieldset aria-describedby={[hintId, errorId].filter(Boolean).join(' ') || undefined} className="m-0 min-w-0 border-0 p-0">
      <legend className="float-left mb-2 w-full p-0 text-sm font-medium text-ink">
        {legend}
        {required && (
          <span className="text-danger" aria-hidden="true">
            {' '}*
          </span>
        )}
      </legend>
      <div className="clear-both flex flex-col gap-2">
        <div className={cx('flex gap-2', inline ? 'flex-wrap' : 'flex-col')}>
          {choices.map((c) => {
            const id = `${name}-${c.value}`
            const checked = value === c.value
            return (
              <label
                key={c.value}
                htmlFor={id}
                className={cx(
                  'flex min-h-11 cursor-pointer items-center gap-2.5 rounded-md border px-4 py-2 text-sm transition-colors',
                  'has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-primary-subtle',
                  checked
                    ? 'border-primary bg-primary-subtle text-ink'
                    : 'border-line-strong bg-white text-ink-secondary hover:border-ink-muted',
                  error && !checked && 'border-danger',
                )}
              >
                <input
                  id={id}
                  type="radio"
                  name={name}
                  value={c.value}
                  checked={checked}
                  required={required}
                  onChange={() => onChange(c.value)}
                  className="size-4 cursor-pointer accent-primary"
                />
                {c.label}
              </label>
            )
          })}
        </div>
        {hint && (
          <span id={hintId} className="text-xs text-ink-muted">
            {hint}
          </span>
        )}
        {error && errorId && <FieldError id={errorId}>{error}</FieldError>}
      </div>
    </fieldset>
  )
}
