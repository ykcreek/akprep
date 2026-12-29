import { useState, type FormEvent } from 'react'
import { ArrowDown, ArrowUp, Trash2, Upload } from 'lucide-react'
import { Alert, Button, Card, Field, Form, Grid, Heading, Image, Input, Stack, Text } from '@/shared/components'
import { AdminApiError, adminFetch, useAdminQuery, type AdminLogo } from '@/shared/admin'
import { builtInLogos } from '@/shared/config/logos'
import { AdminPage } from '@/shared/layout/AdminLayout/AdminPage'

const message = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong. Please try again.')

async function uploadLogo(name: string, file: Blob, fileName: string) {
  const form = new FormData()
  form.set('name', name)
  form.set('file', file, fileName)
  return adminFetch<{ logo: AdminLogo }>('/admin/logos', { method: 'POST', form })
}

/** Add a school's logo: its name and an image. */
function AddLogo({ onAdded }: { onAdded: () => void }) {
  const [name, setName] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const [formKey, setFormKey] = useState(0) // resets the file input after an upload

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const found: Record<string, string> = {}
    if (!name.trim()) found.name = 'Enter the school’s name.'
    if (!file) found.file = 'Choose an image.'
    else if (file.size > 2_000_000) found.file = 'That image is too large. Use one under 2 MB.'
    setErrors(found)
    setError(null)
    if (Object.keys(found).length || !file) return
    setSending(true)
    try {
      await uploadLogo(name.trim(), file, file.name)
      setName('')
      setFile(null)
      setFormKey((k) => k + 1)
      onAdded()
    } catch (err) {
      if (err instanceof AdminApiError && err.field) setErrors({ [err.field]: err.message })
      else setError(message(err))
    } finally {
      setSending(false)
    }
  }

  return (
    <Card padding={8}>
      <Form key={formKey} onSubmit={submit} noValidate aria-label="Add a logo">
        <Heading level={2} size="lg">
          Add a school
        </Heading>
        <Grid columns={2} gap={4}>
          <Field id="logo-name" label="School name" required error={errors.name} hint="Used as the image’s description">
            <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} />
          </Field>
          <Field id="logo-file" label="Logo image" required error={errors.file} hint="PNG, JPG, WebP or AVIF, under 2 MB. A transparent background looks best.">
            <Input type="file" accept="image/png,image/jpeg,image/webp,image/avif" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          </Field>
        </Grid>
        {error && <Alert tone="danger">{error}</Alert>}
        <Stack direction="row" justify="end">
          <Button type="submit" variant="dark" disabled={sending}>
            <Upload size={16} aria-hidden="true" /> {sending ? 'Uploading…' : 'Add logo'}
          </Button>
        </Stack>
      </Form>
    </Card>
  )
}

/** Copies the logos built into the site into the portal, so they can be reordered and removed too. */
function ImportBuiltIn({ onDone }: { onDone: () => void }) {
  const [progress, setProgress] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const run = async () => {
    setError(null)
    try {
      for (const [i, logo] of builtInLogos.entries()) {
        setProgress(`Copying ${i + 1} of ${builtInLogos.length}: ${logo.name}`)
        const res = await fetch(logo.src)
        if (!res.ok) throw new Error(`Couldn’t read ${logo.name}’s image.`)
        await uploadLogo(logo.name, await res.blob(), logo.src.split('/').pop() ?? 'logo')
      }
      onDone()
    } catch (e) {
      setError(`${message(e)} Some logos may have been copied; reload to see them.`)
    } finally {
      setProgress(null)
    }
  }

  return (
    <Alert tone="info">
      <Stack gap={3}>
        <Text size="sm">
          The home page is showing the {builtInLogos.length} logos built into the site. Copy them here to reorder or remove
          them; once the portal has logos, the home page shows the portal’s list instead.
        </Text>
        <Stack direction="row" gap={3} align="center" wrap>
          <Button variant="dark" size="sm" onClick={run} disabled={progress !== null}>
            Copy the current logos into the portal
          </Button>
          {progress && <Text size="sm">{progress}…</Text>}
        </Stack>
        {error && <Text size="sm" tone="danger">{error}</Text>}
      </Stack>
    </Alert>
  )
}

/** School logos on the home page: add, remove and reorder. Changes show on the site within a minute. */
export default function Logos() {
  const { data, error, loading, reload } = useAdminQuery<{ logos: AdminLogo[] }>('/admin/logos')
  const [busy, setBusy] = useState<string | null>(null)
  const [confirm, setConfirm] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const logos = data?.logos ?? []

  const remove = async (logo: AdminLogo) => {
    setBusy(logo.id)
    setActionError(null)
    try {
      await adminFetch(`/admin/logos/${logo.id}`, { method: 'DELETE' })
      setConfirm(null)
      reload()
    } catch (e) {
      setActionError(message(e))
    } finally {
      setBusy(null)
    }
  }

  const move = async (index: number, by: -1 | 1) => {
    const ids = logos.map((l) => l.id)
    ;[ids[index], ids[index + by]] = [ids[index + by], ids[index]]
    setBusy(ids[index])
    setActionError(null)
    try {
      await adminFetch('/admin/logos/order', { method: 'POST', json: { ids } })
      reload()
    } catch (e) {
      setActionError(message(e))
    } finally {
      setBusy(null)
    }
  }

  return (
    <AdminPage
      title="School Logos"
      description="The “Our Community of Acceptances” logos on the home page. Changes show on the site within a minute."
    >
      {error && <Alert tone="danger">{error}</Alert>}
      {actionError && <Alert tone="danger">{actionError}</Alert>}
      {data && logos.length === 0 && <ImportBuiltIn onDone={reload} />}
      {loading && !data && <Text tone="muted">Loading logos…</Text>}

      {logos.length > 0 && (
        <Grid columns={4} gap={4}>
          {logos.map((logo, i) => (
            <Card key={logo.id} padding={5}>
              <Stack gap={4} className="h-full">
                <Stack align="center" justify="center" className="h-24">
                  <Image src={logo.url} alt={`${logo.name} logo`} fit="contain" className="max-h-20 w-auto max-w-full" />
                </Stack>
                <Text size="sm" weight="semibold" align="center">
                  {logo.name}
                </Text>
                {confirm === logo.id ? (
                  <Stack gap={2} className="mt-auto">
                    <Text size="xs" tone="secondary" align="center">
                      Remove from the home page?
                    </Text>
                    <Stack direction="row" gap={2} justify="center">
                      <Button size="sm" variant="ghost" onClick={() => setConfirm(null)}>
                        Cancel
                      </Button>
                      <Button size="sm" variant="dark" onClick={() => remove(logo)} disabled={busy !== null}>
                        Remove
                      </Button>
                    </Stack>
                  </Stack>
                ) : (
                  <Stack direction="row" gap={1} justify="center" className="mt-auto">
                    <Button size="sm" variant="ghost" onClick={() => move(i, -1)} disabled={i === 0 || busy !== null} aria-label={`Move ${logo.name} earlier`}>
                      <ArrowUp size={16} aria-hidden="true" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => move(i, 1)}
                      disabled={i === logos.length - 1 || busy !== null}
                      aria-label={`Move ${logo.name} later`}
                    >
                      <ArrowDown size={16} aria-hidden="true" />
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setConfirm(logo.id)} aria-label={`Remove ${logo.name}`}>
                      <Trash2 size={16} aria-hidden="true" />
                    </Button>
                  </Stack>
                )}
              </Stack>
            </Card>
          ))}
        </Grid>
      )}

      <AddLogo onAdded={reload} />
    </AdminPage>
  )
}
