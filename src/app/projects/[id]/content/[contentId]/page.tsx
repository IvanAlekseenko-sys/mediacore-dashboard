'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { API_URL } from '@/lib/config'
import { apiRequest } from '@/lib/api-client'
import { fetchJson } from '@/lib/fetch'
import { StatusBadge, Button } from '@/components/ui'
import { formatRelative } from '@/lib/utils'
import { t } from '@/lib/i18n'

interface Slide { type: string; text: string; emphasis?: string; support?: string }
interface ContentData { id: string; brand_id: string; type: string; status: string; title: string | null; body: string | null; metadata: any; review_notes: string | null; rejection_reason: string | null; version: number; generated_at: string; reviewed_at: string | null; created_at: string; updated_at: string }

const STATUS_STEPS = [
  { key: 'generated', labelKey: 'content.generated', icon: '✅' },
  { key: 'assets', labelKey: 'content.assets', icon: '✅' },
  { key: 'review', labelKey: 'content.review', icon: '🔵' },
  { key: 'rendering', labelKey: 'content.rendering', icon: '⏳' },
  { key: 'qa', labelKey: 'content.qa', icon: '⏳' },
  { key: 'publishing', labelKey: 'content.publishing', icon: '⏳' },
]

const PROVIDER_NAMES: Record<string, string> = { openai: '🤖 OpenAI', anthropic: '🧠 Anthropic', google: '🔮 Google' }

function formatModel(model: string): string {
  if (!model) return '—'
  return model.replace(/-\d{4}-\d{2}-\d{2}/, '').replace('gpt-', 'GPT-').replace('dall-e-', 'DALL-E ')
}

function shortId(id: string): string { return `#${id.substring(0, 8)}` }

function estimateReadingTime(text: string): string {
  const words = text.split(/\s+/).filter(Boolean).length
  const sec = Math.ceil(words / 3.8)
  return sec < 60 ? `${sec}s` : `${Math.ceil(sec / 60)}m`
}

function calcCost(input: number, output: number): string {
  const cost = (input * 0.75 + output * 4.50) / 1_000_000
  return `$${cost.toFixed(4)}`
}

