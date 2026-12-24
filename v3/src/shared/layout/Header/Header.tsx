import { useState } from 'react'
import { Container, Image, Link, Text } from '@/shared/components'
import { images } from '@/shared/assets/images'
import { mainNav, site } from '@/shared/config/site'

function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      {open ? <path d="M18 6 6 18M6 6l12 12" /> : <path d="M4 6h16M4 12h16M4 18h16" />}
    </svg>
  )
}

export function Header() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <header className="sticky top-0 z-50 border-b border-black/8 bg-white/75 backdrop-blur-md backdrop-saturate-180">
      <Container className="flex items-center justify-between py-3">
        <Link to="/" variant="plain" className="flex items-center gap-3" onClick={close}>
          <Image src={images.brand.logo} alt="" className="h-[38px] w-auto" priority />
          <Text as="span" weight="bold" className="text-ink">
            {site.name}
          </Text>
        </Link>

        {/* Desktop */}
        <nav aria-label="Main" className="hidden items-center gap-5 md:flex">
          {mainNav.map((item) => (
            <Link key={item.to} to={item.to} variant="nav">
              {item.label}
            </Link>
          ))}
          <Link to="/login" variant="primary">
            Login
          </Link>
        </nav>

        {/* Mobile toggle */}
        <button
          type="button"
          className="text-ink md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((o) => !o)}
        >
          <MenuIcon open={open} />
        </button>
      </Container>

      {/* Mobile menu */}
      {open && (
        <nav
          id="mobile-menu"
          aria-label="Main"
          className="absolute top-full left-0 flex w-full flex-col gap-4 bg-white p-5 shadow-md md:hidden"
        >
          {mainNav.map((item) => (
            <Link key={item.to} to={item.to} variant="nav" onClick={close}>
              {item.label}
            </Link>
          ))}
          <Link to="/login" variant="primary" size="lg" fullWidth onClick={close} className="rounded-md">
            Login
          </Link>
        </nav>
      )}
    </header>
  )
}
