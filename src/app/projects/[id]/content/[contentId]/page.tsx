'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { API_URL, IS_CONFIGURED } from '@/lib/config'
import { fetchJson } from '@/lib/fetch'
import { demoBrands, demoContent } from '@/lib/demo'
import { StatusBadge, Button, DemoBanner } from '@/components/ui'
import { formatRelative } from '@/lib/utils'

interface Slide {
  type: string
  text: string
  emphasis?: string
  support?: string
}

export default function ContentEditor() {
  const params = useParams()
  const router = useRouter()
  const brandId = params.id as string
  const contentId = params.contentId as string

  const [content, setContent] = useState<any>(null)
  const [brand, setBrand] = useState<any>(null)
  const [body, setBody] = useState('')
  const [title, setTitle] = useState('')
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [activeSlide, setActiveSlide] = useState(0)

  useEffect(() => {
    if (!IS_CONFIGURED) {
      const b = demoBrands.find((x) => x.id === brandId)
      const c = demoContent.find((x) => x.id === contentId) || demoContent[0]
      setBrand(b || demoBrands[0])
      setContent(c)
      setBody(c.body)
      setLoading(false)
      return
    }
    const f = async () => {
      try {
        const [c, b] = await Promise.all([
          fetchJson<{ data?: any }>(`${API_URL}/api/content/${contentId}`),
          fetchJson<{ data?: any }>(`${API_URL}/api/brands/${brandId}`),
        ])
        setContent(c.data); setBrand(b.data); setBody(c.data?.body || ''); setTitle(c.data?.title || '')
      } catch (e) { console.error(e) } finally { setLoading(false) }
    }
    f()
  }, [contentId, brandId])

  const save = async () => { setSaving(true); try { await fetch(`${API_URL}/api/content/${contentId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title, body }) }) } finally { setSaving(false) } }
  const approve = async () => { await fetch(`${API_URL}/api/content/${contentId}/approve`, { method: 'POST' }); router.push(`/projects/${brandId}/content`) }

  // Extract structured data from metadata
  const slides: Slide[] = content?.metadata?.slides || []
  const country = content?.metadata?.country || ''
  const countryCode = content?.metadata?.countryCode || ''
  const countryFlag = content?.metadata?.countryFlag || ''
  const category = content?.metadata?.category || ''
  const hashtags: string[] = content?.metadata?.hashtags || []
  const headline = content?.metadata?.headline || content?.title || ''
  const imageUrls: string[] = content?.metadata?.imageUrls || []

  if (loading) return <div className="flex items-center justify-center h-64 text-slate-400 text-[13px]">Loading...</div>

  return (
    <div className="space-y-5 animate-fade-in">
      {!IS_CONFIGURED && <DemoBanner />}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href={`/projects/${brandId}/content`} className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 19l-7-7 7-7" /></svg>
          </Link>
          <div>
            <div className="text-[12px] text-slate-400">{brand?.name || 'Project'}</div>
            <div className="flex items-center gap-2 mt-0.5">
              <StatusBadge status={content?.status || 'draft'} />
              <span className="text-[11px] text-slate-400">{formatRelative(content?.created_at)}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save Draft'}</Button>
          {content?.status === 'pending_review' && (
            <Button onClick={approve}>Approve & Queue</Button>
          )}
        </div>
      </div>

      {/* Structured Content Header */}
      {(country || category) && (
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="flex items-center gap-3">
            {countryFlag && <span className="text-2xl">{countryFlag}</span>}
            <div>
              <div className="flex items-center gap-2">
                {country && <span className="text-[14px] font-semibold text-slate-900">{country}</span>}
                {countryCode && <span className="text-[12px] text-slate-400">({countryCode})</span>}
              </div>
              {category && (
                <span className="inline-block mt-1 px-2 py-0.5 text-[11px] font-medium bg-indigo-50 text-indigo-700 rounded-full">
                  {category}
                </span>
              )}
            </div>
          </div>
          {headline && (
            <div className="mt-3 text-[15px] font-medium text-slate-800">{headline}</div>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 gap-5">
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <div>
              <label className="block text-[12px] font-medium text-slate-600 mb-1.5">Title</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Optional title..." className="w-full px-3 py-2 border border-slate-200 rounded-lg text-[13px] outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow" />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-600 mb-1.5">Caption</label>
              <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={10} className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-[13px] leading-relaxed outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none transition-shadow" />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>{body.length} characters</span>
              {body.length > 2200 && <span className="text-rose-500 font-medium">Exceeds Instagram limit</span>}
            </div>
          </div>

          {/* Hashtags */}
          {hashtags.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <div className="text-[12px] font-medium text-slate-600 mb-2">Hashtags ({hashtags.length})</div>
              <div className="flex flex-wrap gap-1.5">
                {hashtags.map((tag, i) => (
                  <span key={i} className="px-2 py-1 text-[11px] bg-slate-100 text-slate-600 rounded-full">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          {/* Slide Preview */}
          {slides.length > 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between">
                <span className="text-[12px] font-medium text-slate-600">Carousel Slides ({slides.length})</span>
                <span className="text-[11px] text-slate-400">{activeSlide + 1} / {slides.length}</span>
              </div>

              {/* Slide Preview — matches Daily Globe Facts production */}
              <div className="aspect-[4/5] relative overflow-hidden bg-[#0d1b2a]">
                {/* Background Image */}
                {imageUrls[activeSlide] ? (
                  <img src={imageUrls[activeSlide]} alt="" className="absolute inset-0 w-full h-full object-cover" />
                ) : imageUrls[0] ? (
                  <img src={imageUrls[0]} alt="" className="absolute inset-0 w-full h-full object-cover" />
                ) : null}

                {/* Gradient overlays — exact from Daily Globe Facts */}
                <div className="absolute inset-0" style={{
                  background: 'linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0) 350px, rgba(0,0,0,0) 850px, rgba(0,0,0,0.85) 100%)'
                }} />
                <div className="absolute inset-x-0" style={{
                  top: '26%', height: '37%',
                  background: 'rgba(0,0,0,0.25)'
                }} />

                {/* Branding — globe icon + text, top-left (production position) */}
                <div className="absolute top-[48px] left-[60px] flex items-center gap-2" style={{ opacity: 0.8 }}>
                  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="1.5">
                    <circle cx="14" cy="14" r="12" />
                    <ellipse cx="14" cy="14" rx="12" ry="3" />
                    <ellipse cx="14" cy="14" rx="4" ry="12" />
                  </svg>
                  <span className="text-white text-[15px] font-bold tracking-wide" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                    DAILY GLOBE FACTS
                  </span>
                </div>

                {/* Slide content — centered, matching production layout */}
                <div className="absolute inset-0 flex flex-col items-center justify-center px-[60px]">
                  {slides[activeSlide]?.type === 'intro' ? (
                    <>
                      {/* Intro: headline centered, location below */}
                      <div className="text-white text-center" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: 'clamp(24px, 5vw, 42px)', lineHeight: 1.15, maxWidth: '85%' }}>
                        {(slides[activeSlide].text || '').toUpperCase()}
                      </div>
                      {slides[activeSlide]?.emphasis && (
                        <div className="mt-4 text-white/70 text-center" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 400, fontSize: '14px' }}>
                          {(slides[activeSlide].emphasis || '').toUpperCase()}
                        </div>
                      )}
                      <div className="absolute bottom-[80px] text-white/45 text-center" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 400, fontSize: '12px' }}>
                        SWIPE FOR MORE →
                      </div>
                    </>
                  ) : slides[activeSlide]?.type === 'cta' ? (
                    /* CTA slide — semi-transparent band + text stack */
                    <>
                      <div className="absolute inset-x-0 flex flex-col items-center justify-center" style={{ top: '25%', height: '50%', background: 'rgba(0,0,0,0.6)' }}>
                        <div className="text-white/70 text-center" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 400, fontSize: '16px' }}>
                          DISCOVER MORE HIDDEN PLACES
                        </div>
                        <div className="text-white text-center mt-3" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: '36px' }}>
                          FOLLOW
                        </div>
                        <div className="text-center mt-3" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: '30px', color: '#4FC3F7' }}>
                          DAILY GLOBE FACTS
                        </div>
                        <div className="text-white/50 text-center mt-3" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 400, fontSize: '13px' }}>
                          NEW EXTRAORDINARY PLACES EVERY DAY
                        </div>
                      </div>
                    </>
                  ) : (
                    /* Fact slide — emphasis centered, support below */
                    <>
                      <div className="text-white text-center" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: 'clamp(20px, 4vw, 38px)', lineHeight: 1.15, maxWidth: '85%' }}>
                        {(slides[activeSlide]?.emphasis || slides[activeSlide]?.text || '').toUpperCase()}
                      </div>
                      {slides[activeSlide]?.support && (
                        <div className="mt-4 text-white/80 text-center" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 400, fontSize: '14px', lineHeight: 1.4, maxWidth: '80%' }}>
                          {slides[activeSlide].support}
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* Slide counter — bottom-right, production position */}
                <div className="absolute bottom-[60px] right-[60px] text-white/35" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 400, fontSize: '14px' }}>
                  {activeSlide + 1}/{slides.length}
                </div>
              </div>

              {/* Slide Navigation */}
              <div className="p-3 flex gap-2">
                {slides.map((slide, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveSlide(i)}
                    className={`flex-1 py-1.5 text-[11px] rounded-lg transition-colors ${
                      i === activeSlide
                        ? 'bg-indigo-100 text-indigo-700 font-medium'
                        : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                    }`}
                  >
                    {slide.type === 'intro' ? 'Intro' :
                     slide.type === 'cta' ? 'CTA' : `Slide ${i + 1}`}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="px-5 py-3 border-b border-slate-100">
                <span className="text-[12px] font-medium text-slate-600">Preview</span>
              </div>
              <div className="aspect-square bg-slate-50 flex items-center justify-center text-slate-300">
                <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" /></svg>
              </div>
            </div>
          )}

          {/* Caption Preview */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="text-[12px] font-medium text-slate-600 mb-2">Caption Preview</div>
            <p className="text-[13px] text-slate-700 whitespace-pre-wrap leading-relaxed">{body || <span className="text-slate-400 italic">No caption yet...</span>}</p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100">
            <div className="px-5 py-3">
              <span className="text-[12px] font-medium text-slate-600">Platform Limits</span>
            </div>
            <div className="px-5 py-3 flex items-center justify-between">
              <span className="text-[13px] text-slate-600">Instagram caption</span>
              <span className={`text-[12px] font-medium ${body.length > 2200 ? 'text-rose-500' : 'text-emerald-600'}`}>{body.length}/2200</span>
            </div>
            <div className="px-5 py-3 flex items-center justify-between">
              <span className="text-[13px] text-slate-600">Hashtags</span>
              <span className={`text-[12px] font-medium ${hashtags.length > 30 ? 'text-rose-500' : 'text-emerald-600'}`}>{hashtags.length}/30</span>
            </div>
            <div className="px-5 py-3 flex items-center justify-between">
              <span className="text-[13px] text-slate-600">Carousel slides</span>
              <span className={`text-[12px] font-medium ${slides.length > 10 ? 'text-rose-500' : 'text-emerald-600'}`}>{slides.length}/10</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
