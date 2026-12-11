import type { CSSProperties } from 'react'

/**
 * A realistic cutout photo moved by a scene. The src is set only once the scene is near (`load`),
 * and the picture stays invisible until it has fully decoded, so it never paints half-loaded
 * while a timeline is moving it. Width/height are the real pixel size (no layout shift).
 */
export function Cutout({ src, load = true, width, height, alt = '', className = '', style, ...rest }: { src: string; load?: boolean; width: number; height: number; alt?: string; className?: string; style?: CSSProperties } & Record<`data-${string}`, string | boolean | undefined>) {
  return (
    <img
      {...rest}
      src={load ? src : undefined}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      width={width}
      height={height}
      decoding="async"
      data-ready="false"
      onLoad={e => {
        const img = e.currentTarget
        img
          .decode()
          .catch(() => undefined)
          .then(() => (img.dataset.ready = 'true'))
      }}
      className={`transition-opacity duration-300 data-[ready=false]:opacity-0 ${className}`}
      style={style}
    />
  )
}
