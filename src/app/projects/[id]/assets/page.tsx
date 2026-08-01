'use client'
import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { API_URL } from '@/lib/config'
import { apiRequest } from '@/lib/api-client'
import { fetchJson } from '@/lib/fetch'
import { t } from '@/lib/i18n'

interface Asset {
  id: string
  type: 'logo' | 'image' | 'font' | 'music' | 'video' | 'document'
  name: string
  description?: string
  url: string | null
  metadata: any
  tags: string[]
  created_at: string
}

interface AssetStats {
  total: number
  byType: Record<string, number>
  totalSize: number
}

export default function AssetCenter() {
  const params = useParams()
  const brandId = params.id as string
  const [assets, setAssets] = useState<Asset[]>([])
  const [stats, setStats] = useState<AssetStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [uploading, setUploading] = useState(false)
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [selectedFiles, setSelectedFiles] = useState<FileList | null>(null)
  const [uploadType, setUploadType] = useState<string>('image')
  const [uploadTags, setUploadTags] = useState('')

  useEffect(() => {
    loadData()
  }, [brandId])

  const loadData = async () => {
    try {
      const [assetsResult, statsResult] = await Promise.all([
        fetchJson<{ data?: Asset[] }>(`${API_URL}/api/assets/brand/${brandId}`),
        fetchJson<{ data?: AssetStats }>(`${API_URL}/api/assets/brand/${brandId}/stats`),
      ])
      setAssets(assetsResult.data || [])
      setStats(statsResult.data || null)
    } catch (e) { console.error(e) } finally { setLoading(false) }
  }

  const uploadFiles = async () => {
    if (!selectedFiles || selectedFiles.length === 0) return
    setUploading(true)
    try {
      for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i]
        const formData = new FormData()
        formData.append('file', file)
        formData.append('type', uploadType)
        if (uploadTags) {
          formData.append('tags', JSON.stringify(uploadTags.split(',').map(t => t.trim())))
        }

        await apiRequest(`/api/assets/brand/${brandId}/upload`, {
          method: 'POST',
          body: formData,
        })
      }
      setShowUploadModal(false)
      setSelectedFiles(null)
      loadData()
    } catch (e) { console.error(e) } finally { setUploading(false) }
  }

  const deleteAsset = async (id: string) => {
    if (!confirm(t('assets.deleteConfirm'))) return
    try {
      await apiRequest(`/api/assets/${id}`, { method: 'DELETE' })
      loadData()
    } catch (e) { console.error(e) }
  }

  const searchAssets = async () => {
    if (!searchQuery) {
      loadData()
      return
    }
    try {
      const result = await fetchJson<{ data?: Asset[] }>(
        `${API_URL}/api/assets/brand/${brandId}/search?q=${encodeURIComponent(searchQuery)}`
      )
      setAssets(result.data || [])
    } catch (e) { console.error(e) }
  }

  const filteredAssets = filter === 'all'
    ? assets
    : assets.filter(a => a.type === filter)

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  const typeLabels: Record<string, string> = {
    all: t('assets.all'),
    logo: t('assets.logo'),
    image: t('assets.image'),
    font: t('assets.font'),
    music: t('assets.music'),
    video: t('assets.video'),
    document: t('assets.document'),
  }

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-500">{t('common.loading')}</div>

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href={`/projects/${brandId}`} className="text-gray-500 hover:text-gray-700">← {t('common.back')}</Link>
          <h1 className="text-xl font-semibold">{t('assets.title')}</h1>
        </div>
        <button onClick={() => setShowUploadModal(true)} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg">
          {t('assets.upload')}
        </button>
      </div>

      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl border p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
            <div className="text-sm text-gray-500">{t('assets.total')}</div>
          </div>
          <div className="bg-white rounded-xl border p-4 text-center">
            <div className="text-2xl font-bold text-green-600">{stats.byType.image || 0}</div>
            <div className="text-sm text-gray-500">{t('assets.images')}</div>
          </div>
          <div className="bg-white rounded-xl border p-4 text-center">
            <div className="text-2xl font-bold text-purple-600">{stats.byType.font || 0}</div>
            <div className="text-sm text-gray-500">{t('assets.fonts')}</div>
          </div>
          <div className="bg-white rounded-xl border p-4 text-center">
            <div className="text-2xl font-bold text-orange-600">{formatFileSize(stats.totalSize)}</div>
            <div className="text-sm text-gray-500">{t('assets.size')}</div>
          </div>
        </div>
      )}

      <div className="flex gap-4">
        <div className="flex-1">
          <div className="flex gap-2">
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && searchAssets()}
              placeholder={t('assets.searchPlaceholder')}
              className="flex-1 px-3 py-2 border rounded-lg text-sm"
            />
            <button onClick={searchAssets} className="px-4 py-2 bg-gray-100 rounded-lg text-sm">{t('assets.search')}</button>
          </div>
        </div>
        <div className="flex gap-2">
          {['all', 'logo', 'image', 'font', 'music'].map((tp) => (
            <button
              key={tp}
              onClick={() => setFilter(tp)}
              className={`px-3 py-1.5 text-sm rounded-lg ${filter === tp ? 'bg-blue-100 text-blue-700' : 'bg-gray-100'}`}
            >
              {typeLabels[tp] || tp}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filteredAssets.map((asset) => (
          <div key={asset.id} className="bg-white rounded-xl border p-4 space-y-3">
            <div className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center">
              {asset.type === 'image' && asset.url ? (
                <img src={asset.url} alt={asset.name} className="w-full h-full object-cover rounded-lg" />
              ) : (
                <span className="text-4xl">
                  {asset.type === 'logo' && '🏷️'}
                  {asset.type === 'font' && '🔤'}
                  {asset.type === 'music' && '🎵'}
                  {asset.type === 'video' && '🎬'}
                  {asset.type === 'document' && '📄'}
                </span>
              )}
            </div>
            <div>
              <div className="font-medium text-sm truncate">{asset.name}</div>
              <div className="text-xs text-gray-500">{typeLabels[asset.type] || asset.type}</div>
            </div>
            <div className="flex gap-2">
              {asset.url && (
                <a href={asset.url} target="_blank" rel="noopener noreferrer" className="flex-1 px-3 py-1.5 text-sm bg-gray-100 rounded-lg text-center">
                  {t('assets.view')}
                </a>
              )}
              <button onClick={() => deleteAsset(asset.id)} className="px-3 py-1.5 text-sm bg-red-100 text-red-600 rounded-lg">
                🗑️
              </button>
            </div>
          </div>
        ))}
        {filteredAssets.length === 0 && (
          <div className="col-span-full text-center text-gray-500 py-12">{t('assets.noAssets')}</div>
        )}
      </div>

      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-medium mb-4">{t('assets.uploadAssets')}</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('assets.uploadType')}</label>
                <select value={uploadType} onChange={(e) => setUploadType(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm">
                  <option value="logo">{t('assets.logo')}</option>
                  <option value="image">{t('assets.image')}</option>
                  <option value="font">{t('assets.font')}</option>
                  <option value="music">{t('assets.music')}</option>
                  <option value="video">{t('assets.video')}</option>
                  <option value="document">{t('assets.document')}</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('assets.files')}</label>
                <input type="file" multiple onChange={(e) => setSelectedFiles(e.target.files)} className="w-full px-3 py-2 border rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('assets.tags')}</label>
                <input value={uploadTags} onChange={(e) => setUploadTags(e.target.value)} placeholder={t('assets.tagsPlaceholder')} className="w-full px-3 py-2 border rounded-lg text-sm" />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <button onClick={() => setShowUploadModal(false)} className="px-4 py-2 text-sm bg-gray-100 rounded-lg">{t('common.cancel')}</button>
              <button onClick={uploadFiles} disabled={uploading || !selectedFiles} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg disabled:opacity-50">
                {uploading ? t('assets.uploading') : t('assets.upload')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
