import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/lib/boot' // must evaluate before the first render (see boot.ts)
import { RouterProvider } from 'react-router/dom'
import { LazyMotion } from 'framer-motion'
import { router } from './app/router'
import './styles/index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* `m` components everywhere; the animation features arrive in their own chunk (strict: a stray
        full `motion` component would throw in dev) */}
    <LazyMotion features={() => import('./lib/motionFeatures').then(r => r.default)} strict>
      <RouterProvider router={router} />
    </LazyMotion>
  </StrictMode>,
)
