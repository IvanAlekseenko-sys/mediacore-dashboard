// Carousel Design System v2.2 — Final Design Polish
// Incremental refinement: better scaling, tighter CTA, improved readability

export interface Slide { type: string; text: string; emphasis?: string; support?: string; object?: string }

const WIDTH = 1080
const HEIGHT = 1350
const SAFE_MARGIN = 80
const SAFE_TOP = 70
const SAFE_BOTTOM = 120
const CENTER_X = WIDTH / 2
const MAX_HEADLINE_HEIGHT = HEIGHT * 0.38 // 38% of slide height cap

const ACCENT: Record<string, string> = {
  geography: '#4FC3F7', history: '#FFB74D', culture: '#81C784',
  economy: '#FFD54F', science: '#CE93D8', demography: '#EF9A9A',
  records: '#FF8A65', other: '#4FC3F7',
}

// ─── Overlay System (Adaptive) ────────────────────────────────────

type OverlayType = 'top' | 'center' | 'bottom' | 'minimal' | 'cta'

function applyOverlay(ctx: CanvasRenderingContext2D, type: OverlayType) {
  switch (type) {
    case 'top':
      // Subtle top gradient for intro slides
      const topG = ctx.createLinearGradient(0, 0, 0, HEIGHT * 0.6)
      topG.addColorStop(0, 'rgba(0,0,0,0.30)')
      topG.addColorStop(0.35, 'rgba(0,0,0,0.15)')
      topG.addColorStop(0.65, 'rgba(0,0,0,0.05)')
      topG.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = topG
      ctx.fillRect(0, 0, WIDTH, HEIGHT)
      break

    case 'center':
      // Radial gradient behind centered text
      const centerG = ctx.createRadialGradient(CENTER_X, HEIGHT * 0.42, 0, CENTER_X, HEIGHT * 0.42, 450)
      centerG.addColorStop(0, 'rgba(0,0,0,0.32)')
      centerG.addColorStop(0.5, 'rgba(0,0,0,0.15)')
      centerG.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = centerG
      ctx.fillRect(0, 0, WIDTH, HEIGHT)
      break

    case 'bottom':
      // Bottom gradient for CTA — stronger
      const btmG = ctx.createLinearGradient(0, HEIGHT * 0.25, 0, HEIGHT)
      btmG.addColorStop(0, 'rgba(0,0,0,0)')
      btmG.addColorStop(0.3, 'rgba(0,0,0,0.10)')
      btmG.addColorStop(0.55, 'rgba(0,0,0,0.35)')
      btmG.addColorStop(0.8, 'rgba(0,0,0,0.55)')
      btmG.addColorStop(1, 'rgba(0,0,0,0.65)')
      ctx.fillStyle = btmG
      ctx.fillRect(0, 0, WIDTH, HEIGHT)
      break

    case 'cta':
      // CTA — intentional but lighter overlay (45-50%)
      ctx.fillStyle = 'rgba(0,0,0,0.48)'
      ctx.fillRect(0, HEIGHT * 0.22, WIDTH, HEIGHT * 0.52)
      break

    case 'minimal':
      // Almost no overlay — for images that are already dark
      const minG = ctx.createLinearGradient(0, 0, 0, HEIGHT)
      minG.addColorStop(0, 'rgba(0,0,0,0.08)')
      minG.addColorStop(0.5, 'rgba(0,0,0,0)')
      minG.addColorStop(1, 'rgba(0,0,0,0.15)')
      ctx.fillStyle = minG
      ctx.fillRect(0, 0, WIDTH, HEIGHT)
      break
  }
}

// ─── Typography ───────────────────────────────────────────────────

const FONT = {
  hero: (size: number) => `800 ${size}px Montserrat, Arial, sans-serif`,
  body: (size: number) => `400 ${size}px Montserrat, Arial, sans-serif`,
  bold: (size: number) => `700 ${size}px Montserrat, Arial, sans-serif`,
  brand: '700 18px Montserrat, Arial, sans-serif',
  counter: '700 17px Montserrat, Arial, sans-serif',
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(' ')
  const lines: string[] = []
  let line = ''
  for (const w of words) {
    const test = line ? line + ' ' + w : w
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = w }
    else { line = test }
  }
  if (line) lines.push(line)
  // Prevent orphan
  if (lines.length > 1 && lines[lines.length - 1].length <= 3) {
    const prev = lines[lines.length - 2]
    const merged = prev + ' ' + lines[lines.length - 1]
    if (ctx.measureText(merged).width <= maxWidth) { lines.splice(lines.length - 2, 2, merged) }
  }
  return lines.length > 0 ? lines : ['']
}

