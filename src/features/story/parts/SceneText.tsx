import type { ElementType } from 'react'

/**
 * Splits text into word spans (no SplitText plugin) so timelines can stagger them with
 * transform/opacity. Screen readers get the whole string from a visually hidden copy.
 */
export function SceneText({ as: Tag = 'h2', text, className = '', wordClassName = '' }: { as?: ElementType; text: string; className?: string; wordClassName?: string }) {
  const words = text.split(' ')
  return (
    <Tag className={className}>
      <span className="sr-only">{text}</span>
      {words.map((w, i) => (
        <span key={i} aria-hidden>
          {i > 0 && ' '}
          <span data-word className={`inline-block ${wordClassName}`}>
            {w}
          </span>
        </span>
      ))}
    </Tag>
  )
}
