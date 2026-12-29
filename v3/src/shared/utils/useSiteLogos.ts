import { useEffect, useState } from 'react'
import { env } from '@/shared/config/env'
import { builtInLogos, type SchoolLogo } from '@/shared/config/logos'

/**
 * The home page's school logos: the admin portal's list (GET /site/logos), or the logos built
 * into the site while that list is empty or the server can't be reached.
 */
export function useSiteLogos(): SchoolLogo[] {
  const [logos, setLogos] = useState<SchoolLogo[]>(builtInLogos)

  useEffect(() => {
    const controller = new AbortController()
    fetch(`${env.apiUrl}/site/logos`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { logos?: { name: string; url: string }[] } | null) => {
        const found = data?.logos?.filter((l) => typeof l.name === 'string' && typeof l.url === 'string')
        if (found && found.length > 0) setLogos(found.map((l) => ({ name: l.name, src: l.url })))
      })
      .catch(() => {}) // keep the built-in logos
    return () => controller.abort()
  }, [])

  return logos
}
