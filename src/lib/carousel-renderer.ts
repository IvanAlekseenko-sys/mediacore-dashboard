// Carousel Design System v2 — Premium Editorial
// Replaces solid overlays with smart gradients, adaptive contrast, and dynamic layout

export interface Slide { type: string; text: string; emphasis?: string; support?: string; object?: string }

const WIDTH = 1080
const HEIGHT = 1350
const SAFE_MARGIN = 80
const SAFE_TOP = 70
const SAFE_BOTTOM = 120
const CENTER_X = WIDTH / 2
const CENTER_Y = HEIGHT / 2

const ACCENT: Record<string, string> = {
  geography: '#4FC3F7', history: '#FFB74D', culture: '#81C784',
  economy: '#FFD54F', science: '#CE93D8', demography: '#EF9A9A',
  records: '#FF8A65', other: '#4FC3F7',
}

// ─── Smart Gradient System ───────────────────────────────────────

function calculateAverageLuminance(imageData: ImageData): number {
  let sum = 0
  const pixels = imageData.data
  const length = pixels.length / 4
  for (let i = 0; i < pixels.length; i += 4) {
    sum += 0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2]
  }
  return sum / length / 255
}

function applySmartGradient(ctx: CanvasRenderingContext2D, textPosition: 'top' | 'center' | 'bottom') {
  // Adaptive gradient based on text position — lighter than before
  const gradients: Record<string, CanvasGradient> = {}

  if (textPosition === 'center') {
    // Radial gradient from center
    const g = ctx.createRadialGradient(CENTER_X, CENTER_Y, 0, CENTER_X, CENTER_Y, 500)
    g.addColorStop(0, 'rgba(0,0,0,0.25)')
    g.addColorStop(0.6, 'rgba(0,0,0,0.10)')
    g.addColorStop(1, 'rgba(0,0,0,0)')
    gradients.center = g
    ctx.fillStyle = g
    ctx.fillRect(0, 0, WIDTH, HEIGHT)
  } else if (textPosition === 'bottom') {
    // Bottom gradient for CTA
    const g = ctx.createLinearGradient(0, HEIGHT * 0.35, 0, HEIGHT)
    g.addColorStop(0, 'rgba(0,0,0,0)')
    g.addColorStop(0.4, 'rgba(0,0,0,0.15)')
    g.addColorStop(0.7, 'rgba(0,0,0,0.40)')
    g.addColorStop(1, 'rgba(0,0,0,0.70)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, WIDTH, HEIGHT)
  } else {
    // Top gradient for intro
    const g = ctx.createLinearGradient(0, 0, 0, HEIGHT * 0.55)
    g.addColorStop(0, 'rgba(0,0,0,0.35)')
    g.addColorStop(0.4, 'rgba(0,0,0,0.15)')
    g.addColorStop(0.7, 'rgba(0,0,0,0.05)')
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, WIDTH, HEIGHT)
  }
}

// ─── Typography ───────────────────────────────────────────────────

const FONT = {
  hero: (size: number) => `800 ${size}px Montserrat, Arial, sans-serif`,
  body: (size: number) => `400 ${size}px Montserrat, Arial, sans-serif`,
  bold: (size: number) => `700 ${size}px Montserrat, Arial, sans-serif`,
  brand: '700 16px Montserrat, Arial, sans-serif',
  counter: '400 18px Montserrat, Arial, sans-serif',
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(' ')
  const lines: string[] = []
  let line = ''
  for (const w of words) {
    const test = line ? line + ' ' + w : w
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line)
      line = w
    } else {
      line = test
    }
  }
  if (line) lines.push(line)

  // Prevent orphan lines
  if (lines.length > 1) {
    const last = lines[lines.length - 1]
    if (last.length <= 3) {
      const prev = lines[lines.length - 2]
      const merged = prev + ' ' + last
      if (ctx.measureText(merged).width <= maxWidth) {
        lines.splice(lines.length - 2, 2, merged)
      }
    }
  }

  return lines.length > 0 ? lines : ['']
}

function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxSize: number, minSize: number, maxLines: number): { lines: string[]; size: number } {
  let size = maxSize
  ctx.font = FONT.hero(size)
  let lines = wrapText(ctx, text, maxWidth)

  while (lines.length > maxLines && size > minSize) {
    size -= 4
    ctx.font = FONT.hero(size)
    lines = wrapText(ctx, text, maxWidth)
  }

  return { lines, size }
}

function truncateToWords(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text
  const truncated = text.substring(0, maxChars)
  const lastSpace = truncated.lastIndexOf(' ')
  return lastSpace > 0 ? truncated.substring(0, lastSpace) : truncated
}

