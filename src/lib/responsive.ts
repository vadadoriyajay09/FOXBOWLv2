/**
 * Packet images exist in two widths (scripts/process-images.mjs): full and "-sm" (640px).
 * `packetImg(url)` turns a full-size import into src/srcSet/sizes so cards download the small file
 * and only large, high-DPI views pick the full one. Non-packet URLs pass through unchanged.
 */
const files = import.meta.glob<string>('/src/assets/packets/*.webp', { eager: true, import: 'default' })

const smallFor = new Map<string, string>()
for (const [path, url] of Object.entries(files)) {
  if (path.endsWith('-sm.webp')) continue
  const sm = files[path.replace(/\.webp$/, '-sm.webp')]
  if (sm && sm !== url) smallFor.set(url, sm)
}

export function packetImg(url: string, sizes = '(max-width: 767px) 80vw, 420px') {
  const sm = smallFor.get(url)
  if (!sm) return { src: url }
  return { src: sm, srcSet: `${sm} 640w, ${url} 1538w`, sizes }
}

/** Always the small file (thumbnails, cart). */
export const packetThumb = (url: string) => smallFor.get(url) ?? url
