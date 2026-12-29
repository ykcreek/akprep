import { Document, DocumentSection, DocumentSummary, Link, List, ListItem, Text } from '@/shared/components'
import { features } from '@/shared/config/features'
import { legal, site } from '@/shared/config/site'

const email = <Link href={`mailto:${site.contactEmail}`}>{site.contactEmail}</Link>

export default function Privacy() {
  return (
    <Document
      title="Privacy Policy"
      effectiveDate={legal.effectiveDate}
      intro={`This policy explains what information ${site.name} collects, how we use it, who we share it with, and the choices you have.`}
    >
      <DocumentSummary
        points={[
          'We collect the information you give us — contact details and academic background — so we can advise you on transfer applications.',
          'We never sell your information and we do not use advertising or tracking cookies.',
          'We count visits to our site without cookies and without recording who you are, only to see how people find us.',
          'If you join our email list, we email you only what you signed up for, and you can unsubscribe at any time.',
          'We share it only with the services we need to run (Google/Firebase for hosting and email, Stripe for payments, Cal.com for booking calls).',
          `Students under ${legal.adultAge} need a parent or guardian’s permission. We do not knowingly collect information from children under ${legal.minimumAge}.`,
          <>You can ask us to see, correct or delete your information at any time: {email}.</>,
        ]}
      />

      <DocumentSection id="who-we-are" number={1} title="Who we are">
        <Text>
          {site.name} (“{site.name},” “we,” “us”) is an independent college transfer admissions coaching service based
          in {legal.governingState}, USA. This policy applies to our website, our interest form{features.accounts && ' and student portal'}, and
          the coaching services we provide. Contact us at {email}.
        </Text>
      </DocumentSection>

      <DocumentSection id="information-we-collect" number={2} title="Information we collect">
        <Text>
          <Text as="strong" weight="semibold">Information you give us.</Text> When you fill out our interest form, {features.accounts && 'create an account, '}book
          sessions or email us, you may provide:
        </Text>
        <List gap={2}>
          <ListItem>Contact details: name, email address and phone number.</ListItem>
          <ListItem>
            Academic background: current school, GPA, SAT/ACT scores, schools you are applying to, and
            extracurricular activities.
          </ListItem>
          <ListItem>
            Application materials you choose to share with us, such as essay drafts, résumés and notes.
          </ListItem>
          {features.accounts && (
            <ListItem>Account login details. Passwords are handled by Google Firebase Authentication; we never see them.</ListItem>
          )}
          <ListItem>
            Email list sign-ups: when you ask for our free checklist or join our email list, your email address, which
            list you joined, where on the site you signed up, and when.
          </ListItem>
          <ListItem>
            Booking details: when you book a call, the name, email and any notes you enter in our booking calendar
            (run by Cal.com).
          </ListItem>
          <ListItem>Messages and anything else you choose to tell us.</ListItem>
        </List>
        <Text>
          <Text as="strong" weight="semibold">Payment information.</Text> Payments are processed by Stripe. Your card details go directly to
          Stripe — we never receive or store full card numbers. Stripe shares limited details with us, such as your
          name, email, amount paid and the last four digits of your card.
        </Text>
        <Text>
          <Text as="strong" weight="semibold">Information collected automatically.</Text> Like most websites, our hosting providers
          automatically log basic technical information when you visit, such as your IP address, browser type and the
          pages you request, for security and to keep the site running.{' '}
          {features.accounts &&
            'If you sign in, we store a login token in your browser’s local storage to keep you signed in. '}
          We do not use advertising cookies, third-party analytics trackers or social media pixels.
        </Text>
        <Text>
          <Text as="strong" weight="semibold">Visit counts.</Text> To learn how people find us, our website counts
          each visit once, without cookies. It sends us only the page you arrived on, the name of the website that
          linked you to us (for example, “linkedin.com”, never the full address), and any campaign tags in the link
          you clicked. We add these to that day’s totals and save nothing else with them: not your IP address, no
          device identifier, and nothing that could tell us who you are or follow you from one visit to the next. If your
          browser sends a “Do Not Track” or “Global Privacy Control” signal, we do not count your visit at all.
        </Text>
      </DocumentSection>

      <DocumentSection id="how-we-use" number={3} title="How we use your information">
        <List gap={2}>
          <ListItem>To evaluate whether we are a good fit and to provide our coaching services.</ListItem>
          <ListItem>
            To send the free checklist and the emails you signed up for. Every email has an unsubscribe link.
          </ListItem>
          <ListItem>To understand, from visit totals, how people find our website and which pages help them.</ListItem>
          <ListItem>To communicate with you about your applications{features.accounts ? ', sessions and account' : ' and sessions'}.</ListItem>
          <ListItem>To process payments and refunds and keep business and tax records.</ListItem>
          <ListItem>To keep our website and services secure and prevent fraud.</ListItem>
          <ListItem>To comply with the law.</ListItem>
        </List>
        <Text>
          We will not publish your name, results or materials (for example as a testimonial or on our results page)
          without your written permission.
        </Text>
      </DocumentSection>

      <DocumentSection id="sharing" number={4} title="How we share your information">
        <Text>
          <Text as="strong" weight="semibold">We do not sell your personal information</Text>, and we do not share it for targeted advertising.
          We share it only:
        </Text>
        <List gap={2}>
          <ListItem>
            With service providers that run our business on our behalf: Google (Firebase and Google Cloud for hosting
            and data storage; Gmail and Google Workspace for email, Meet, Docs and Sheets), Stripe (payments) and
            Cal.com (booking calls). They may use
            your information only to provide their services to us.
          </ListItem>
          <ListItem>With colleges or other third parties only when you ask us to.</ListItem>
          <ListItem>If required by law, or to protect the rights, safety or property of you, us or others.</ListItem>
          <ListItem>
            If {site.name} is reorganized or sold, with the new owner, who must continue to protect your information
            under this policy.
          </ListItem>
        </List>
      </DocumentSection>

      <DocumentSection id="minors" number={5} title="Students under 18 and children">
        <Text>
          Our services are intended for students aged {legal.minimumAge} and older. If you are under {legal.adultAge}, a
          parent or legal guardian must agree to our <Link to="/terms">Terms of Service</Link> and this policy before
          you use our services, and parents or guardians may contact us to review, correct or delete their child’s
          information.
        </Text>
        <Text>
          We do not knowingly collect personal information from children under {legal.minimumAge}. If we learn that we
          have, we will delete it. If you believe a child under {legal.minimumAge} has given us information, contact us
          at {email}.
        </Text>
      </DocumentSection>

      <DocumentSection id="retention" number={6} title="How long we keep your information">
        <Text>
          We keep your information while we are working with you and for a limited time afterward to keep business,
          tax and legal records. When we no longer need it, we delete it. You can ask us to delete your information
          sooner — see “Your choices and rights” below.
        </Text>
        <Text>
          We keep email list sign-ups until you unsubscribe or ask us to delete them. When you unsubscribe, we keep
          only a scrambled (one-way hashed) form of your email address, so that we never email you again by mistake.
          Visit counts are anonymous totals and are kept as long as they are useful.
        </Text>
      </DocumentSection>

      <DocumentSection id="security" number={7} title="Security">
        <Text>
          We use reasonable administrative and technical measures to protect your information, and we store it with
          established providers (Google and Stripe). No method of storing or sending information online is completely
          secure, so we cannot guarantee absolute security. If we learn of a breach affecting your personal
          information, we will notify you as required by law.
        </Text>
      </DocumentSection>

      <DocumentSection id="your-rights" number={8} title="Your choices and rights">
        <Text>Whatever state you live in, you can ask us to:</Text>
        <List gap={2}>
          <ListItem>See the personal information we hold about you and get a copy of it.</ListItem>
          <ListItem>Correct information that is inaccurate.</ListItem>
          <ListItem>Delete your information (we may keep what we must by law, such as payment records).</ListItem>
          <ListItem>Stop sending you non-essential emails — use the unsubscribe link or reply to tell us.</ListItem>
        </List>
        <Text>
          Email {email} with your request. We will verify your identity, then respond within 45 days. We will not treat
          you differently for exercising these rights. Residents of some states, such as California and New Jersey, may
          have additional rights under state law; we will honor them where they apply.
        </Text>
        <Text>
          <Text as="strong" weight="semibold">Do Not Track.</Text> We do not track you across websites. If your browser
          sends a “Do Not Track” or “Global Privacy Control” signal, we also leave your visit out of our visit
          counts.
        </Text>
      </DocumentSection>

      <DocumentSection id="third-party-links" number={9} title="Links to other websites">
        <Text>
          Our site links to or shows other services, such as Stripe checkout, our Cal.com booking calendar and Google
          Meet. Their own privacy policies apply
          when you use them.
        </Text>
      </DocumentSection>

      <DocumentSection id="changes" number={10} title="Changes to this policy">
        <Text>
          If we change this policy, we will post the new version here and update the effective date at the top. If
          the changes are significant, we will also tell current clients by email before they take effect.
        </Text>
      </DocumentSection>

      <DocumentSection id="contact" number={11} title="Contact us">
        <Text>Questions or requests about your privacy: {email}.</Text>
      </DocumentSection>
    </Document>
  )
}
