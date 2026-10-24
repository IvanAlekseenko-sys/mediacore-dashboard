import type { Metadata } from 'next'
import { Providers } from '@/components/Providers'
import { AuthGuard } from '@/components/AuthGuard'
import { AppShell } from '@/components/AppShell'
import './globals.css'

export const metadata: Metadata = {
  title: 'MediaCore — Mission Control',
  description: 'AI-powered content platform dashboard',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" data-density="comfortable" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var rawPrefs = localStorage.getItem('mediacore-preferences');
                  var prefTheme = null;
                  var prefDensity = null;
                  if (rawPrefs) {
                    try {
                      var parsed = JSON.parse(rawPrefs);
                      prefTheme = parsed.theme;
                      prefDensity = parsed.density;
                    } catch (e) {}
                  }
                  var validPref = (prefTheme === 'light' || prefTheme === 'dark' || prefTheme === 'system') ? prefTheme : null;
                  var rawLegacy = localStorage.getItem('mediacore-theme');
                  var validLegacy = (rawLegacy === 'light' || rawLegacy === 'dark' || rawLegacy === 'system') ? rawLegacy : null;
                  var theme = validPref || validLegacy || 'dark';
                  var resolved = theme;
                  if (theme === 'system') {
                    resolved = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
                  }
                  if (resolved !== 'light' && resolved !== 'dark') {
                    resolved = 'dark';
                  }
                  var density = (prefDensity === 'compact' || prefDensity === 'comfortable') ? prefDensity : 'comfortable';
                  var root = document.documentElement;
                  root.classList.remove('light', 'dark');
                  root.classList.add(resolved);
                  root.style.colorScheme = resolved;
                  root.dataset.density = density;
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="bg-[var(--bg-canvas)] text-[var(--text-primary)] antialiased selection:bg-cyan-500/20 selection:text-cyan-200">
        <Providers>
          <AuthGuard>
            <AppShell>{children}</AppShell>
          </AuthGuard>
        </Providers>
      </body>
    </html>
  )
}
