// Client-side carousel renderer — produces actual PNG images
// Uses HTML Canvas API to match Daily Globe Facts production rendering

const WIDTH = 1080
const HEIGHT = 1350
const SAFE_MARGIN = 80
const CENTER_X = WIDTH / 2

const ACCENT: Record<string, string> = {
  geography: '#4FC3F7', history: '#FFB74D', culture: '#81C784',
  economy: '#FFD54F', science: '#CE93D8', demography: '#EF9A9A',
  records: '#FF8A65', other: '#4FC3F7',
}

function drawBranding(ctx: CanvasRenderingContext2D) {
  const x = SAFE_MARGIN
  const y = 64
  const iconSize = 14

  ctx.strokeStyle = 'rgba(255,255,255,0.7)'
  ctx.lineWidth = 1.5
  ctx.globalAlpha = 0.8

  // Globe icon
  ctx.beginPath()
  ctx.arc(x + iconSize / 2, y - iconSize / 2 + 2, iconSize / 2, 0, Math.PI * 2)
  ctx.stroke()
  ctx.beginPath()
  ctx.ellipse(x + iconSize / 2, y - iconSize / 2 + 2, iconSize / 2, iconSize * 0.15, 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.beginPath()
  ctx.ellipse(x + iconSize / 2, y - iconSize / 2 + 2, iconSize * 0.2, iconSize / 2, 0, 0, Math.PI * 2)
  ctx.stroke()

  ctx.globalAlpha = 1.0
  ctx.font = '700 18px Montserrat, Arial, sans-serif'
  ctx.fillStyle = 'rgba(255,255,255,0.8)'
  ctx.textAlign = 'left'
  ctx.fillText('DAILY GLOBE FACTS', x + iconSize + 8, y)
}

function drawSlideCounter(ctx: CanvasRenderingContext2D, current: number, total: number) {
  ctx.font = '400 20px Montserrat, Arial, sans-serif'
  ctx.fillStyle = 'rgba(255,255,255,0.35)'
  ctx.textAlign = 'right'
  ctx.fillText(`${current}/${total}`, WIDTH - SAFE_MARGIN, HEIGHT - 60)
}

function truncateToWords(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text
  const truncated = text.substring(0, maxChars)
  const lastSpace = truncated.lastIndexOf(' ')
  return lastSpace > 0 ? truncated.substring(0, lastSpace) : truncated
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
  return lines.length > 0 ? lines : ['']
}

function fitHeroText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxSize: number, minSize: number, maxHeight: number): { lines: string[]; size: number } {
  let size = maxSize
  ctx.font = `800 ${size}px Montserrat, Arial, sans-serif`
  let lines = wrapText(ctx, text, maxWidth)
  let h = lines.length * size * 1.15

  while (h > maxHeight && size > minSize) {
    size -= 4
    ctx.font = `800 ${size}px Montserrat, Arial, sans-serif`
    lines = wrapText(ctx, text, maxWidth)
    h = lines.length * size * 1.15
  }

  return { lines, size }
}

function drawIntroSlide(ctx: CanvasRenderingContext2D, headline: string, object: string) {
  const { lines: hookLines, size: hookSize } = fitHeroText(ctx, truncateToWords(headline.toUpperCase(), 50), SAFE_MARGIN * 7, 72, 36, 300)
  const hookH = hookLines.length * hookSize * 1.15

  const objSize = 20
  ctx.font = `400 ${objSize}px Montserrat, Arial, sans-serif`
  const objLines = wrapText(ctx, object.toUpperCase(), SAFE_MARGIN * 7 - 60)
  const objH = objLines.length * objSize * 1.4

  const gap = 20
  const totalH = hookH + gap + objH
  const startY = Math.min(HEIGHT - 350, HEIGHT - 100 - 90 - totalH)

  ctx.font = `800 ${hookSize}px Montserrat, Arial, sans-serif`
  ctx.fillStyle = '#FFFFFF'
  ctx.textAlign = 'center'
  let y = startY
  for (const l of hookLines) { ctx.fillText(l, CENTER_X, y); y += hookSize * 1.15 }

  ctx.font = `400 ${objSize}px Montserrat, Arial, sans-serif`
  ctx.fillStyle = 'rgba(255,255,255,0.7)'
  y += gap
  for (const l of objLines) { ctx.fillText(l, CENTER_X, y); y += objSize * 1.4 }

  const swipeY = Math.max(y + 40, HEIGHT - 100)
  ctx.font = '400 16px Montserrat, Arial, sans-serif'
  ctx.fillStyle = 'rgba(255,255,255,0.45)'
  ctx.textAlign = 'center'
  ctx.fillText('SWIPE FOR MORE →', CENTER_X, swipeY)
}

