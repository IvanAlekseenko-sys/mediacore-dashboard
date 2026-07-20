/**
 * Render Types — Shared type definitions for rendering.
 *
 * These types are used by both Preview and Production adapters.
 */

export type RenderNodeType = 'canvas' | 'text' | 'image' | 'group' | 'gradient' | 'rectangle' | 'circle'

export interface RenderNode {
  type: RenderNodeType
  id?: string
  x: number
  y: number
  width: number
  height: number
  style: RenderStyle
  content?: string
  src?: string
  children?: RenderNode[]
  rotation?: number
  opacity?: number
}

export interface RenderStyle {
  fill?: string
  fillOpacity?: number
  stroke?: string
  strokeWidth?: number
  fontFamily?: string
  fontSize?: number
  fontWeight?: number
  textAlign?: 'left' | 'center' | 'right'
  textBaseline?: 'top' | 'middle' | 'bottom'
  lineHeight?: number
  shadow?: string
  borderRadius?: number
  gradient?: {
    type: 'linear' | 'radial'
    stops: Array<{ offset: number; color: string }>
    x1?: number
    y1?: number
    x2?: number
    y2?: number
  }
}

export interface RenderDefinition {
  width: number
  height: number
  root: RenderNode
  metadata: {
    templateId: string
    layout: string
    theme: string
    brandName: string
    slideCount: number
    timestamp: string
  }
}
