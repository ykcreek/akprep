import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Header } from '../Header/Header'
import { Footer } from '../Footer/Footer'
import { trackVisit } from '@/shared/utils/trackVisit'
import { useSiteEffects } from '@/shared/utils/useSiteEffects'

/** Scroll to the top on page change, or to #section when the link has a hash. */
function useScrollOnNavigate() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView()
    } else {
      window.scrollTo(0, 0)
    }
  }, [pathname, hash])
}

/** Frame for every public page: header, page content, footer. */
export function SiteLayout() {
  useScrollOnNavigate()
  // Once, on arrival: counts where the visit came from (see trackVisit)
  useEffect(trackVisit, [])
  useSiteEffects()

  return (
    <>
      {/* Lets keyboard and screen-reader users jump past the navigation */}
      <a
        href="#main"
        className="sr-only z-[60] rounded-md bg-white px-4 py-2 text-ink shadow-md focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="flex flex-1 flex-col outline-none">
        <Outlet />
      </main>
      <Footer />
    </>
  )
}
