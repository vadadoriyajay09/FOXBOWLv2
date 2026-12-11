import { create } from 'zustand'

interface UiState {
  /** true while the home-page story is on screen: the header stays transparent over it */
  storyActive: boolean
  setStoryActive: (v: boolean) => void
  /** backdrop under the transparent header: 'light' needs dark text, 'dark' needs light text */
  storyTone: 'light' | 'dark'
  setStoryTone: (v: 'light' | 'dark') => void
  /** story pop sound; off by default (not persisted: every visit starts muted) */
  soundOn: boolean
  setSoundOn: (v: boolean) => void
}

export const useUi = create<UiState>()(set => ({
  storyActive: false,
  setStoryActive: storyActive => set({ storyActive }),
  storyTone: 'light',
  setStoryTone: storyTone => set({ storyTone }),
  soundOn: false,
  setSoundOn: soundOn => set({ soundOn }),
}))
