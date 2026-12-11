import { BestSellers } from './BestSellers'
import { WhyFoxbowl } from './WhyFoxbowl'
import { MakhanaVsChips } from './MakhanaVsChips'
import { AboutUs } from './AboutUs'
import { Testimonials } from './Testimonials'
import { Faq } from './Faq'
import { Contact } from './Contact'

/** Everything after the story. A separate chunk: it is ten screens below the fold. */
export default function HomeSections() {
  return (
    <>
      <BestSellers />
      <WhyFoxbowl />
      <MakhanaVsChips />
      <AboutUs />
      <Testimonials />
      <Faq />
      <Contact />
    </>
  )
}