function fitHeroText(ctx: CanvasRenderingContext2D, text: string, maxW: number, maxSize: number, minSize: number, maxLines: number): { lines: string[]; size: number } {
  let size = maxSize
  ctx.font = FONT.hero(size)
  let lines = wrapText(ctx, text, maxW)
  while (lines.length > maxLines && size > minSize) { size -= 4; ctx.font = FONT.hero(size); lines = wrapText(ctx, text, maxW) }
  return { lines, size }
}

function truncate(text: string, max: number): string {
  if (text.length <= max) return text
  const t = text.substring(0, max)
  const i = t.lastIndexOf(' ')
  return i > 0 ? t.substring(0, i) : t
}

// ─── Branding ─────────────────────────────────────────────────────

function drawBranding(ctx: CanvasRenderingContext2D) {
  const x = SAFE_MARGIN, y = 58, s = 16
  ctx.globalAlpha = 0.9
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'
  ctx.lineWidth = 1.5
  ctx.beginPath(); ctx.arc(x + s / 2, y, s / 2, 0, Math.PI * 2); ctx.stroke()
  ctx.beginPath(); ctx.ellipse(x + s / 2, y, s / 2, s * 0.18, 0, 0, Math.PI * 2); ctx.stroke()
  ctx.beginPath(); ctx.ellipse(x + s / 2, y, s * 0.22, s / 2, 0, 0, Math.PI * 2); ctx.stroke()
  ctx.font = FONT.brand
  ctx.fillStyle = 'rgba(255,255,255,0.9)'
  ctx.textAlign = 'left'
  ctx.fillText('DAILY GLOBE FACTS', x + s + 10, y + 5)
  ctx.globalAlpha = 1.0
}

function drawSlideCounter(ctx: CanvasRenderingContext2D, current: number, total: number) {
  ctx.font = FONT.counter
  ctx.fillStyle = 'rgba(255,255,255,0.80)'
  ctx.textAlign = 'right'
  ctx.fillText(`${current} / ${total}`, WIDTH - SAFE_MARGIN, HEIGHT - SAFE_BOTTOM + 15)
}

// ─── Layout Variants ─────────────────────────────────────────────

function getOverlayForSlide(index: number, type: string): OverlayType {
  if (type === 'cta') return 'cta'
  const pattern: OverlayType[] = ['top', 'center', 'top', 'minimal']
  return pattern[index % pattern.length]
}

function drawIntroSlide(ctx: CanvasRenderingContext2D, text: string, object: string) {
  applyOverlay(ctx, 'top')

  // Headline: scale to fit within 38% of slide height
  const { lines, size } = (function() {
    let sz = 100
    const maxW = WIDTH - SAFE_MARGIN * 2
    ctx.font = FONT.hero(sz)
    let l = wrapText(ctx, truncate(text.toUpperCase(), 55), maxW)
    let h = l.length * sz * 0.92

    // Scale down until headline fits within MAX_HEADLINE_HEIGHT
    while (h > MAX_HEADLINE_HEIGHT && sz > 48) {
      sz -= 4
      ctx.font = FONT.hero(sz)
      l = wrapText(ctx, truncate(text.toUpperCase(), 55), maxW)
      h = l.length * sz * 0.92
    }
    return { lines: l, size: sz }
  })()

  const lineH = size * 0.92

  // Position in upper-center
  const startY = HEIGHT * 0.32 - (lines.length * lineH) / 2

  ctx.font = FONT.hero(size)
  ctx.fillStyle = '#FFFFFF'
  ctx.textAlign = 'center'
  ctx.shadowColor = 'rgba(0,0,0,0.30)'
  ctx.shadowBlur = 12
  let y = startY
  for (const l of lines) { ctx.fillText(l, CENTER_X, y); y += lineH }
  ctx.shadowBlur = 0

  if (object) {
    ctx.font = FONT.body(24)
    ctx.fillStyle = 'rgba(255,255,255,0.75)'
    ctx.textAlign = 'center'
    ctx.fillText(object.toUpperCase(), CENTER_X, y + 35)
  }

  ctx.font = FONT.body(15)
  ctx.fillStyle = 'rgba(255,255,255,0.50)'
  ctx.textAlign = 'center'
  ctx.fillText('SWIPE FOR MORE →', CENTER_X, HEIGHT - SAFE_BOTTOM)
}

