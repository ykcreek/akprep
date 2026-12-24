import { Document, DocumentSection, DocumentSummary, Link, List, ListItem, Text } from '@/shared/components'
import { features } from '@/shared/config/features'
import { legal, site } from '@/shared/config/site'

const email = <Link href={`mailto:${site.contactEmail}`}>{site.contactEmail}</Link>
const days = legal.refundWindowDays

export default function Terms() {
  return (
    <Document
      title="Terms of Service"
      effectiveDate={legal.effectiveDate}
      intro={`These terms are the agreement between you and ${site.name} when you use our website or coaching services. Please read them before you buy anything.`}
    >
      <DocumentSummary
        points={[
          'We coach and advise; you write and submit your own applications.',
          'We cannot and do not guarantee admission to any school.',
          `Full refund if you ask within ${days} days of purchase and before your first session starts.`,
          `If you are under ${legal.adultAge}, a parent or guardian must agree to these terms and make the purchase.`,
          'We are not affiliated with any college or university.',
        ]}
      />

      <DocumentSection id="agreement" number={1} title="Agreeing to these terms">
        <Text>
          By using our website, submitting our interest form{features.accounts && ', creating an account'} or paying for services, you agree
          to these Terms of Service and our <Link to="/privacy">Privacy Policy</Link>. If you do not agree, please do
          not use our services.
        </Text>
      </DocumentSection>

      <DocumentSection id="eligibility" number={2} title="Who can use our services">
        <Text>
          You must be at least {legal.minimumAge} years old to use our services. If you are under {legal.adultAge}, your
          parent or legal guardian must read and agree to these terms on your behalf, must make any payment, and is
          responsible for your use of our services. In these terms, “you” includes that parent or guardian.
        </Text>
      </DocumentSection>

      <DocumentSection id="services" number={3} title="Our services">
        <Text>
          {site.name} provides one-on-one coaching for college transfer applications, including strategy, school
          selection, and feedback on essays and other application materials. We choose the students we work with based
          on our availability and whether we believe we can help, and we may decline to take on any student.
        </Text>
        <Text>
          {site.name} is an independent service. We are <Text as="strong" weight="semibold">not affiliated with,
          sponsored by, or endorsed by any college or university</Text>, including any school whose name or logo
          appears on our website. School names and logos are trademarks of their respective owners and are shown only
          to identify schools our past students have been admitted to.
        </Text>
      </DocumentSection>

      <DocumentSection id="no-guarantee" number={4} title="No guarantee of admission">
        <Text>
          Admission decisions are made only by colleges and universities. <Text as="strong" weight="semibold">We do
          not guarantee admission, scholarships or any other outcome.</Text> Results achieved by past students do not
          predict your results. Our role is to help you present the strongest application you can.
        </Text>
      </DocumentSection>

      <DocumentSection id="academic-integrity" number={5} title="Academic integrity">
        <Text>
          Everything you submit to a school must be your own work and must be truthful. We help with strategy,
          brainstorming and editing feedback, but we do not write essays or complete applications for you. You are
          responsible for the content, accuracy and timely submission of your applications. We may end our work with
          you if you ask us to do something dishonest, such as writing your essays or misrepresenting your record.
        </Text>
      </DocumentSection>

      <DocumentSection id="payments" number={6} title="Prices and payment">
        <Text>
          Our current prices are listed on our website: ${site.pricing.hourly} per hour of coaching, or the{' '}
          {site.name} Package of {site.pricing.packageHours} hours for ${site.pricing.packagePrice}. Prices are in US
          dollars and are charged when you buy. Payments are processed securely by Stripe.
        </Text>
        <Text>
          <Text as="strong" weight="semibold">Protect yourself from fraud:</Text> pay only through the official payment
          links on this website or sent from {site.contactEmail}. No one else is authorized to collect payment for{' '}
          {site.name}. If anyone else asks you for payment, do not pay, and tell us at {email}.
        </Text>
      </DocumentSection>

      <DocumentSection id="refunds" number={7} title="Refund policy">
        <List gap={2}>
          <ListItem>
            <Text as="strong" weight="semibold">Within {days} days:</Text> you can get a full refund if you ask within{' '}
            {days} days of your purchase and before your first paid session has started.
          </ListItem>
          <ListItem>
            <Text as="strong" weight="semibold">After that:</Text> once {days} days have passed, or once your first
            session has started, payments are non-refundable.
          </ListItem>
          <ListItem>
            <Text as="strong" weight="semibold">How to ask:</Text> email {email} from the address you used to pay,
            with your name and purchase date. Approved refunds go back to your original payment method, usually within
            5–10 business days depending on your bank.
          </ListItem>
          <ListItem>
            <Text as="strong" weight="semibold">If we cancel:</Text> if we are unable to provide services you have paid
            for, we will refund the unused portion.
          </ListItem>
        </List>
        <Text>
          This policy does not limit any refund rights you have under {legal.governingState} or federal law. If you have
          a problem with a charge, please contact us first so we can fix it.
        </Text>
      </DocumentSection>

      <DocumentSection id="your-materials" number={8} title="Your materials and our content">
        <Text>
          Your essays and application materials remain yours. You allow us to view, comment on and store them only to
          provide our services to you. We will not share them with other students or publish them without your written
          permission.
        </Text>
        <Text>
          Our website, guides and other materials we create belong to {site.name}. You may use them for your own
          applications, but you may not copy, resell or redistribute them.
        </Text>
      </DocumentSection>

      <DocumentSection id="third-party" number={9} title="Third-party services">
        <Text>
          We use third-party tools such as Stripe, Google Meet and Google Docs to deliver our services. Your use of
          those tools is also subject to their own terms. We are not responsible for outages or problems caused by
          those services.
        </Text>
      </DocumentSection>

      <DocumentSection id="liability" number={10} title="Our responsibility to you">
        <Text>
          We will provide our services with reasonable care and skill. Because admission decisions are outside our
          control, we are not responsible for any school’s decision or for losses that result from it.
        </Text>
        <Text>
          To the extent {legal.governingState} law allows, our total responsibility to you for any claim related to our
          services is limited to the amount you paid us for those services. This limit does not apply to claims for
          our gross negligence, fraud or intentional misconduct, or to any right you have under {legal.governingState}{' '}
          consumer protection law that cannot legally be limited.
        </Text>
      </DocumentSection>

      <DocumentSection id="ending" number={11} title="Ending our work together">
        <Text>
          You may stop using our services at any time. Refunds are handled under our{' '}
          <Link to="/terms#refunds">refund policy</Link>. We may stop working with you if you break these terms, for
          example by asking us to act dishonestly or by being abusive to our team; if we do this for a reason other
          than your breach, we will refund any unused prepaid hours.
        </Text>
      </DocumentSection>

      <DocumentSection id="governing-law" number={12} title="Governing law and disputes">
        <Text>
          These terms are governed by the laws of the State of {legal.governingState}. If you have a concern, please
          email {email} first; most issues can be solved quickly. If we cannot resolve a dispute informally within 30
          days, either of us may bring it in the state or federal courts located in {legal.governingState}, or in small
          claims court where you live if it qualifies.
        </Text>
      </DocumentSection>

      <DocumentSection id="changes" number={13} title="Changes to these terms">
        <Text>
          We may update these terms. We will post the new version here with a new effective date, and changes will not
          apply to services you already paid for unless you agree.
        </Text>
      </DocumentSection>

      <DocumentSection id="contact" number={14} title="Contact us">
        <Text>Questions about these terms: {email}.</Text>
      </DocumentSection>
    </Document>
  )
}
