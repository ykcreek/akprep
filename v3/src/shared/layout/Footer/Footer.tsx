import { Container, Link, Stack, Text } from '@/shared/components'
import { footerNav, site } from '@/shared/config/site'

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line-subtle bg-white py-8">
      <Container>
        <Stack direction="row" collapseOnMobile justify="between" align="center" gap={5}>
          <Text size="sm" tone="muted">
            © {new Date().getFullYear()} {site.name}. All rights reserved.
          </Text>
          <nav aria-label="Legal" className="flex gap-5 text-sm">
            {footerNav.map((item) => (
              <Link key={item.to} to={item.to} variant="subtle">
                {item.label}
              </Link>
            ))}
          </nav>
        </Stack>
      </Container>
    </footer>
  )
}