function drawFactSlide(ctx: CanvasRenderingContext2D, emphasis: string, support: string) {
  const { lines: heroLines, size: heroSize } = fitHeroText(ctx, truncateToWords(emphasis.toUpperCase(), 45), SAFE_MARGIN * 7, 64, 36, 200)
  const heroH = heroLines.length * heroSize * 1.15

  const supSize = 30
  ctx.font = `400 ${supSize}px Montserrat, Arial, sans-serif`
  const supLines = wrapText(ctx, support, SAFE_MARGIN * 7 - 40)
  const supH = supLines.length * supSize * 1.4

  const startY = HEIGHT - 200 - (heroH + 30 + supH)

  ctx.font = `800 ${heroSize}px Montserrat, Arial, sans-serif`
  ctx.fillStyle = '#FFFFFF'
  ctx.textAlign = 'center'
  let y = startY + heroSize * 0.35
  for (const l of heroLines) { ctx.fillText(l, CENTER_X, y); y += heroSize * 1.15 }

  ctx.font = `400 ${supSize}px Montserrat, Arial, sans-serif`
  ctx.fillStyle = 'rgba(255,255,255,0.8)'
  y += 30
  for (const l of supLines) { ctx.fillText(l, CENTER_X, y); y += supSize * 1.4 }
}

function drawCtaSlide(ctx: CanvasRenderingContext2D, accent: string) {
  ctx.fillStyle = 'rgba(0,0,0,0.6)'
  ctx.fillRect(0, HEIGHT / 2 - 160, WIDTH, 380)

  const cy = HEIGHT / 2

  ctx.font = '400 22px Montserrat, Arial, sans-serif'
  ctx.fillStyle = 'rgba(255,255,255,0.7)'
  ctx.textAlign = 'center'
  ctx.fillText('DISCOVER MORE HIDDEN PLACES', CENTER_X, cy - 70)

  ctx.font = '800 48px Montserrat, Arial, sans-serif'
  ctx.fillStyle = '#FFFFFF'
  ctx.fillText('FOLLOW', CENTER_X, cy - 10)

  ctx.font = '800 40px Montserrat, Arial, sans-serif'
  ctx.fillStyle = accent
  ctx.fillText('DAILY GLOBE FACTS', CENTER_X, cy + 50)

  ctx.font = '400 18px Montserrat, Arial, sans-serif'
  ctx.fillStyle = 'rgba(255,255,255,0.5)'
  ctx.fillText('NEW EXTRAORDINARY PLACES EVERY DAY', CENTER_X, cy + 100)
}

export async function renderSlide(
  slide: { type: string; text: string; emphasis?: string; support?: string; object?: string },
  backgroundImage: HTMLImageElement | null,
  category: string,
  index: number,
  total: number
): Promise<string> {
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const ctx = canvas.getContext('2d')!

  const accent = ACCENT[category] || ACCENT.other

  // Draw background
  if (backgroundImage) {
    ctx.drawImage(backgroundImage, 0, 0, WIDTH, HEIGHT)
  } else {
    ctx.fillStyle = '#0d1b2a'
    ctx.fillRect(0, 0, WIDTH, HEIGHT)
  }

  // Apply gradient overlays
  const topGrad = ctx.createLinearGradient(0, 0, 0, 350)
  topGrad.addColorStop(0, 'rgba(0,0,0,0.7)')
  topGrad.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = topGrad
  ctx.fillRect(0, 0, WIDTH, 350)

  const bottomGrad = ctx.createLinearGradient(0, HEIGHT - 500, 0, HEIGHT)
  bottomGrad.addColorStop(0, 'rgba(0,0,0,0)')
  bottomGrad.addColorStop(1, 'rgba(0,0,0,0.85)')
  ctx.fillStyle = bottomGrad
  ctx.fillRect(0, HEIGHT - 500, WIDTH, 500)

  ctx.fillStyle = 'rgba(0,0,0,0.25)'
  ctx.fillRect(0, 350, WIDTH, HEIGHT - 850)

  // Branding
  drawBranding(ctx)
  drawSlideCounter(ctx, index, total)

  // Slide content
  if (slide.type === 'intro') {
    drawIntroSlide(ctx, slide.text, slide.object || '')
  } else if (slide.type === 'cta') {
    drawCtaSlide(ctx, accent)
  } else {
    drawFactSlide(ctx, slide.emphasis || slide.text, slide.support || '')
  }

  return canvas.toDataURL('image/png')
}

export async function renderAllSlides(
  slides: Array<{ type: string; text: string; emphasis?: string; support?: string; object?: string }>,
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