export default function ContentEditor() {
  const params = useParams()
  const router = useRouter()
  const brandId = params.id as string
  const contentId = params.contentId as string

  const [content, setContent] = useState<ContentData | null>(null)
  const [brand, setBrand] = useState<any>(null)
  const [versions, setVersions] = useState<any[]>([])
  const [body, setBody] = useState('')
  const [title, setTitle] = useState('')
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [activeSlide, setActiveSlide] = useState(0)
  const [copied, setCopied] = useState<string | null>(null)
  const [showRejectModal, setShowRejectModal] = useState(false)
  const [showRevisionModal, setShowRevisionModal] = useState(false)
  const [rejectionReason, setRejectionReason] = useState('')
  const [revisionNotes, setRevisionNotes] = useState('')
  const [rendering, setRendering] = useState(false)
  const [renderResult, setRenderResult] = useState<any>(null)

  useEffect(() => {
    const f = async () => {
      console.info('[Review] Loading content for', contentId)
      try {
        const [c, b, v] = await Promise.all([
          fetchJson<{ data?: ContentData }>(`${API_URL}/api/content/${contentId}`),
          fetchJson<{ data?: any }>(`${API_URL}/api/brands/${brandId}`),
          fetchJson<{ data?: any[] }>(`${API_URL}/api/content/${contentId}/versions`),
        ])
        console.info('[Review] Content loaded:', {
          aiModel: c.data?.metadata?.aiModel,
          brandName: b.data?.name,
          hasSlides: !!c.data?.metadata?.slides,
        })
        setContent(c.data); setBrand(b.data); setBody(c.data?.body || ''); setTitle(c.data?.title || ''); setVersions(v.data || [])
        setRenderResult(c.data?.metadata?.render || null)
      } catch (e) { console.error(e) } finally { setLoading(false) }
    }
    f()
  }, [contentId, brandId])

  const renderCarousel = async () => {
    console.info('[Review] renderCarousel called')
    setRendering(true)
    try {
      // Use the new Rendering Platform via /definition endpoint
      console.info('[Review] Calling /definition endpoint')
      const definitionResult = await fetchJson<{ data?: any }>(`${API_URL}/api/render/${contentId}/definition`, { method: 'POST' })
      console.info('[Review] /definition response:', definitionResult.data?.metadata?.brandName)

      if (definitionResult.data) {
        setRenderResult({
          status: 'completed',
          rendered_at: new Date().toISOString(),
          definition: definitionResult.data,
          rendered_images: [],
        })
      }

      const c = await fetchJson<{ data?: ContentData }>(`${API_URL}/api/content/${contentId}`)
      setContent(c.data)
    } catch (e) {
      console.error('[Review] Render failed:', e)
    } finally {
      setRendering(false)
    }
  }

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') setActiveSlide(s => Math.max(0, s - 1))
      if (e.key === 'ArrowRight') setActiveSlide(s => Math.min((content?.metadata?.slides?.length || 1) - 1, s + 1))
      if (e.ctrlKey && e.key === 'Enter') { e.preventDefault(); approve() }
      if (e.key === 'Escape') { setShowRejectModal(false); setShowRevisionModal(false) }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [content])

  const save = async () => { setSaving(true); try { await apiRequest(`/api/content/${contentId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title, body }) }) } finally { setSaving(false) } }
  const approve = async () => { await apiRequest(`/api/content/${contentId}/approve`, { method: 'POST' }); router.push(`/projects/${brandId}/content?status=approved`) }
  const reject = async () => { await apiRequest(`/api/content/${contentId}/reject`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ reason: rejectionReason }) }); setShowRejectModal(false); router.push(`/projects/${brandId}/content?status=rejected`) }
  const requestRevision = async () => { await apiRequest(`/api/content/${contentId}/revision`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ notes: revisionNotes }) }); setShowRevisionModal(false) }
  const regenerate = async () => { await apiRequest(`/api/content/${contentId}/regenerate`, { method: 'POST' }); router.refresh() }

  const copy = (text: string, label: string) => { navigator.clipboard.writeText(text); setCopied(label); setTimeout(() => setCopied(null), 2000) }
  const copyCaption = (noHashtags = false) => { let t = body; if (noHashtags) { const i = body.lastIndexOf('#'); if (i > 0) t = body.substring(0, i).trim() } copy(t, 'Caption') }
  const copyHashtags = () => copy((content?.metadata?.hashtags || []).map((t: string) => `#${t}`).join(' '), 'Hashtags')

  const slides: Slide[] = content?.metadata?.slides || []
  const country = content?.metadata?.country || ''
  const countryFlag = content?.metadata?.countryFlag || ''
  const category = content?.metadata?.category || ''
  const hashtags: string[] = content?.metadata?.hashtags || []
  const headline = content?.metadata?.headline || content?.title || ''
  const imageUrls: string[] = content?.metadata?.imageUrls || []
  const aiProvider = content?.metadata?.aiProvider || ''
  const aiModel = content?.metadata?.aiModel || ''
  const tokens = content?.metadata?.tokens || {}
  const batchId = content?.metadata?.batchId || null
  const workflowStep = content?.status === 'pending_review' ? 'review' : content?.status === 'approved' ? 'publishing' : 'generated'
  const wordCount = body.split(/\s+/).filter(Boolean).length
  const charCount = body.length

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-500">{t('common.loading')}</div>
  if (!content) return <div className="flex items-center justify-center h-64 text-gray-500">{t('content.contentNotFound')}</div>

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href={`/projects/${brandId}/content`} className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200">←</Link>
          <div>
            <div className="text-[12px] text-slate-400">{brand?.name}</div>
            <div className="flex items-center gap-2 mt-0.5">
              <StatusBadge status={content.status} />
              <span className="text-[11px] text-slate-400">{t('common.version', { version: content.version || 1 })}</span>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={save} disabled={saving} title="Save edits to the caption text">
            {saving ? t('common.saving') : t('common.save')}
          </Button>
          {content.status === 'pending_review' && (
            <>
              <div className="w-px bg-slate-200" />
              <Button onClick={() => setShowRevisionModal(true)} className="bg-amber-100 text-amber-700 hover:bg-amber-200" title="Send content back to AI with revision notes">
                Request Changes
              </Button>
              <Button onClick={() => setShowRejectModal(true)} className="bg-red-100 text-red-700 hover:bg-red-200" title="Reject this content">
                {t('common.reject')}
              </Button>
              <Button onClick={approve} title="Approve content for publishing">
                {t('common.approve')}
              </Button>
            </>
          )}
          <div className="w-px bg-slate-200" />
          <Button onClick={regenerate} className="bg-purple-100 text-purple-700 hover:bg-purple-200" title="Re-generate this content using AI">
            {t('common.regenerate')}
          </Button>
          <Button onClick={renderCarousel} disabled={rendering} className="bg-blue-100 text-blue-700 hover:bg-blue-200" title="Render carousel preview">
            {rendering ? `⏳ ${t('common.rendering')}` : `🎨 ${t('common.render')}`}
          </Button>
          <div className="w-px bg-slate-200" />
          <Button onClick={() => { if (confirm(t('confirmDialogs.deleteContent'))) { apiRequest(`/api/content/${contentId}`, { method: 'DELETE' }); router.push(`/projects/${brandId}/content`) } }} className="bg-red-100 text-red-700 hover:bg-red-200" title="Delete this content permanently">
            {t('common.delete')}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-3">
          {/* Content Identity */}
          <div className="bg-white rounded-xl border p-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-400 uppercase tracking-wider">{t('content.contentType')}</span>
              <button onClick={() => copy(content.id, 'ID')} className="text-[10px] px-2 py-0.5 bg-slate-100 rounded hover:bg-slate-200 transition-colors">
                {copied === 'ID' ? `✓ ${t('common.copied')}` : `📋 ${t('common.copy')}`}
              </button>
            </div>
            <div className="text-[14px] font-semibold text-slate-800 mt-1">{shortId(content.id)}</div>
            <div className="text-[10px] font-mono text-slate-400 mt-0.5">{content.id}</div>
          </div>

          {/* Batch Info */}
          {batchId && (
            <div className="bg-white rounded-xl border p-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-slate-400 uppercase tracking-wider">{t('content.batch')}</span>
                <button onClick={() => copy(batchId, 'Batch')} className="text-[10px] px-2 py-0.5 bg-slate-100 rounded hover:bg-slate-200">
                  {copied === 'Batch' ? `✓ ${t('common.copied')}` : '📋'}
                </button>
              </div>
              <div className="text-[12px] font-medium text-slate-700 mt-1">{batchId.substring(0, 8)}...</div>
            </div>
          )}

          {/* AI Generation Info */}
          <div className="bg-white rounded-xl border p-3 space-y-2">
            <span className="text-[12px] font-semibold text-slate-700">{t('content.aiGeneration')}</span>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[11px]">
              <div><span className="text-slate-400">{t('content.provider')}</span><div className="font-medium">{PROVIDER_NAMES[aiProvider] || aiProvider || '—'}</div></div>
              <div><span className="text-slate-400">{t('content.model')}</span><div className="font-medium">{formatModel(aiModel)}</div></div>
              <div><span className="text-slate-400">{t('content.inputTokens')}</span><div className="font-medium">{tokens.input?.toLocaleString() || '—'}</div></div>
              <div><span className="text-slate-400">{t('content.outputTokens')}</span><div className="font-medium">{tokens.output?.toLocaleString() || '—'}</div></div>
              <div><span className="text-slate-400">{t('content.totalTokens')}</span><div className="font-medium">{((tokens.input || 0) + (tokens.output || 0)).toLocaleString()}</div></div>
              <div><span className="text-slate-400">{t('content.cost')}</span><div className="font-medium text-emerald-600">{calcCost(tokens.input || 0, tokens.output || 0)}</div></div>
              <div><span className="text-slate-400">{t('content.category')}</span><div className="font-medium">{category || '—'}</div></div>
              <div><span className="text-slate-400">{t('content.country')}</span><div className="font-medium">{countryFlag} {country}</div></div>
            </div>
          </div>

          {/* Workflow Status */}
          <div className="bg-white rounded-xl border p-3">
            <span className="text-[12px] font-semibold text-slate-700">{t('content.workflow')}</span>
            <div className="flex flex-wrap items-center gap-1 mt-2">
              {STATUS_STEPS.map((step, i) => {
                const isComplete = STATUS_STEPS.findIndex(s => s.key === workflowStep) > i
                const isCurrent = step.key === workflowStep
                const isFailed = step.key === 'publishing' && content.status === 'failed'
                return (
                  <div key={step.key} className={`flex items-center gap-1 px-2 py-1 rounded text-[10px] whitespace-nowrap ${isFailed ? 'bg-red-50 text-red-700' : isCurrent ? 'bg-indigo-100 text-indigo-700 font-medium' : isComplete ? 'bg-green-50 text-green-700' : 'bg-slate-50 text-slate-400'}`}>
                    <span>{isFailed ? '🔴' : isComplete ? '✅' : isCurrent ? '🔵' : '⬜'}</span>
                    <span>{t(step.labelKey)}</span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Editorial Stats */}
          <div className="bg-white rounded-xl border p-3">
            <span className="text-[12px] font-semibold text-slate-700">{t('content.editorial')}</span>
            <div className="grid grid-cols-3 gap-2 mt-2 text-center">
              <div className="p-2 bg-slate-50 rounded-lg">
                <div className="text-[14px] font-bold text-slate-800">{charCount}</div>
                <div className="text-[10px] text-slate-400">{t('content.charactersCount')}</div>
              </div>
              <div className="p-2 bg-slate-50 rounded-lg">
                <div className="text-[14px] font-bold text-slate-800">{wordCount}</div>
                <div className="text-[10px] text-slate-400">{t('content.wordsCount')}</div>
              </div>
              <div className="p-2 bg-slate-50 rounded-lg">
                <div className="text-[14px] font-bold text-slate-800">{estimateReadingTime(body)}</div>
                <div className="text-[10px] text-slate-400">{t('content.readingTime')}</div>
              </div>
            </div>
            <div className="mt-2 flex items-center gap-2 text-[11px]">
              <span className={`${charCount > 2200 ? 'text-red-500 font-medium' : 'text-slate-500'}`}>{t('content.charsLimit', { count: charCount })}</span>
              <span className="text-slate-300">·</span>
              <span className="text-slate-500">{t('content.hashtagsCount', { count: hashtags.length })}</span>
            </div>
          </div>

          {/* Render Status */}
          <div className="bg-white rounded-xl border p-3">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold text-slate-700">{t('content.productionRender')}</span>
              {renderResult ? (
                <span className="text-[10px] px-2 py-0.5 bg-green-100 text-green-700 rounded">✅ {t('content.rendered')}</span>
              ) : (
                <span className="text-[10px] px-2 py-0.5 bg-slate-100 text-slate-500 rounded">{t('content.notRendered')}</span>
              )}
            </div>
            {renderResult ? (
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 mt-2 text-[11px]">
                <div><span className="text-slate-400">Resolution</span><div className="font-medium">{renderResult.resolution?.width}×{renderResult.resolution?.height}</div></div>
                <div><span className="text-slate-400">Duration</span><div className="font-medium">{renderResult.duration_ms}ms</div></div>
                <div><span className="text-slate-400">Slides</span><div className="font-medium">{renderResult.slide_count}</div></div>
                <div><span className="text-slate-400">Renderer</span><div className="font-medium text-[10px]">{renderResult.renderer || 'v1.0'}</div></div>
              </div>
            ) : (
              <div className="mt-2 text-[11px] text-slate-400">{t('content.renderClickHint')}</div>
            )}
          </div>

          {/* Version History */}
          <div className="bg-white rounded-xl border p-3">
            <span className="text-[12px] font-semibold text-slate-700">{t('content.versions')}</span>
            <div className="mt-2 space-y-1">
              {versions.slice(0, 5).map((v) => (
                <div key={v.id} className="flex items-center justify-between text-[11px] py-1.5 border-b border-slate-50 last:border-0">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-medium text-slate-600">{v.version}</span>
                    <div>
                      <div className="font-medium text-slate-700">v{v.version}</div>
                      <div className="text-[10px] text-slate-400">{new Date(v.created_at).toLocaleString()}</div>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400">{v.created_by || 'system'}</span>
                </div>
              ))}
              {versions.length === 0 && <div className="text-[11px] text-slate-400">{t('common.noVersionHistory')}</div>}
            </div>
          </div>

          {/* Hashtags */}
          {hashtags.length > 0 && (
            <div className="bg-white rounded-xl border p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[12px] font-semibold text-slate-700">{t('content.hashtags', { count: hashtags.length })}</span>
                <div className="flex gap-1">
                  <button onClick={() => copyHashtags()} className="text-[10px] px-2 py-0.5 bg-slate-100 rounded hover:bg-slate-200">{copied === 'Hashtags' ? `✓ ${t('common.copied')}` : t('content.copyAll')}</button>
                </div>
              </div>
              <div className="flex flex-wrap gap-1">
                {hashtags.map((tag, i) => (
                  <span key={i} className="px-1.5 py-0.5 text-[10px] bg-slate-100 text-slate-600 rounded cursor-pointer hover:bg-slate-200" onClick={() => copy(`#${tag}`, `tag-${i}`)}>
                    #{tag} {copied === `tag-${i}` && '✓'}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Quick Links */}
          <div className="bg-white rounded-xl border p-3">
            <span className="text-[12px] font-semibold text-slate-700">{t('content.quickLinks')}</span>
            <div className="grid grid-cols-2 gap-1.5 mt-2">
              {[
                { label: t('content.promptCenter'), href: `/projects/${brandId}/prompts` },
                { label: t('content.aiConfiguration'), href: `/projects/${brandId}/ai-config` },
                { label: t('content.assetCenter'), href: `/projects/${brandId}/assets` },
                { label: t('content.missionControl'), href: `/` },
              ].map(link => (
                <Link key={link.href} href={link.href} className="text-[11px] px-2 py-1.5 bg-slate-50 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors">{link.label}</Link>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column — Preview + Caption */}
        <div className="lg:col-span-3 space-y-3">
          {/* Slide Preview */}
          {slides.length > 0 ? (
            <div className="bg-white rounded-xl border overflow-hidden">
              <div className="px-4 py-2 border-b flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {countryFlag && <span className="text-lg">{countryFlag}</span>}
                  <span className="text-[12px] font-semibold text-slate-700">{headline || t('content.carouselPreview')}</span>
                  {renderResult?.rendered_images && (
                    <span className="text-[10px] px-2 py-0.5 bg-green-100 text-green-700 rounded">{t('content.productionLabel')}</span>
                  )}
                </div>
                <span className="text-[11px] text-slate-400">{activeSlide + 1} / {slides.length}</span>
              </div>
              <div className="aspect-[4/5] relative bg-[#0d1b2a] overflow-hidden">
                {renderResult?.rendered_images?.[activeSlide] ? (
                  <img src={renderResult.rendered_images[activeSlide]} alt={`Rendered slide ${activeSlide + 1}`} className="absolute inset-0 w-full h-full object-contain" />
                ) : imageUrls[activeSlide] ? (
                  <img src={imageUrls[activeSlide]} alt="" className="absolute inset-0 w-full h-full object-cover" />
                ) : imageUrls[0] ? (
                  <img src={imageUrls[0]} alt="" className="absolute inset-0 w-full h-full object-cover" />
                ) : null}
                {!renderResult?.rendered_images?.[activeSlide] && (
                  <>
                    <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0) 350px, rgba(0,0,0,0) 850px, rgba(0,0,0,0.85) 100%)' }} />
                    <div className="absolute inset-x-0" style={{ top: '26%', height: '37%', background: 'rgba(0,0,0,0.25)' }} />
                    <div className="absolute top-[48px] left-[60px] flex items-center gap-2 opacity-80">
                      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="1.5"><circle cx="14" cy="14" r="12" /><ellipse cx="14" cy="14" rx="12" ry="3" /><ellipse cx="14" cy="14" rx="4" ry="12" /></svg>
                      <span className="text-white text-[15px] font-bold tracking-wide" style={{ fontFamily: 'Montserrat, sans-serif' }}>{brand?.name || 'MediaCore'}</span>
                    </div>
                  </>
                )}
                {!renderResult?.rendered_images?.[activeSlide] && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center px-[60px]">
                    {slides[activeSlide]?.type === 'intro' ? (
                      <>
                        <div className="text-white text-center" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: 'clamp(24px, 5vw, 42px)', lineHeight: 1.15, maxWidth: '85%' }}>{(slides[activeSlide].text || '').toUpperCase()}</div>
                        {slides[activeSlide]?.emphasis && <div className="mt-4 text-white/70 text-center" style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '14px' }}>{slides[activeSlide].emphasis.toUpperCase()}</div>}
                        <div className="absolute bottom-[80px] text-white/45 text-center" style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '12px' }}>SWIPE FOR MORE →</div>
                      </>
                    ) : slides[activeSlide]?.type === 'cta' ? (
                      <div className="absolute inset-x-0 flex flex-col items-center justify-center" style={{ top: '25%', height: '50%', background: 'rgba(0,0,0,0.6)' }}>
                        <div className="text-white/70 text-center" style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '16px' }}>DISCOVER MORE HIDDEN PLACES</div>
                        <div className="text-white text-center mt-3" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: '36px' }}>FOLLOW</div>
                        <div className="text-center mt-3" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: '30px', color: '#4FC3F7' }}>DAILY GLOBE FACTS</div>
                        <div className="text-white/50 text-center mt-3" style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '13px' }}>NEW EXTRAORDINARY PLACES EVERY DAY</div>
                      </div>
                    ) : (
                      <>
                        <div className="text-white text-center" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: 'clamp(20px, 4vw, 38px)', lineHeight: 1.15, maxWidth: '85%' }}>{(slides[activeSlide]?.emphasis || slides[activeSlide]?.text || '').toUpperCase()}</div>
                        {slides[activeSlide]?.support && <div className="mt-4 text-white/80 text-center" style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '14px', lineHeight: 1.4, maxWidth: '80%' }}>{slides[activeSlide].support}</div>}
                      </>
                    )}
                  </div>
                )}
                <div className="absolute bottom-[60px] right-[60px] text-white/35" style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '14px' }}>{activeSlide + 1}/{slides.length}</div>
              </div>
              <div className="p-2 flex gap-1.5">
                {slides.map((s, i) => (
                  <button key={i} onClick={() => setActiveSlide(i)} className={`flex-1 py-1.5 text-[10px] rounded-lg transition-colors ${i === activeSlide ? 'bg-indigo-100 text-indigo-700 font-medium' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>
                    {s.type === 'intro' ? '🟢 Intro' : s.type === 'cta' ? '🟣 CTA' : '🔵 Fact'}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border p-12 text-center text-slate-400">{t('content.noSlidesGenerated')}</div>
          )}

          {/* Caption */}
          <div className="bg-white rounded-xl border p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[12px] font-semibold text-slate-700">{t('content.caption')}</span>
              <div className="flex gap-1">
                <button onClick={() => copyCaption(false)} className="text-[10px] px-2 py-0.5 bg-slate-100 rounded hover:bg-slate-200">{copied === 'Caption' ? `✓ ${t('common.copied')}` : t('content.copyAll')}</button>
                <button onClick={() => copyCaption(true)} className="text-[10px] px-2 py-0.5 bg-slate-100 rounded hover:bg-slate-200">{copied === 'NoTags' ? `✓ ${t('common.copied')}` : t('content.withoutTags')}</button>
              </div>
            </div>
            <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={8} className="w-full px-3 py-2 border rounded-lg text-[13px] leading-relaxed resize-none focus:ring-2 focus:ring-indigo-500" />
            <div className="flex items-center justify-between mt-2 text-[10px] text-slate-400">
              <span className={`${charCount > 2200 ? 'text-red-500 font-medium' : ''}`}>{charCount}/2200</span>
              <span>{wordCount} words</span>
              <span>{estimateReadingTime(body)} read</span>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-medium mb-4">{t('content.rejectContent')}</h3>
            <textarea value={rejectionReason} onChange={(e) => setRejectionReason(e.target.value)} placeholder={t('content.reasonPlaceholder')} rows={4} className="w-full px-3 py-2 border rounded-lg text-sm" />
            <div className="flex justify-end gap-2 mt-4">
              <button onClick={() => setShowRejectModal(false)} className="px-4 py-2 text-sm bg-gray-100 rounded-lg">{t('common.cancel')}</button>
              <button onClick={reject} className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg">{t('common.reject')}</button>
            </div>
          </div>
        </div>
      )}
      {showRevisionModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-medium mb-4">{t('content.requestRevision')}</h3>
            <textarea value={revisionNotes} onChange={(e) => setRevisionNotes(e.target.value)} placeholder={t('content.feedbackPlaceholder')} rows={4} className="w-full px-3 py-2 border rounded-lg text-sm" />
            <div className="flex justify-end gap-2 mt-4">
              <button onClick={() => setShowRevisionModal(false)} className="px-4 py-2 text-sm bg-gray-100 rounded-lg">{t('common.cancel')}</button>
              <button onClick={requestRevision} className="px-4 py-2 text-sm bg-amber-600 text-white rounded-lg">{t('content.requestRevision')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
