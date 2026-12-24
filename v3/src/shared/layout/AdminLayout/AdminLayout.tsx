import { Outlet, useNavigate } from 'react-router-dom'
import { ExternalLink, LayoutDashboard, LogOut, Settings, Users } from 'lucide-react'
import { Link } from '@/shared/components'
import { useAuth } from '@/shared/auth/AuthContext'
import { site } from '@/shared/config/site'

const nav = [
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard },
  { label: 'Students', to: '/admin/students', icon: Users },
  { label: 'Site Editor', to: '/admin/site-editor', icon: Settings },
]

function Sidebar() {
  const { logout } = useAuth()
  const navigate = useNavigate()

  const signOut = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const [first] = site.name.split(' ')

  return (
    <aside className="flex flex-col gap-6 bg-night px-3 py-5 md:fixed md:inset-y-0 md:left-0 md:w-64 md:gap-8 md:py-6">
      <span className="px-3 font-label text-md font-bold tracking-wider text-white uppercase">
        {first}
        <span className="font-normal text-night-accent">Admin</span>
      </span>

      <nav aria-label="Admin" className="flex flex-col gap-1 md:flex-1">
        <span className="eyebrow mb-2 hidden px-3 text-night-text md:block">Management</span>
        <div className="flex gap-1 overflow-x-auto md:flex-col">
          {nav.map(({ label, to, icon: Icon }) => (
            <Link key={to} to={to} variant="sidebar" className="w-auto shrink-0 md:w-full">
              <Icon size={18} aria-hidden="true" />
              {label}
            </Link>
          ))}
        </div>
      </nav>

      <div className="flex gap-1 border-t border-night-raised pt-4 md:flex-col">
        <Link to="/" variant="sidebar" className="text-night-accent" target="_blank" rel="noopener noreferrer">
          <ExternalLink size={18} aria-hidden="true" />
          Live Site
        </Link>
        <button type="button" onClick={signOut} className="link-sidebar text-night-danger hover:text-night-danger">
          <LogOut size={18} aria-hidden="true" />
          Sign Out
        </button>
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
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
