import { Hero } from './sections/Hero'
import { Admissions } from './sections/Admissions'
import { Results } from './sections/Results'
import { Process } from './sections/Process'
import { StartHere } from './sections/StartHere'
import { Resources } from './sections/Resources'
import { Services } from './sections/Services'

import { Testimonials } from '@/shared/components'

export default function Home() {
  return (
    <>
      <Hero />
      <Admissions />
      <Results />
      <Process />
      <StartHere />
      <Resources />
      <Services />
      <Testimonials items={[]} />
    </>
  )
}
