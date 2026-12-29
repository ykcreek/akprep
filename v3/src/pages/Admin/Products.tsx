import { useState, type FormEvent } from 'react'
import { Plus, Search } from 'lucide-react'
import {
  Alert,
  Badge,
  Button,
  Card,
  Field,
  Form,
  Grid,
  Heading,
  Input,
  Overlay,
  Select,
  Stack,
  Text,
  Textarea,
} from '@/shared/components'
import { AdminApiError, CopyField, adminFetch, useAdminQuery, type AdminProduct, type ProductKind } from '@/shared/admin'
import { AdminPage } from '@/shared/layout/AdminLayout/AdminPage'

const KINDS: { value: ProductKind; label: string }[] = [
  { value: 'pdf', label: 'PDF, emailed after purchase' },
  { value: 'essay-review', label: 'Essay review (buyer gets the essay form)' },
  { value: 'none', label: 'Nothing automatic (e.g. 1:1 hours)' },
]
const kindBadge: Record<ProductKind, string> = { pdf: 'PDF', 'essay-review': 'Essay review', none: 'Service' }

const money = (p: AdminProduct['price']) =>
  p ? new Intl.NumberFormat('en-US', { style: 'currency', currency: p.currency.toUpperCase() }).format(p.amount / 100) : 'No price'

const message = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong. Please try again.')

/** One product: price, what it delivers, its checkout link, and archiving. */
function ProductCard({ product, onChange }: { product: AdminProduct; onChange: () => void }) {
  const [busy, setBusy] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const act = async (path: string) => {
    setBusy(true)
    setError(null)
    try {
      await adminFetch(path, { method: 'POST' })
      onChange()
    } catch (e) {
      setError(message(e))
    } finally {
      setBusy(false)
      setConfirming(false)
    }
  }

  return (
    <Card padding={6}>
      <Stack gap={4}>
        <Stack direction="row" justify="between" align="start" gap={4}>
          <Stack gap={1} className="min-w-0">
            <Heading level={3} size="md">
              {product.name}
            </Heading>
            {product.description && (
              <Text size="sm" tone="secondary">
                {product.description}
              </Text>
            )}
          </Stack>
          <Stack gap={1} align="end" className="shrink-0">
            <Text weight="semibold" className="tabular-nums">
              {money(product.price)}
            </Text>
            <Badge tone={product.active ? 'neutral' : 'warning'}>{product.active ? kindBadge[product.kind] : 'Archived'}</Badge>
          </Stack>
        </Stack>

        {product.kind === 'pdf' && (
          <Text size="xs" tone="muted">
            Emails{' '}
            <Text as="span" size="xs" className="font-mono">
              {product.pdf}
            </Text>
          </Text>
        )}

        {product.link ? (
          <CopyField value={product.link} openLabel="Open the checkout page" />
        ) : product.active ? (
          <Button variant="secondary" size="sm" onClick={() => act(`/admin/products/${product.id}/link`)} disabled={busy}>
            Create checkout link
          </Button>
        ) : null}

        {error && <Alert tone="danger">{error}</Alert>}

        <Stack direction="row" justify="between" align="center" gap={3} wrap>
          <Text size="xs" tone="muted">
            {product.id}
          </Text>
          {product.active &&
            (confirming ? (
              <Stack direction="row" gap={2} align="center">
                <Text size="sm" tone="secondary">
                  Stop selling? The link stops working.
                </Text>
                <Button variant="ghost" size="sm" onClick={() => setConfirming(false)} disabled={busy}>
                  Cancel
                </Button>
                <Button variant="dark" size="sm" onClick={() => act(`/admin/products/${product.id}/archive`)} disabled={busy}>
                  Archive
                </Button>
              </Stack>
            ) : (
              <Button variant="ghost" size="sm" onClick={() => setConfirming(true)}>
                Archive
              </Button>
            ))}
        </Stack>
      </Stack>
    </Card>
  )
}

