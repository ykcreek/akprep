import type { InputHTMLAttributes } from 'react'

/**
 * A hidden field people never see or reach, but spam bots fill in. The server
 * should drop any submission where it has a value.
 */
export function Honeypot(props: Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'tabIndex' | 'autoComplete'>) {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        Leave this empty
        <input type="text" tabIndex={-1} autoComplete="off" {...props} />
      </label>
    </div>
  )
}
