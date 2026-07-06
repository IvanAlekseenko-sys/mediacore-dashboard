'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { API_URL } from '@/lib/config'
import { fetchJson } from '@/lib/fetch'
import { StatusBadge, Button } from '@/components/ui'
import { formatRelative } from '@/lib/utils'

interface Slide { type: string; text: string; emphasis?: string; support?: string }
interface ContentData { id: string; brand_id: string; type: string; status: string; title: string | null; body: string | null; metadata: any; review_notes: string | null; rejection_reason: string | null; version: number; generated_at: string; reviewed_at: string | null; created_at: string; updated_at: string }

const STATUS_STEPS = [
  { key: 'generated', label: 'Generated', icon: '✅' },
  { key: 'assets', label: 'Assets', icon: '✅' },
  { key: 'rendering', label: 'Rendering', icon: '✅' },
  { key: 'qa', label: 'QA', icon: '✅' },
  { key: 'review', label: 'Review', icon: '🔵' },
  { key: 'publishing', label: 'Publishing', icon: '⏳' },
]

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
  const [copied, setCopied] = useState(false)
  const [showRejectModal, setShowRejectModal] = useState(false)
  const [showRevisionModal, setShowRevisionModal] = useState(false)
  const [rejectionReason, setRejectionReason] = useState('')
  const [revisionNotes, setRevisionNotes] = useState('')
  const [showMetadata, setShowMetadata] = useState(true)

  useEffect(() => {
    const f = async () => {
      try {
        const [c, b, v] = await Promise.all([
          fetchJson<{ data?: ContentData }>(`${API_URL}/api/content/${contentId}`),
          fetchJson<{ data?: any }>(`${API_URL}/api/brands/${brandId}`),
          fetchJson<{ data?: any[] }>(`${API_URL}/api/content/${contentId}/versions`),
        ])
        setContent(c.data); setBrand(b.data); setBody(c.data?.body || ''); setTitle(c.data?.title || ''); setVersions(v.data || [])
      } catch (e) { console.error(e) } finally { setLoading(false) }
    }
    f()
  }, [contentId, brandId])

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

  const save = async () => { setSaving(true); try { await fetch(`${API_URL}/api/content/${contentId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title, body }) }) } finally { setSaving(false) } }
  const approve = async () => { await fetch(`${API_URL}/api/content/${contentId}/approve`, { method: 'POST' }); router.push(`/projects/${brandId}/content?status=approved`) }
  const reject = async () => { await fetch(`${API_URL}/api/content/${contentId}/reject`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ reason: rejectionReason }) }); setShowRejectModal(false); router.push(`/projects/${brandId}/content?status=rejected`) }
  const requestRevision = async () => { await fetch(`${API_URL}/api/content/${contentId}/revision`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ notes: revisionNotes }) }); setShowRevisionModal(false) }
  const regenerate = async () => { await fetch(`${API_URL}/api/content/${contentId}/regenerate`, { method: 'POST' }); router.refresh() }

  const copyToClipboard = (text: string) => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000) }
  const copyCaption = (noHashtags = false) => { let t = body; if (noHashtags) { const i = body.lastIndexOf('#'); if (i > 0) t = body.substring(0, i).trim() } copyToClipboard(t) }
  const copyHashtags = () => copyToClipboard((content?.metadata?.hashtags || []).map((t: string) => `#${t}`).join(' '))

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
  const workflowStep = content?.status === 'pending_review' ? 'review' : content?.status === 'approved' ? 'publishing' : 'generated'

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-500">Loading...</div>
  if (!content) return <div className="flex items-center justify-center h-64 text-gray-500">Content not found</div>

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
              <span className="text-[11px] text-slate-400">v{content.version || 1}</span>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save'}</Button>
          <Button onClick={regenerate} className="bg-purple-100 text-purple-700 hover:bg-purple-200">Regenerate</Button>
          {content.status === 'pending_review' && (
            <>
              <Button onClick={() => setShowRevisionModal(true)} className="bg-amber-100 text-amber-700 hover:bg-amber-200">Revision</Button>
              <Button onClick={() => setShowRejectModal(true)} className="bg-red-100 text-red-700 hover:bg-red-200">Reject</Button>
              <Button onClick={approve}>Approve</Button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-3">
          {/* Content ID + Meta */}
          <div className="bg-white rounded-xl border p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] text-slate-400 uppercase tracking-wider">Content ID</span>
              <button onClick={() => navigator.clipboard.writeText(content.id)} className="text-[11px] text-indigo-600 hover:text-indigo-700">{copied ? '✓ Copied' : '📋 Copy'}</button>
            </div>
            <div className="text-[12px] font-mono text-slate-600">{content.id}</div>
          </div>

          {/* Generation Info */}
          <div className="bg-white rounded-xl border p-3">
            <button onClick={() => setShowMetadata(!showMetadata)} className="w-full flex items-center justify-between">
              <span className="text-[12px] font-semibold text-slate-700">Generation Info</span>
              <span className="text-[11px] text-slate-400">{showMetadata ? '▲' : '▼'}</span>
            </button>
            {showMetadata && (
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 mt-3 text-[11px]">
                <div><span className="text-slate-400">Provider</span><div className="font-medium">{aiProvider || '—'}</div></div>
                <div><span className="text-slate-400">Model</span><div className="font-medium">{aiModel || '—'}</div></div>
                <div><span className="text-slate-400">Category</span><div className="font-medium">{category || '—'}</div></div>
                <div><span className="text-slate-400">Country</span><div className="font-medium">{countryFlag} {country}</div></div>
                <div><span className="text-slate-400">Input Tokens</span><div className="font-medium">{tokens.input || '—'}</div></div>
                <div><span className="text-slate-400">Output Tokens</span><div className="font-medium">{tokens.output || '—'}</div></div>
                <div><span className="text-slate-400">Total Tokens</span><div className="font-medium">{(tokens.input || 0) + (tokens.output || 0)}</div></div>
                <div><span className="text-slate-400">Version</span><div className="font-medium">v{content.version || 1}</div></div>
                <div className="col-span-2"><span className="text-slate-400">Created</span><div className="font-medium">{new Date(content.created_at).toLocaleString()}</div></div>
              </div>
            )}
          </div>

          {/* Workflow Status */}
          <div className="bg-white rounded-xl border p-3">
            <span className="text-[12px] font-semibold text-slate-700">Workflow</span>
            <div className="flex items-center gap-1 mt-2 overflow-x-auto">
              {STATUS_STEPS.map((step, i) => {
                const isComplete = STATUS_STEPS.findIndex(s => s.key === workflowStep) > i
                const isCurrent = step.key === workflowStep
                return (
                  <div key={step.key} className={`flex items-center gap-1 px-2 py-1 rounded text-[10px] whitespace-nowrap ${isCurrent ? 'bg-indigo-100 text-indigo-700 font-medium' : isComplete ? 'bg-green-50 text-green-700' : 'bg-slate-50 text-slate-400'}`}>
                    <span>{isComplete ? '✅' : isCurrent ? '🔵' : '⬜'}</span>
                    <span>{step.label}</span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Hashtags */}
          {hashtags.length > 0 && (
            <div className="bg-white rounded-xl border p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[12px] font-semibold text-slate-700">Hashtags ({hashtags.length})</span>
                <div className="flex gap-1">
                  <button onClick={() => copyHashtags()} className="text-[10px] px-2 py-0.5 bg-slate-100 rounded hover:bg-slate-200">Copy All</button>
                  <button onClick={() => copyCaption(true)} className="text-[10px] px-2 py-0.5 bg-slate-100 rounded hover:bg-slate-200">Copy w/o Tags</button>
                </div>
              </div>
              <div className="flex flex-wrap gap-1">
                {hashtags.map((tag, i) => (
                  <span key={i} className="px-1.5 py-0.5 text-[10px] bg-slate-100 text-slate-600 rounded">#{tag}</span>
                ))}
              </div>
            </div>
          )}

          {/* Version Info */}
          <div className="bg-white rounded-xl border p-3">
            <span className="text-[12px] font-semibold text-slate-700">Versions</span>
            <div className="mt-2 space-y-1">
              {versions.slice(0, 3).map((v) => (
                <div key={v.id} className="flex items-center justify-between text-[11px] py-1 border-b border-slate-50 last:border-0">
                  <span className="text-slate-600">v{v.version} — {new Date(v.created_at).toLocaleString()}</span>
                  <span className="text-slate-400">{v.created_by}</span>
                </div>
              ))}
              {versions.length === 0 && <div className="text-[11px] text-slate-400">No version history</div>}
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
                  <span className="text-[12px] font-semibold text-slate-700">{headline || 'Carousel Preview'}</span>
                </div>
                <span className="text-[11px] text-slate-400">{activeSlide + 1} / {slides.length}</span>
              </div>
              {/* Preview Area */}
              <div className="aspect-[4/5] relative bg-[#0d1b2a] overflow-hidden">
                {imageUrls[activeSlide] ? (
                  <img src={imageUrls[activeSlide]} alt="" className="absolute inset-0 w-full h-full object-cover" />
                ) : imageUrls[0] ? (
                  <img src={imageUrls[0]} alt="" className="absolute inset-0 w-full h-full object-cover" />
                ) : null}
                {/* Gradient overlays */}
                <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0) 350px, rgba(0,0,0,0) 850px, rgba(0,0,0,0.85) 100%)' }} />
                <div className="absolute inset-x-0" style={{ top: '26%', height: '37%', background: 'rgba(0,0,0,0.25)' }} />
                {/* Branding */}
                <div className="absolute top-[48px] left-[60px] flex items-center gap-2 opacity-80">
                  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="1.5"><circle cx="14" cy="14" r="12" /><ellipse cx="14" cy="14" rx="12" ry="3" /><ellipse cx="14" cy="14" rx="4" ry="12" /></svg>
                  <span className="text-white text-[15px] font-bold tracking-wide" style={{ fontFamily: 'Montserrat, sans-serif' }}>DAILY GLOBE FACTS</span>
                </div>
                {/* Content */}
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
                <div className="absolute bottom-[60px] right-[60px] text-white/35" style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '14px' }}>{activeSlide + 1}/{slides.length}</div>
              </div>
              {/* Slide Nav */}
              <div className="p-2 flex gap-1.5">
                {slides.map((s, i) => (
                  <button key={i} onClick={() => setActiveSlide(i)} className={`flex-1 py-1.5 text-[10px] rounded-lg transition-colors ${i === activeSlide ? 'bg-indigo-100 text-indigo-700 font-medium' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>
                    {s.type === 'intro' ? '🟢 Intro' : s.type === 'cta' ? '🟣 CTA' : '🔵 Fact'}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border p-12 text-center text-slate-400">No slides generated</div>
          )}

          {/* Caption */}
          <div className="bg-white rounded-xl border p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[12px] font-semibold text-slate-700">Caption</span>
              <div className="flex gap-1">
                <button onClick={() => copyCaption(false)} className="text-[10px] px-2 py-0.5 bg-slate-100 rounded hover:bg-slate-200">Copy All</button>
                <button onClick={() => copyCaption(true)} className="text-[10px] px-2 py-0.5 bg-slate-100 rounded hover:bg-slate-200">Copy w/o Tags</button>
              </div>
            </div>
            <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={8} className="w-full px-3 py-2 border rounded-lg text-[13px] leading-relaxed resize-none focus:ring-2 focus:ring-indigo-500" />
            <div className="flex items-center justify-between mt-2 text-[10px] text-slate-400">
              <span>{body.length} / 2200 chars</span>
              <span>{hashtags.length} hashtags</span>
              <span>{body.split(/\s+/).filter(Boolean).length} words</span>
            </div>
          </div>
        </div>
      </div>

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-medium mb-4">Reject Content</h3>
            <textarea value={rejectionReason} onChange={(e) => setRejectionReason(e.target.value)} placeholder="Reason for rejection..." rows={4} className="w-full px-3 py-2 border rounded-lg text-sm" />
            <div className="flex justify-end gap-2 mt-4">
              <button onClick={() => setShowRejectModal(false)} className="px-4 py-2 text-sm bg-gray-100 rounded-lg">Cancel</button>
              <button onClick={reject} className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg">Reject</button>
            </div>
          </div>
        </div>
      )}

      {/* Revision Modal */}
      {showRevisionModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-medium mb-4">Request Revision</h3>
            <textarea value={revisionNotes} onChange={(e) => setRevisionNotes(e.target.value)} placeholder="Feedback for revision..." rows={4} className="w-full px-3 py-2 border rounded-lg text-sm" />
            <div className="flex justify-end gap-2 mt-4">
              <button onClick={() => setShowRevisionModal(false)} className="px-4 py-2 text-sm bg-gray-100 rounded-lg">Cancel</button>
              <button onClick={requestRevision} className="px-4 py-2 text-sm bg-amber-600 text-white rounded-lg">Request Revision</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
