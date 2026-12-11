/**
 * Draws one frame of a pre-extracted image sequence onto a canvas (cover fit).
 *
 * - A sequence plays only once EVERY frame has downloaded and decoded (img.decode()). Until then
 *   the canvas shows a poster: the first frame (as soon as it decodes) or, with `posterFrame:
 *   false`, nothing, so the scene's own photo underneath shows. It never shows a "nearest loaded"
 *   frame, which is what made the old player jump ahead while frames were still arriving.
 * - render() only records the wanted frame. The canvas is painted at most once per animation
 *   frame (requestAnimationFrame), and only when the rounded frame index actually changes.
 * - The canvas backing size follows its CSS box, at devicePixelRatio capped at 1.5.
 * - The canvas carries data-state: "empty" (hidden by CSS), "poster" or "live".
 */
export class FramePlayer {
  private canvas: HTMLCanvasElement | null = null
  private ctx: CanvasRenderingContext2D | null = null
  private images: (HTMLImageElement | null)[] = []
  private pendingImages: HTMLImageElement[] = []
  private urls: string[] = []
  private target = 0
  private drawn = -1
  private raf = 0
  private live = false
  private resizeObserver: ResizeObserver | null = null
  private generation = 0
  readonly focus: { x: number; y: number }
  private readonly posterFrame: boolean
  private settledCount = 0
  private readyResolvers: (() => void)[] = []
  private watchdog = 0

  constructor(focus = { x: 0.5, y: 0.5 }, posterFrame = true) {
    this.focus = focus
    this.posterFrame = posterFrame
  }

  get frameCount() {
    return this.urls.length
  }

  /** true once every frame has decoded: the film follows the scroll */
  get isReady() {
    return this.live
  }

  /** dev diagnostics */
  get debug() {
    return { frames: this.urls.length, settled: this.settledCount, ready: this.live, drawn: this.drawn, target: this.target }
  }

  /** Resolves when the film goes live: every frame settled, or the stall watchdog gave up waiting. */
  ready(): Promise<void> {
    if (this.urls.length && this.live) return Promise.resolve()
    return new Promise(r => this.readyResolvers.push(r))
  }

  attach(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d', { alpha: true })
    this.setLive(this.live)
    this.resizeObserver = new ResizeObserver(() => this.resize())
    this.resizeObserver.observe(canvas)
    this.resize()
  }

  detach() {
    cancelAnimationFrame(this.raf)
    this.raf = 0
    this.resizeObserver?.disconnect()
    this.resizeObserver = null
    this.canvas = null
    this.ctx = null
  }

  /** Release the frames; the canvas hides (the poster shows) until load() has them all again. */
  unload() {
    if (!this.urls.length) return
    this.generation++
    // stop downloads that have not finished (an empty src cancels the request)
    this.pendingImages.forEach(img => {
      if (!img.complete) img.src = ''
    })
    this.pendingImages = []
    this.urls = []
    this.images = []
    this.settledCount = 0
    clearInterval(this.watchdog)
    this.setLive(false)
    this.clear()
    this.readyResolvers.splice(0).forEach(r => r())
  }

  /** Fetch and decode a frame set (in frame order), then go live. */
  load(urls: string[]) {
    if (urls === this.urls) return
    const gen = ++this.generation
    this.urls = urls
    this.images = new Array(urls.length).fill(null)
    this.settledCount = 0
    this.setLive(false)
    this.clear()

    this.pendingImages = urls.map((url, i) => {
      const img = new Image()
      img.decoding = 'async'
      img.src = url
      img
        .decode()
        .then(() => {
          if (gen !== this.generation) return
          this.images[i] = img
          // poster: the first frame, shown while the rest arrive
          if (i === 0 && this.posterFrame && !this.live) this.showPoster(img)
        })
        .catch(() => {
          /* a missing frame falls back to its neighbour; it must not stall the scene */
        })
        .finally(() => {
          if (gen !== this.generation) return
          lastProgress = performance.now()
          if (++this.settledCount === urls.length) this.goLive()
        })
      return img
    })

    // A request that never finishes (a stalled connection) must not hold the scene on its poster
    // forever: once most frames are in and nothing has arrived for a while, play with what is there
    // (a missing frame shows its nearest neighbour).
    let lastProgress = performance.now()
    clearInterval(this.watchdog)
    this.watchdog = window.setInterval(() => {
      if (gen !== this.generation || this.live) return clearInterval(this.watchdog)
      if (this.settledCount >= urls.length * 0.85 && performance.now() - lastProgress > 2000) this.goLive()
    }, 500)
  }

