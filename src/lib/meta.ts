import { useEffect } from 'react'

const SITE = 'Foxbowl'

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.content = content
}

/** Page title + meta description (+ Open Graph twins) for the current route. */
export function usePageMeta(title: string, description: string) {
  useEffect(() => {
    const full = title.includes(SITE) ? title : `${title} | ${SITE}`
    document.title = full
    setMeta('name', 'description', description)
    setMeta('property', 'og:title', full)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:url', location.origin + location.pathname)
  }, [title, description])
}
