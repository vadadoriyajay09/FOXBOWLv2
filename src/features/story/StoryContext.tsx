import { createContext, useContext } from 'react'
import type { SceneId, StoryLengths } from './config'

export interface StoryContextValue {
  scenes: SceneId[]
  /** scroll lengths of this story's scenes */
  story: StoryLengths
  /** prefers-reduced-motion: render static, stacked sections */
  reduced: boolean
}

export const StoryContext = createContext<StoryContextValue | null>(null)

export function useStory() {
  const ctx = useContext(StoryContext)
  if (!ctx) throw new Error('Story scenes must be rendered inside a story stage')
  return ctx
}
