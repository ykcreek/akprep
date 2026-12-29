import { Container, EmailCapture, Link, Stack, Text } from '@/shared/components'
import { products } from '@/shared/config/products'
import { footerNav, site } from '@/shared/config/site'

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line-subtle bg-white py-8">
      <Container>
        <Stack gap={5}>
          <Stack gap={2} className="mx-auto w-full max-w-[26rem]">
            <Text weight="semibold" align="center">
              Get the free transfer timeline checklist
            </Text>
            <EmailCapture source="footer" cta={products.checklist.cta} />
          </Stack>
          <Stack direction="row" collapseOnMobile justify="between" align="center" gap={5}>
            <Text size="sm" tone="muted" className="text-center md:text-left">
              © {new Date().getFullYear()} {site.name}. All rights reserved. Questions?{' '}
              <Link href={`mailto:${site.contactEmail}`}>{site.contactEmail}</Link>
            </Text>
            <nav aria-label="Legal" className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm">
              {footerNav.map((item) => (
                <Link key={item.to} to={item.to} variant="subtle">
                  {item.label}
                </Link>
              ))}
            </nav>
          </Stack>
          <Text size="xs" tone="muted" align="center" className="md:text-left">
            {site.name} is an independent admissions coaching service and is not affiliated with any college or
            university. We do not guarantee admission.
          </Text>
        </Stack>
      </Container>
    </footer>
  )
}