function drawFactSlide(ctx: CanvasRenderingContext2D, emphasis: string, support: string) {
  applyOverlay(ctx, 'center')

  // Headline: scale to fit within 38% of slide height
  const { lines: heroLines, size: heroSize } = (function() {
    let sz = 100
    const maxW = WIDTH - SAFE_MARGIN * 2
    ctx.font = FONT.hero(sz)
    let l = wrapText(ctx, truncate(emphasis.toUpperCase(), 48), maxW)
    let h = l.length * sz * 0.92

    while (h > MAX_HEADLINE_HEIGHT && sz > 50) {
      sz -= 4
      ctx.font = FONT.hero(sz)
      l = wrapText(ctx, truncate(emphasis.toUpperCase(), 48), maxW)
      h = l.length * sz * 0.92
    }
    return { lines: l, size: sz }
  })()
  const heroH = heroLines.length * heroSize * 0.92

  // Body text: narrower (50% width) and tighter line-height (1.2)
  const supSize = Math.round(heroSize * 0.32)
  ctx.font = FONT.body(supSize)
  const supLines = wrapText(ctx, support, WIDTH * 0.50)
  const supH = supLines.length * supSize * 1.2

  // Center vertically
  const totalH = heroH + 35 + supH
  const startY = HEIGHT * 0.38 - totalH / 2

  // Draw headline
  ctx.font = FONT.hero(heroSize)
  ctx.fillStyle = '#FFFFFF'
  ctx.textAlign = 'center'
  ctx.shadowColor = 'rgba(0,0,0,0.25)'
  ctx.shadowBlur = 10
  let y = startY
  for (const l of heroLines) { ctx.fillText(l, CENTER_X, y); y += heroSize * 0.92 }
  ctx.shadowBlur = 0

  // Draw body
  ctx.font = FONT.body(supSize)
  ctx.fillStyle = 'rgba(255,255,255,0.82)'
  ctx.textAlign = 'center'
  y += 35
  for (const l of supLines) { ctx.fillText(l, CENTER_X, y); y += supSize * 1.2 }
}

function drawCtaSlide(ctx: CanvasRenderingContext2D, accent: string) {
  applyOverlay(ctx, 'cta')

  const cy = HEIGHT * 0.42

  // Subtitle — tighter spacing
  ctx.font = FONT.body(20)
  ctx.fillStyle = 'rgba(255,255,255,0.80)'
  ctx.textAlign = 'center'
  ctx.fillText('Discover another', CENTER_X, cy - 55)
  ctx.fillText('hidden place tomorrow.', CENTER_X, cy - 25)

  // Divider
  ctx.strokeStyle = 'rgba(255,255,255,0.30)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(CENTER_X - 50, cy - 5)
  ctx.lineTo(CENTER_X + 50, cy - 5)
  ctx.stroke()

  // FOLLOW — large and prominent
  ctx.font = FONT.hero(54)
  ctx.fillStyle = '#FFFFFF'
  ctx.textAlign = 'center'
  ctx.shadowColor = 'rgba(0,0,0,0.30)'
  ctx.shadowBlur = 10
  ctx.fillText('FOLLOW', CENTER_X, cy + 50)
  ctx.shadowBlur = 0

  // Brand name — large and colored
  ctx.font = FONT.hero(36)
  ctx.fillStyle = accent
  ctx.fillText('DAILY GLOBE FACTS', CENTER_X, cy + 100)

  // Tagline
  ctx.font = FONT.body(15)
  ctx.fillStyle = 'rgba(255,255,255,0.55)'
  ctx.fillText('New extraordinary places. Every day.', CENTER_X, cy + 135)
}

// ─── Main Render ──────────────────────────────────────────────────

function drawSlideContent(ctx: CanvasRenderingContext2D, slide: Slide, overlayType: OverlayType) {
  if (slide.type === 'intro') {
    drawIntroSlide(ctx, slide.text, slide.object || slide.emphasis || '')
  } else if (slide.type === 'cta') {
    drawCtaSlide(ctx, ACCENT.geography)
  } else {
    drawFactSlide(ctx, slide.emphasis || slide.text, slide.support || '')
  }
}

export async function renderSlide(
  slide: Slide,
  backgroundImage: HTMLImageElement | null,
  category: string,
  index: number,
  total: number
): Promise<string> {
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const ctx = canvas.getContext('2d')!

  // Background
  if (backgroundImage) {
    ctx.drawImage(backgroundImage, 0, 0, WIDTH, HEIGHT)
  } else {
    ctx.fillStyle = '#0d1b2a'
    ctx.fillRect(0, 0, WIDTH, HEIGHT)
  }

  // Branding & counter
  drawBranding(ctx)
  drawSlideCounter(ctx, index, total)

  // Content with adaptive overlay
  const overlayType = getOverlayForSlide(index, slide.type)
  drawSlideContent(ctx, slide, overlayType)

  return canvas.toDataURL('image/png')
}

export async function renderAllSlides(
  slides: Slide[],
  imageUrls: string[],
  category: string
): Promise<string[]> {
  const results: string[] = []
  const images: (HTMLImageElement | null)[] = []

  for (const url of imageUrls) {
    try {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      await new Promise<void>((resolve, reject) => { img.onload = () => resolve(); img.onerror = () => reject(); img.src = url })
      images.push(img)
    } catch { images.push(null) }
  }

  for (let i = 0; i < slides.length; i++) {
    const dataUrl = await renderSlide(slides[i], images[i] || images[0] || null, category, i + 1, slides.length)
    results.push(dataUrl)
  }

  return results
}