// ─── Branding ─────────────────────────────────────────────────────

function drawBranding(ctx: CanvasRenderingContext2D) {
  const x = SAFE_MARGIN
  const y = 55
  const iconSize = 16

  ctx.globalAlpha = 0.85
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'
  ctx.lineWidth = 1.5

  // Globe icon
  ctx.beginPath()
  ctx.arc(x + iconSize / 2, y, iconSize / 2, 0, Math.PI * 2)
  ctx.stroke()
  ctx.beginPath()
  ctx.ellipse(x + iconSize / 2, y, iconSize / 2, iconSize * 0.18, 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.beginPath()
  ctx.ellipse(x + iconSize / 2, y, iconSize * 0.22, iconSize / 2, 0, 0, Math.PI * 2)
  ctx.stroke()

  ctx.globalAlpha = 0.85
  ctx.font = FONT.brand
  ctx.fillStyle = 'rgba(255,255,255,0.9)'
  ctx.textAlign = 'left'
  ctx.fillText('DAILY GLOBE FACTS', x + iconSize + 10, y + 5)
  ctx.globalAlpha = 1.0
}

function drawSlideCounter(ctx: CanvasRenderingContext2D, current: number, total: number) {
  ctx.font = FONT.counter
  ctx.fillStyle = 'rgba(255,255,255,0.45)'
  ctx.textAlign = 'right'
  ctx.fillText(`${current} / ${total}`, WIDTH - SAFE_MARGIN, HEIGHT - SAFE_BOTTOM + 10)
}

// ─── Layout Variants ─────────────────────────────────────────────

type Layout = 'centered' | 'top-left' | 'lower-third' | 'editorial'

function getLayoutForSlide(index: number, total: number): Layout {
  const layouts: Layout[] = ['centered', 'editorial', 'centered', 'lower-third', 'editorial']
  return layouts[index % layouts.length]
}

function drawIntroSlide(ctx: CanvasRenderingContext2D, text: string, object: string, layout: Layout) {
  const { lines, size } = fitText(ctx, truncateToWords(text.toUpperCase(), 50), WIDTH - SAFE_MARGIN * 2, 72, 40, 4)
  const lineH = size * 0.95

  applySmartGradient(ctx, 'top')

  if (layout === 'centered' || layout === 'lower-third') {
    // Centered or lower-third layout
    const startY = layout === 'lower-third' ? HEIGHT * 0.55 : CENTER_Y - (lines.length * lineH) / 2

    ctx.font = FONT.hero(size)
    ctx.fillStyle = '#FFFFFF'
    ctx.textAlign = 'center'
    ctx.shadowColor = 'rgba(0,0,0,0.25)'
    ctx.shadowBlur = 10
    let y = startY
    for (const l of lines) { ctx.fillText(l, CENTER_X, y); y += lineH }
    ctx.shadowBlur = 0

    if (object) {
      ctx.font = FONT.body(22)
      ctx.fillStyle = 'rgba(255,255,255,0.75)'
      ctx.textAlign = 'center'
      ctx.fillText(object.toUpperCase(), CENTER_X, y + 30)
    }
  } else {
    // Editorial / top-left layout
    ctx.font = FONT.hero(size)
    ctx.fillStyle = '#FFFFFF'
    ctx.textAlign = 'left'
    ctx.shadowColor = 'rgba(0,0,0,0.25)'
    ctx.shadowBlur = 10
    let y = SAFE_TOP + 80
    for (const l of lines) { ctx.fillText(l, SAFE_MARGIN, y); y += lineH }
    ctx.shadowBlur = 0

    if (object) {
      ctx.font = FONT.body(22)
      ctx.fillStyle = 'rgba(255,255,255,0.75)'
      ctx.textAlign = 'left'
      ctx.fillText(object.toUpperCase(), SAFE_MARGIN, y + 25)
    }
  }

  // Swipe indicator
  ctx.font = FONT.body(14)
  ctx.fillStyle = 'rgba(255,255,255,0.5)'
  ctx.textAlign = 'center'
  ctx.fillText('SWIPE FOR MORE →', CENTER_X, HEIGHT - SAFE_BOTTOM)
}

function drawFactSlide(ctx: CanvasRenderingContext2D, emphasis: string, support: string, layout: Layout) {
  const { lines: heroLines, size: heroSize } = fitText(ctx, truncateToWords(emphasis.toUpperCase(), 45), WIDTH - SAFE_MARGIN * 2, 64, 36, 3)
  const heroH = heroLines.length * heroSize * 0.95

  const supSize = 28
  ctx.font = FONT.body(supSize)
  const supLines = wrapText(ctx, support, WIDTH * 0.6)
  const supH = supLines.length * supSize * 1.35

  applySmartGradient(ctx, layout === 'editorial' ? 'top' : 'center')

  if (layout === 'editorial') {
    // Left-aligned editorial
    ctx.font = FONT.hero(heroSize)
    ctx.fillStyle = '#FFFFFF'
    ctx.textAlign = 'left'
    ctx.shadowColor = 'rgba(0,0,0,0.2)'
    ctx.shadowBlur = 8
    let y = HEIGHT * 0.35 - heroH / 2
    for (const l of heroLines) { ctx.fillText(l, SAFE_MARGIN, y); y += heroSize * 0.95 }
    ctx.shadowBlur = 0

    ctx.font = FONT.body(supSize)
    ctx.fillStyle = 'rgba(255,255,255,0.8)'
    y += 35
    for (const l of supLines) { ctx.fillText(l, SAFE_MARGIN, y); y += supSize * 1.35 }
  } else {
    // Centered layout
    ctx.font = FONT.hero(heroSize)
    ctx.fillStyle = '#FFFFFF'
    ctx.textAlign = 'center'
    ctx.shadowColor = 'rgba(0,0,0,0.2)'
    ctx.shadowBlur = 8
    let y = HEIGHT * 0.38 - heroH / 2
    for (const l of heroLines) { ctx.fillText(l, CENTER_X, y); y += heroSize * 0.95 }
    ctx.shadowBlur = 0

    ctx.font = FONT.body(supSize)
    ctx.fillStyle = 'rgba(255,255,255,0.8)'
    ctx.textAlign = 'center'
    y += 40
    for (const l of supLines) { ctx.fillText(l, CENTER_X, y); y += supSize * 1.35 }
  }
}

function drawCtaSlide(ctx: CanvasRenderingContext2D, accent: string) {
  applySmartGradient(ctx, 'bottom')

  const cy = HEIGHT * 0.42

  // Main CTA text
  ctx.font = FONT.body(22)
  ctx.fillStyle = 'rgba(255,255,255,0.8)'
  ctx.textAlign = 'center'
  ctx.fillText('Discover another', CENTER_X, cy - 40)
  ctx.fillText('hidden place tomorrow.', CENTER_X, cy - 10)

  // Divider line
  ctx.strokeStyle = 'rgba(255,255,255,0.2)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(CENTER_X - 60, cy + 20)
  ctx.lineTo(CENTER_X + 60, cy + 20)
  ctx.stroke()

  // Brand name
  ctx.font = FONT.bold(32)
  ctx.fillStyle = accent
  ctx.fillText('DAILY GLOBE FACTS', CENTER_X, cy + 60)

  // Subtitle
  ctx.font = FONT.body(15)
  ctx.fillStyle = 'rgba(255,255,255,0.5)'
  ctx.fillText('New extraordinary places. Every day.', CENTER_X, cy + 95)
}

// ─── Main Render Function ─────────────────────────────────────────

function drawSlideContent(ctx: CanvasRenderingContext2D, slide: Slide, layout: Layout) {
  if (slide.type === 'intro') {
    drawIntroSlide(ctx, slide.text, slide.object || slide.emphasis || '', layout)
  } else if (slide.type === 'cta') {
    drawCtaSlide(ctx, ACCENT.geography)
  } else {
    drawFactSlide(ctx, slide.emphasis || slide.text, slide.support || '', layout)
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

  // Branding and counter
  drawBranding(ctx)
  drawSlideCounter(ctx, index, total)

  // Content with layout variant
  const layout = getLayoutForSlide(index, total)
  drawSlideContent(ctx, slide, layout)

  return canvas.toDataURL('image/png')
}

export async function renderAllSlides(
  slides: Slide[],
  imageUrls: string[],
  category: string
): Promise<string[]> {
  const results: string[] = []

  // Preload images
  const images: (HTMLImageElement | null)[] = []
  for (const url of imageUrls) {
    try {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve()
        img.onerror = () => reject()
        img.src = url
      })
      images.push(img)
    } catch {
      images.push(null)
    }
  }

  for (let i = 0; i < slides.length; i++) {
    const slide = slides[i]
    const bgImage = images[i] || images[0] || null
    const dataUrl = await renderSlide(slide, bgImage, category, i + 1, slides.length)
    results.push(dataUrl)
  }

  return results
}