/** Create a product in Stripe, with a one-off price and its checkout link. */
function NewProduct({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: () => void }) {
  const [kind, setKind] = useState<ProductKind>('pdf')
  const [pdfSource, setPdfSource] = useState<'upload' | 'existing'>('upload')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState<string | null>(null)
  const [sending, setSending] = useState(false)

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSending(true)
    setErrors({})
    setError(null)
    const form = new FormData(e.currentTarget)
    try {
      await adminFetch('/admin/products', { method: 'POST', form })
      onCreated()
      onClose()
    } catch (err) {
      if (err instanceof AdminApiError && err.field) setErrors({ [err.field]: err.message })
      else setError(message(err))
    } finally {
      setSending(false)
    }
  }

  return (
    <Overlay open={open} onClose={onClose} title="New product">
      <Form onSubmit={submit} noValidate>
        <Field id="np-name" label="Name" required error={errors.name}>
          <Input name="name" maxLength={120} required />
        </Field>
        <Field id="np-description" label="Description" hint="Shown on the Stripe checkout page." error={errors.description}>
          <Textarea name="description" maxLength={500} rows={3} />
        </Field>
        <Field id="np-price" label="Price (USD)" required hint="One-off payment, e.g. 19 or 24.99" error={errors.price}>
          <Input name="price" inputMode="decimal" placeholder="19" required />
        </Field>
        <Field id="np-kind" label="After purchase">
          <Select name="kind" value={kind} onChange={(e) => setKind(e.target.value as ProductKind)} options={KINDS} />
        </Field>
        {kind === 'pdf' && (
          <>
            <Field id="np-pdf-source" label="The PDF">
              <Select
                value={pdfSource}
                onChange={(e) => setPdfSource(e.target.value as 'upload' | 'existing')}
                options={[
                  { value: 'upload', label: 'Upload a file' },
                  { value: 'existing', label: 'Already in the PDF bucket' },
                ]}
              />
            </Field>
            {pdfSource === 'upload' ? (
              <Field id="np-pdf" label="PDF file" hint="Up to 15 MB." error={errors.pdf}>
                <Input name="pdf" type="file" accept="application/pdf" />
              </Field>
            ) : (
              <Field id="np-pdf-name" label="File name in the bucket" hint="e.g. why-nyu-essay.pdf" error={errors.pdf}>
                <Input name="pdf_name" />
              </Field>
            )}
          </>
        )}
        {error && <Alert tone="danger">{error}</Alert>}
        <Stack direction="row" gap={3} justify="end">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="dark" disabled={sending}>
            {sending ? 'Creating…' : 'Create product and link'}
          </Button>
        </Stack>
      </Form>
    </Overlay>
  )
}

/** Look up a product by its Stripe id: one made in the Stripe dashboard, or an archived one. */
function FindById({ onChange }: { onChange: () => void }) {
  const [id, setId] = useState('')
  const [found, setFound] = useState<AdminProduct | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const find = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    setFound(null)
    try {
      setFound((await adminFetch<{ product: AdminProduct }>(`/admin/products/${encodeURIComponent(id.trim())}`)).product)
    } catch (err) {
      setError(message(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Stack gap={4}>
      <Form onSubmit={find} gap={3} aria-label="Find a product by Stripe id">
        <Stack direction="row" gap={2} align="end">
          <Stack className="min-w-0 flex-1">
            <Field id="find-id" label="Add by Stripe product id" hint="From Stripe → Product catalogue → the product (starts with prod_)">
              <Input value={id} onChange={(e) => setId(e.target.value)} placeholder="prod_…" />
            </Field>
          </Stack>
          <Button type="submit" variant="secondary" disabled={busy || !id.trim()} className="mb-6">
            <Search size={16} aria-hidden="true" /> Find
          </Button>
        </Stack>
      </Form>
      {error && <Alert tone="danger">{error}</Alert>}
      {found && (
        <ProductCard
          product={found}
          onChange={() => {
            setFound(null)
            setId('')
            onChange()
          }}
        />
      )}
    </Stack>
  )
}

/** Stripe products and their shareable checkout links. */
export default function Products() {
  const { data, error, loading, reload } = useAdminQuery<{ products: AdminProduct[] }>('/admin/products')
  const [creating, setCreating] = useState(false)

  return (
    <AdminPage
      title="Products"
      description="Everything for sale in Stripe. Copy a product’s checkout link to send it to someone."
      meta={
        <Button variant="dark" onClick={() => setCreating(true)}>
          <Plus size={18} aria-hidden="true" /> New product
        </Button>
      }
    >
      {error && <Alert tone="danger">{error}</Alert>}
      {loading && !data && <Text tone="muted">Loading products…</Text>}

      {data && data.products.length === 0 && <Alert tone="info">No active products in Stripe yet. Create one, or add one by its id below.</Alert>}
      {data && data.products.length > 0 && (
        <Grid columns={2} gap={5}>
          {data.products.map((p) => (
            <ProductCard key={p.id} product={p} onChange={reload} />
          ))}
        </Grid>
      )}

      <Card padding={8}>
        <FindById onChange={reload} />
      </Card>

      <NewProduct open={creating} onClose={() => setCreating(false)} onCreated={reload} />
    </AdminPage>
  )
}
