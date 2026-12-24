import { Hammer, Image as ImageIcon, LayoutTemplate, Save, Type } from 'lucide-react'
import { Badge, Button, Card, CardTitle, List, ListItem, Placeholder, Split, Stack, Text } from '@/shared/components'
import { AdminPage } from '@/shared/layout/AdminLayout/AdminPage'

const modules = [
  { label: 'Hero Typography', icon: Type },
  { label: 'Brand Imagery', icon: ImageIcon },
  { label: 'Service Packages', icon: LayoutTemplate },
]

export default function SiteEditor() {
  return (
    <AdminPage
      title="Site Content Editor"
      description="Modify public-facing content and branding."
      meta={<Badge tone="warning">Under construction</Badge>}
    >
      <Split ratio="wide" align="start" gap={10}>
        <Placeholder
          icon={<Hammer size={40} />}
          title="Editor under construction"
          description="A live-preview editor for the landing page is on the way. Until then, content is edited in the code."
        />
        <Card padding={6}>
          <Stack gap={5}>
            <CardTitle>Available Modules</CardTitle>
            <List marker="none" gap={2}>
              {modules.map(({ label, icon: Icon }) => (
                <ListItem key={label}>
                  <Text as="span" size="sm" tone="muted" className="flex items-center gap-3 rounded-sm border border-line-subtle px-3 py-2.5">
                    <Icon size={18} aria-hidden="true" /> {label}
                  </Text>
                </ListItem>
              ))}
            </List>
            <Button variant="dark" fullWidth disabled>
              <Save size={18} aria-hidden="true" /> Save Changes
            </Button>
          </Stack>
        </Card>
      </Split>
    </AdminPage>
  )
}
