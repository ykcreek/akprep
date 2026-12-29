import { Outlet, useNavigate } from 'react-router-dom'
import { BarChart3, ExternalLink, Image as ImageIcon, LayoutDashboard, LogOut, ShoppingBag } from 'lucide-react'
import { Image, Link, Text } from '@/shared/components'
import { images } from '@/shared/assets/images'
import { clearAdminSession, useAdminSession } from '@/shared/admin'
import { site } from '@/shared/config/site'
import { cx } from '@/shared/utils/cx'

const nav = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard },
  { label: 'Analytics', to: '/admin/analytics', icon: BarChart3 },
  { label: 'Products', to: '/admin/products', icon: ShoppingBag },
  { label: 'Logos', to: '/admin/logos', icon: ImageIcon },
]

function Sidebar() {
  const session = useAdminSession()
  const navigate = useNavigate()

  const signOut = () => {
    clearAdminSession()
    navigate('/admin/login', { replace: true })
  }

  // Phones: one compact bar (brand + icon actions, then four equal tabs).
  // md and up: a fixed sidebar with the actions at the bottom.
  const actions = (compact: boolean) => (
    <>
      <Link
        to="/"
        variant="sidebar"
        className={cx(compact && 'w-auto p-2')}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={compact ? 'Live site (opens in a new tab)' : undefined}
      >
        <ExternalLink size={18} aria-hidden="true" />
        {!compact && 'View site'}
      </Link>
      <button
        type="button"
        onClick={signOut}
        className={cx('link-sidebar hover:bg-danger-subtle hover:text-danger', compact && 'w-auto p-2')}
        aria-label={compact ? 'Sign out' : undefined}
      >
        <LogOut size={18} aria-hidden="true" />
        {!compact && 'Sign out'}
      </button>
    </>
  )

  return (
    <aside className="sticky top-0 z-40 flex flex-col gap-3 border-b border-line bg-white/90 px-3 pt-3 pb-2 backdrop-blur-md md:fixed md:inset-y-0 md:left-0 md:w-64 md:gap-8 md:border-r md:border-b-0 md:bg-white md:px-4 md:py-6">
      <div className="flex items-center justify-between">
        <Link to="/admin" variant="plain" className="flex items-center gap-3 px-2">
          <Image src={images.brand.logo} alt="" className="h-[32px] w-auto" />
          <span className="flex flex-col leading-tight">
            <Text as="span" weight="bold" className="text-ink">
              {site.name}
            </Text>
            <span className="font-label text-2xs font-semibold tracking-wider text-primary uppercase">Admin</span>
          </span>
        </Link>
        <div className="flex gap-1 md:hidden">{actions(true)}</div>
      </div>

      <nav aria-label="Admin" className="flex flex-col gap-1 md:flex-1">
        <span className="eyebrow mb-2 hidden px-3 text-ink-muted md:block">Manage</span>
        <div className="grid grid-cols-4 gap-1 md:flex md:flex-col">
          {nav.map(({ label, to, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              variant="sidebar"
              className="flex-col gap-1 px-1 py-2 text-xs md:flex-row md:gap-3 md:px-3 md:py-2.5 md:text-sm"
            >
              <Icon size={18} aria-hidden="true" />
              {label}
            </Link>
          ))}
        </div>
      </nav>

      <div className="hidden flex-col gap-1 border-t border-line pt-4 md:flex">
        {session && (
          <span className="flex items-center gap-3 px-3 pb-3">
            <span
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-subtle font-label text-sm font-semibold text-primary uppercase"
              aria-hidden="true"
            >
              {session.email[0]}
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="font-label text-2xs text-ink-muted">Signed in as</span>
              <span className="truncate font-label text-xs text-ink" title={session.email}>
                {session.email}
              </span>
            </span>
          </span>
        )}
        {actions(false)}
      </div>
    </aside>
  )
}

/** Frame for admin pages: dark sidebar (top bar on mobile) + content. No public header/footer. */
export function AdminLayout() {
  return (
    <div className="min-h-screen bg-surface md:pl-64">
      <a
        href="#admin-main"
        className="sr-only z-[60] rounded-md bg-white px-4 py-2 text-ink shadow-md focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Sidebar />
      <main id="admin-main" tabIndex={-1} className="px-4 py-8 outline-none sm:px-8 md:py-10">
        <div className="mx-auto max-w-[72rem]">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
