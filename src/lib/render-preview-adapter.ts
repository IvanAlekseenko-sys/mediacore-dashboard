/**
 * PreviewAdapter — Renders RenderDefinitions to Canvas for browser preview.
 *
 * This adapter is the frontend equivalent of ProductionAdapter.
 * Both consume RenderDefinitions. Only the output differs.
 */

import type { RenderDefinition, RenderNode, RenderStyle } from './render-types'

// Re-export types for frontend use
export type { RenderDefinition, RenderNode, RenderStyle }

export interface PreviewConfig {
  canvas: HTMLCanvasElement
  scale?: number
}

export class PreviewAdapter {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private scale: number

  constructor(config: PreviewConfig) {
    this.canvas = config.canvas
    this.ctx = config.canvas.getContext('2d')!
    this.scale = config.scale || 1
  }

  /**
   * Render a RenderDefinition to canvas.
   */
  async render(definition: RenderDefinition): Promise<void> {
    // Set canvas size
    this.canvas.width = definition.width * this.scale
    this.canvas.height = definition.height * this.scale
    this.ctx.scale(this.scale, this.scale)

    // Clear canvas
    this.ctx.clearRect(0, 0, definition.width, definition.height)

    // Render root node
    this.renderNode(definition.root)
  }

  /**
   * Render a RenderNode.
   */
  private renderNode(node: RenderNode): void {
    switch (node.type) {
      case 'canvas':
        this.renderCanvas(node)
        break
      case 'text':
        this.renderText(node)
        break
      case 'image':
        this.renderImage(node)
        break
      case 'group':
        this.renderGroup(node)
        break
      case 'gradient':
        this.renderGradient(node)
        break
      case 'rectangle':
        this.renderRectangle(node)
        break
      case 'circle':
        this.renderCircle(node)
        break
    }
  }

  private renderCanvas(node: RenderNode): void {
    this.ctx.fillStyle = node.style.fill || '#000000'
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height)
  }

  private renderText(node: RenderNode): void {
    if (!node.content) return

    this.ctx.save()

    // Apply style
    if (node.style.fill) this.ctx.fillStyle = node.style.fill
    if (node.style.fontFamily) this.ctx.font = `${node.style.fontWeight || 400} ${node.style.fontSize || 16}px ${node.style.fontFamily}`
    if (node.style.textAlign) this.ctx.textAlign = node.style.textAlign
    if (node.style.textBaseline) this.ctx.textBaseline = node.style.textBaseline as any
    if (node.style.opacity !== undefined) this.ctx.globalAlpha = node.style.opacity

    // Draw text
    this.ctx.fillText(node.content, node.x, node.y)

    this.ctx.restore()
  }

  private renderImage(node: RenderNode): void {
    // Image rendering would require loading the image
    // For now, render a placeholder rectangle
    if (node.style.fill) {
      this.ctx.fillStyle = node.style.fill
    } else {
      this.ctx.fillStyle = '#cccccc'
    }
    this.ctx.fillRect(node.x, node.y, node.width, node.height)
  }

  private renderGroup(node: RenderNode): void {
    if (!node.children) return

    this.ctx.save()
    if (node.opacity !== undefined) this.ctx.globalAlpha = node.opacity

    for (const child of node.children) {
      this.renderNode(child)
    }

    this.ctx.restore()
  }

  private renderGradient(node: RenderNode): void {
    if (!node.style.gradient) return

    const { gradient } = node.style
    let grad: CanvasGradient

    if (gradient.type === 'linear') {
      grad = this.ctx.createLinearGradient(
        node.x, node.y,
        node.x + (node.width || 0), node.y + (node.height || 0)
      )
    } else {
      grad = this.ctx.createRadialGradient(
        node.x + (node.width || 0) / 2,
        node.y + (node.height || 0) / 2,
        0,
        node.x + (node.width || 0) / 2,
        node.y + (node.height || 0) / 2,
        Math.max(node.width || 0, node.height || 0) / 2
      )
    }

    for (const stop of gradient.stops) {
      grad.addColorStop(stop.offset, stop.color)
    }

    this.ctx.fillStyle = grad
    this.ctx.fillRect(node.x, node.y, node.width || 0, node.height || 0)
  }

  private renderRectangle(node: RenderNode): void {
    this.ctx.fillStyle = node.style.fill || '#000000'
    this.ctx.fillRect(node.x, node.y, node.width, node.height)
  }

  private renderCircle(node: RenderNode): void {
    this.ctx.beginPath()
    this.ctx.arc(
      node.x + (node.width || 0) / 2,
      node.y + (node.height || 0) / 2,
      Math.min(node.width || 0, node.height || 0) / 2,
      0,
      Math.PI * 2
    )
    this.ctx.fillStyle = node.style.fill || '#000000'
    this.ctx.fill()
  }

  /**
   * Export canvas as data URL.
   */
  toDataURL(type: string = 'image/png'): string {
    return this.canvas.toDataURL(type)
  }

  /**
   * Export canvas as blob.
   */
  async toBlob(type: string = 'image/png'): Promise<Blob> {
    return new Promise((resolve) => {
      this.canvas.toBlob((blob) => {
        resolve(blob!)
      }, type)
    })
  }
}