  private goLive() {
    clearInterval(this.watchdog)
    if (this.live) return
    this.drawn = -1
    this.setLive(true)
    this.schedule()
    this.readyResolvers.splice(0).forEach(r => r())
  }

  /** Ask for frame `index` (fractional is fine). Painted on the next animation frame if it changed. */
  render(index: number) {
    this.target = index
    if (this.live) this.schedule()
  }

  private schedule() {
    if (!this.raf) this.raf = requestAnimationFrame(this.tick)
  }

  private tick = () => {
    this.raf = 0
    const n = this.images.length
    if (!this.live || !n) return
    const want = Math.min(n - 1, Math.max(0, Math.round(this.target)))
    if (want === this.drawn) return
    // every frame has settled; only a frame that failed to load can be missing
    for (let d = 0; d < n; d++) {
      const img = this.images[want - d] ?? this.images[want + d]
      if (img) {
        this.drawn = want
        this.paint(img)
        return
      }
    }
  }

  private setLive(live: boolean) {
    this.live = live
    if (this.canvas) this.canvas.dataset.state = live ? 'live' : 'empty'
  }

  private showPoster(img: HTMLImageElement) {
    this.paint(img)
    if (this.canvas) this.canvas.dataset.state = 'poster'
  }

  private clear() {
    this.drawn = -1
    if (this.canvas && this.ctx) this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)
  }

  private resize() {
    const c = this.canvas
    if (!c) return
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    const w = Math.round(c.clientWidth * dpr)
    const h = Math.round(c.clientHeight * dpr)
    if (w && h && (c.width !== w || c.height !== h)) {
      c.width = w // also clears the canvas
      c.height = h
      if (this.live) {
        this.drawn = -1
        this.schedule()
      } else if (this.posterFrame && this.images[0]) this.showPoster(this.images[0])
    }
  }

  private paint(img: HTMLImageElement) {
    const c = this.canvas
    const ctx = this.ctx
    if (!c || !ctx || !c.width || !c.height) return
    // cover fit around the focal point
    const s = Math.max(c.width / img.naturalWidth, c.height / img.naturalHeight)
    const w = img.naturalWidth * s
    const h = img.naturalHeight * s
    const x = Math.min(0, Math.max(c.width - w, c.width / 2 - w * this.focus.x))
    const y = Math.min(0, Math.max(c.height - h, c.height / 2 - h * this.focus.y))
    ctx.drawImage(img, x, y, w, h)
  }
}

/**
 * Where a point of the source frame (u,v in 0..1) lands inside a cover-fitted box, as % of the box.
 * Used to aim transform-origins (e.g. zoom into the lotus pod) on any aspect ratio.
 */
export function coverPointPercent(boxW: number, boxH: number, frameAspect: number, focus: { x: number; y: number }, u: number, v: number) {
  const s = Math.max(boxW / frameAspect, boxH) // frame height scaled into the box
  const w = frameAspect * s
  const h = s
  const x = Math.min(0, Math.max(boxW - w, boxW / 2 - w * focus.x))
  const y = Math.min(0, Math.max(boxH - h, boxH / 2 - h * focus.y))
  return { x: ((x + w * u) / boxW) * 100, y: ((y + h * v) / boxH) * 100 }
}
