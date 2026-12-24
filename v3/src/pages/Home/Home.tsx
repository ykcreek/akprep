import { Hero } from './sections/Hero'
import { Admissions } from './sections/Admissions'
import { Results } from './sections/Results'
import { Process } from './sections/Process'
import { Services } from './sections/Services'

export default function Home() {
  return (
    <>
      <Hero />
      <Admissions />
      <Results />
      <Process />
      <Services />
    </>
  )
}
