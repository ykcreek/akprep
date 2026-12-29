import { Outlet, useNavigate } from 'react-router-dom'
import { BarChart3, ExternalLink, Image, LayoutDashboard, LogOut, ShoppingBag } from 'lucide-react'
import { Link } from '@/shared/components'
import { clearAdminSession, useAdminSession } from '@/shared/admin'
import { site } from '@/shared/config/site'
import { cx } from '@/shared/utils/cx'

const nav = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard },
  { label: 'Analytics', to: '/admin/analytics', icon: BarChart3 },
  { label: 'Products', to: '/admin/products', icon: ShoppingBag },
  { label: 'Logos', to: '/admin/logos', icon: Image },
]

function Sidebar() {
  const session = useAdminSession()
  const navigate = useNavigate()

  const signOut = () => {
    clearAdminSession()
    navigate('/admin/login', { replace: true })
  }

  const [first] = site.name.split(' ')

  // Phones: one compact bar (brand + icon actions, then four equal tabs).
  // md and up: a fixed sidebar with the actions at the bottom.
  const actions = (compact: boolean) => (
    <>
      <Link
        to="/"
        variant="sidebar"
        className={compact ? 'w-auto p-2 text-night-accent' : 'text-night-accent'}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={compact ? 'Live site (opens in a new tab)' : undefined}
      >
        <ExternalLink size={18} aria-hidden="true" />
        {!compact && 'Live Site'}
      </Link>
      <button
        type="button"
        onClick={signOut}
        className={cx('link-sidebar text-night-danger hover:text-night-danger', compact && 'w-auto p-2')}
        aria-label={compact ? 'Sign out' : undefined}
      >
        <LogOut size={18} aria-hidden="true" />
        {!compact && 'Sign Out'}
      </button>
    </>
  )

  return (
    <aside className="flex flex-col gap-3 bg-night px-3 pt-3 pb-2 md:fixed md:inset-y-0 md:left-0 md:w-64 md:gap-8 md:py-6">
      <div className="flex items-center justify-between">
        <span className="px-3 font-label text-md font-bold tracking-wider text-white uppercase">
          {first}
          <span className="font-normal text-night-accent">Admin</span>
        </span>
        <div className="flex gap-1 md:hidden">{actions(true)}</div>
      </div>

      <nav aria-label="Admin" className="flex flex-col gap-1 md:flex-1">
        <span className="eyebrow mb-2 hidden px-3 text-night-text md:block">Management</span>
        <div className="grid grid-cols-4 gap-1 md:flex md:flex-col">
          {nav.map(({ label, to, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              variant="sidebar"
              className="flex-col gap-1 px-1 py-2 text-xs max-md:aria-[current=page]:shadow-[inset_0_-2px_0_0_var(--color-night-accent)] md:flex-row md:gap-3 md:px-3 md:py-2.5 md:text-sm"
            >
              <Icon size={18} aria-hidden="true" />
              {label}
            </Link>
          ))}
        </div>
      </nav>

      <div className="hidden flex-col gap-1 border-t border-night-raised pt-4 md:flex">
        {session && (
          <span className="truncate px-3 pb-2 text-xs text-night-text" title={session.email}>
            {session.email}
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
