import { useState } from 'react'
import { Check, Copy, ExternalLink } from 'lucide-react'
import { Button, Link } from '@/shared/components'

/** A link shown in full, with Copy (and optionally Open) buttons. */
export function CopyField({ value, openLabel }: { value: string; openLabel?: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard blocked: the text is still there to select by hand
    }
  }
  return (
    <div className="flex items-center gap-2 rounded-md border border-line bg-surface py-1.5 pr-1.5 pl-3">
      <code className="min-w-0 flex-1 truncate text-sm text-ink">{value}</code>
      <Button variant="secondary" size="sm" onClick={copy}>
        {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
        <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
      </Button>
      {openLabel && (
        <Link href={value} variant="secondary" size="sm" aria-label={openLabel}>
          <ExternalLink size={16} aria-hidden="true" />
        </Link>
      )}
    </div>
  )
}
