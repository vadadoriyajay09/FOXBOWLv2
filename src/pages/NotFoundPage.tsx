import { Link } from 'react-router'
import { usePageMeta } from '@/lib/meta'

export function NotFoundPage() {
  usePageMeta('Page not found', 'This page does not exist. Head back to Foxbowl for roasted makhana from the ponds of Bihar.')
  return (
    <section className="container-site grid min-h-[70vh] place-items-center pt-24 text-center">
      <div>
        <p className="eyebrow text-fox-600">404</p>
        <h1 className="mt-4 text-5xl md:text-6xl">This seed drifted away.</h1>
        <Link to="/" className="btn btn-primary mt-8">Back to the pond</Link>
      </div>
    </section>
  )
}
