import { loadAdminSession } from '@/shared/admin/session'
import { env } from '@/shared/config/env'

const SENT = 'vitaprep.visit'
const LIVE_HOSTS = ['vitaprep.org', 'www.vitaprep.org']

/**
 * Counts this visit once (per browser tab session) for the admin portal's Analytics: the page it
 * landed on, the site that sent it (host name only) and any utm_ tags on the link. No cookies,
 * nothing that identifies the visitor; the server only adds 1 to that day's counters.
 * Only on vitaprep.org (not in development, on staging or previews); skipped on admin pages, for signed-in admins, and when the browser asks not to be tracked.
 */
export function trackVisit() {
  try {
    // Only the real site: staging and previews are people testing, and would muddy the numbers
    if (!LIVE_HOSTS.includes(window.location.hostname)) return
    if (sessionStorage.getItem(SENT) || window.location.pathname.startsWith('/admin')) return
    const nav = navigator as Navigator & { globalPrivacyControl?: boolean }
    if (nav.doNotTrack === '1' || nav.globalPrivacyControl || loadAdminSession()) return
    sessionStorage.setItem(SENT, '1')

    const params = new URLSearchParams(window.location.search)
    let ref = ''
    try {
      ref = document.referrer ? new URL(document.referrer).hostname : ''
    } catch {
      ref = ''
    }
    const body = JSON.stringify({
      path: window.location.pathname,
      ref,
      utm_source: params.get('utm_source') ?? '',
      utm_campaign: params.get('utm_campaign') ?? '',
    })
    // A beacon is sent even if the visitor leaves at once, and plain text needs no CORS preflight
    navigator.sendBeacon?.(`${env.apiUrl}/site/visit`, new Blob([body], { type: 'text/plain' }))
  } catch {
    // Counting visits must never break the site
  }
}
