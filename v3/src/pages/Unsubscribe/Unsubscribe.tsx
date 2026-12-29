import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { Alert, Button, Card, Link, Section, SectionHeader, Stack, Text } from '@/shared/components'
import { site } from '@/shared/config/site'
import { postJson } from '@/shared/utils/postJson'

/**
 * The page behind the unsubscribe link in our emails: /unsubscribe/<code>, made by the server.
 * Unsubscribing needs a click, so link-scanning email filters can't do it by accident.
 */
export default function Unsubscribe() {
  const { code = '' } = useParams()
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle')
  const [error, setError] = useState('')

  const contact = <Link href={`mailto:${site.contactEmail}`}>{site.contactEmail}</Link>

  const confirm = async () => {
    setState('sending')
    setError('')
    const result = await postJson('/signup/unsubscribe', { k: code })
    if (result.ok) setState('done')
    else {
      setState('idle')
      setError(result.message)
    }
  }

  return (
    <Section spacing="lg" container="sm">
      <Stack gap={8}>
        <SectionHeader title="Unsubscribe" level={1} lines={false} />
        <Card padding={8}>
          {!code ? (
            <Alert tone="warning">
              This page needs the unsubscribe link from one of our emails. Or reply to any of our emails, or write to{' '}
              {contact}, and we’ll remove you.
            </Alert>
          ) : state === 'done' ? (
            <Alert tone="success">You’re unsubscribed. You won’t get any more emails from our list.</Alert>
          ) : (
            <Stack gap={5}>
              <Text>Stop getting Vita Prep emails at this address?</Text>
              {error && <Alert tone="danger">{error}</Alert>}
              <Button size="lg" fullWidth onClick={confirm} disabled={state === 'sending'} aria-busy={state === 'sending'}>
                {state === 'sending' ? 'Unsubscribing…' : 'Unsubscribe'}
              </Button>
            </Stack>
          )}
        </Card>
      </Stack>
    </Section>
  )
}
