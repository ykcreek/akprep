import { Document, DocumentSection, Link, List, ListItem, Text } from '@/shared/components'
import { legal, site } from '@/shared/config/site'

const email = <Link href={`mailto:${site.contactEmail}`}>{site.contactEmail}</Link>

export default function Accessibility() {
  return (
    <Document
      title="Accessibility"
      effectiveDate={legal.effectiveDate}
      intro={`${site.name} wants everyone, including people with disabilities, to be able to use our website and services.`}
    >
      <DocumentSection id="our-goal" number={1} title="Our goal">
        <Text>
          We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.1, Level AA. Steps we take include:
        </Text>
        <List gap={2}>
          <ListItem>Text and buttons that meet WCAG color-contrast requirements.</ListItem>
          <ListItem>Descriptive text for images, and labels on every form field.</ListItem>
          <ListItem>Full keyboard navigation, visible focus outlines, and a “Skip to content” link.</ListItem>
          <ListItem>Pages that work when zoomed and on small screens, and reduced animation when your device asks for it.</ListItem>
        </List>
      </DocumentSection>

      <DocumentSection id="feedback" number={2} title="Tell us about a problem">
        <Text>
          If something on our site is hard to use, or you need information in a different format, email {email}. Tell
          us the page and the problem, and we will reply within 5 business days and work with you to provide what you
          need.
        </Text>
      </DocumentSection>
    </Document>
  )
}
