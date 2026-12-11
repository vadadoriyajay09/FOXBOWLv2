/**
 * True when index.html's static boot hero was on screen before React rendered (home page, motion
 * allowed). Read at module load, which happens before the first render replaces it, so the live
 * hero can skip its intro and take over without the headline blinking out and back in.
 */
export const bootHeroShown = typeof document !== 'undefined' && !!document.getElementById('boot-hero')
