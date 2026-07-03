'use client'

import { IS_CONFIGURED, API_URL } from '@/lib/config'

export function SetupBanner() {
  if (IS_CONFIGURED) return null

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-8">
      <div className="max-w-lg w-full bg-white rounded-2xl shadow-xl border p-8">
        <div className="text-center mb-8">
          <div className="text-5xl mb-4">◉</div>
          <h1 className="text-2xl font-bold text-gray-900">MediaCore</h1>
          <p className="text-gray-500 mt-2">Mission Control Dashboard</p>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6">
          <div className="flex items-start gap-3">
            <span className="text-yellow-600 text-lg">⚠</span>
            <div>
              <div className="font-medium text-yellow-800">API not configured</div>
              <div className="text-sm text-yellow-700 mt-1">
                Set <code className="bg-yellow-100 px-1 rounded">NEXT_PUBLIC_API_URL</code> in your Vercel environment variables.
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="font-semibold text-gray-900">Setup Steps</h3>
          <ol className="space-y-3 text-sm text-gray-600">
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-xs font-bold">1</span>
              <span>Deploy the API to Railway (see RAILWAY.md)</span>
            </li>
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-xs font-bold">2</span>
              <span>Get your Railway API URL (e.g. <code>https://api-xxx.up.railway.app</code>)</span>
            </li>
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-xs font-bold">3</span>
              <span>In Vercel Dashboard → Settings → Environment Variables, add:</span>
            </li>
          </ol>

          <div className="bg-gray-900 rounded-lg p-4 font-mono text-sm">
            <div className="text-gray-400"># Key</div>
            <div className="text-green-400">NEXT_PUBLIC_API_URL</div>
            <div className="text-gray-400 mt-2"># Value</div>
            <div className="text-green-400">https://api-xxx.up.railway.app</div>
          </div>

          <ol className="space-y-3 text-sm text-gray-600" start={4}>
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-xs font-bold">4</span>
              <span>Click "Redeploy" in Vercel</span>
            </li>
          </ol>
        </div>

        <div className="mt-8 pt-6 border-t text-center text-xs text-gray-400">
          Current env: <code>NEXT_PUBLIC_API_URL</code> = <code>{API_URL || '(not set)'}</code>
        </div>
      </div>
    </div>
  )
}
