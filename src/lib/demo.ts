/**
 * Demo data for when API is not configured.
 * Used for preview/UX review without a backend.
 */

export const demoBrands = [
  {
    id: 'demo-globe',
    slug: 'daily-globe-facts',
    name: 'Daily Globe Facts',
    description: 'Interesting geography facts posted daily',
    active: true,
    config: {
      content: { niche: 'geography', tone: 'informative, engaging' },
      publishing: { platforms: [{ id: 'instagram', enabled: true, schedule: '0 9 * * *' }, { id: 'telegram', enabled: true, schedule: '0 8 * * *' }] },
    },
  },
  {
    id: 'demo-books',
    slug: 'top-books',
    name: 'Top Books',
    description: 'Daily book recommendations',
    active: true,
    config: {
      content: { niche: 'literature', tone: 'thoughtful, warm' },
      publishing: { platforms: [{ id: 'instagram', enabled: true, schedule: '0 10 * * *' }] },
    },
  },
  {
    id: 'demo-animals',
    slug: 'animal-world',
    name: 'Animal World',
    description: 'Amazing animal facts',
    active: true,
    config: {
      content: { niche: 'zoology', tone: 'wonder, educational' },
      publishing: { platforms: [{ id: 'instagram', enabled: true, schedule: '0 12 * * *' }, { id: 'telegram', enabled: true, schedule: '0 11 * * *' }] },
    },
  },
]

export const demoContent = [
  { id: 'c1', brand_id: 'demo-globe', body: '🌍 Did you know? Mount Everest grows about 4mm every year due to tectonic plate movement.', status: 'pending_review', created_at: new Date(Date.now() - 120000).toISOString(), brands: { name: 'Daily Globe Facts', slug: 'daily-globe-facts' } },
  { id: 'c2', brand_id: 'demo-globe', body: '🌊 The Dead Sea is so salty that you can float without trying. It\'s 430 meters below sea level.', status: 'pending_review', created_at: new Date(Date.now() - 900000).toISOString(), brands: { name: 'Daily Globe Facts', slug: 'daily-globe-facts' } },
  { id: 'c3', brand_id: 'demo-books', body: '📖 "1984" by George Orwell — A dystopian masterpiece about surveillance and control.', status: 'approved', created_at: new Date(Date.now() - 3600000).toISOString(), brands: { name: 'Top Books', slug: 'top-books' } },
  { id: 'c4', brand_id: 'demo-animals', body: '🐙 Octopuses have 3 hearts, blue blood, and can change color in milliseconds.', status: 'published', created_at: new Date(Date.now() - 7200000).toISOString(), brands: { name: 'Animal World', slug: 'animal-world' } },
  { id: 'c5', brand_id: 'demo-globe', body: '🏔️ Iceland has no mosquitoes. Scientists still aren\'t sure why.', status: 'pending_review', created_at: new Date(Date.now() - 1800000).toISOString(), brands: { name: 'Daily Globe Facts', slug: 'daily-globe-facts' } },
  { id: 'c6', brand_id: 'demo-books', body: '📚 "To Kill a Mockingbird" by Harper Lee — A story about justice and empathy.', status: 'published', created_at: new Date(Date.now() - 14400000).toISOString(), brands: { name: 'Top Books', slug: 'top-books' } },
  { id: 'c7', brand_id: 'demo-animals', body: '🦒 A giraffe\'s tongue is 18-20 inches long and dark purple to prevent sunburn.', status: 'pending_review', created_at: new Date(Date.now() - 2400000).toISOString(), brands: { name: 'Animal World', slug: 'animal-world' } },
  { id: 'c8', brand_id: 'demo-globe', body: '🌴 The Amazon Rainforest produces 20% of the world\'s oxygen.', status: 'published', created_at: new Date(Date.now() - 86400000).toISOString(), brands: { name: 'Daily Globe Facts', slug: 'daily-globe-facts' } },
]

export const demoPublishes = [
  { id: 'p1', content_id: 'c4', brand_id: 'demo-animals', platform: 'instagram', status: 'published', platform_url: 'https://instagram.com/p/demo1', published_at: new Date(Date.now() - 7200000).toISOString() },
  { id: 'p2', content_id: 'c6', brand_id: 'demo-books', platform: 'instagram', status: 'published', platform_url: 'https://instagram.com/p/demo2', published_at: new Date(Date.now() - 14400000).toISOString() },
  { id: 'p3', content_id: 'c8', brand_id: 'demo-globe', platform: 'instagram', status: 'published', platform_url: 'https://instagram.com/p/demo3', published_at: new Date(Date.now() - 86400000).toISOString() },
  { id: 'p4', content_id: 'c8', brand_id: 'demo-globe', platform: 'telegram', status: 'published', platform_url: 'https://t.me/demo/123', published_at: new Date(Date.now() - 86400000).toISOString() },
  { id: 'p5', content_id: 'c4', brand_id: 'demo-animals', platform: 'telegram', status: 'published', platform_url: 'https://t.me/demo/124', published_at: new Date(Date.now() - 7200000).toISOString() },
]

export const demoSchedules = [
  { id: 's1', brand_id: 'demo-globe', platform: 'instagram', cron_expression: '0 9 * * *', timezone: 'UTC', active: true, next_run_at: new Date(Date.now() + 3600000).toISOString() },
  { id: 's2', brand_id: 'demo-globe', platform: 'telegram', cron_expression: '0 8 * * *', timezone: 'UTC', active: true, next_run_at: new Date(Date.now() + 3600000).toISOString() },
  { id: 's3', brand_id: 'demo-books', platform: 'instagram', cron_expression: '0 10 * * *', timezone: 'UTC', active: true, next_run_at: new Date(Date.now() + 7200000).toISOString() },
]

export const demoOverview = {
  stats: { projects: 3, contentGenerated: 47, contentPublished: 38, aiCostCents: 1240 },
  recentActivity: [
    { brands: { name: 'Daily Globe Facts' }, platform: 'instagram', status: 'published', created_at: new Date(Date.now() - 7200000).toISOString() },
    { brands: { name: 'Animal World' }, platform: 'telegram', status: 'published', created_at: new Date(Date.now() - 14400000).toISOString() },
    { brands: { name: 'Top Books' }, platform: 'instagram', status: 'published', created_at: new Date(Date.now() - 86400000).toISOString() },
  ],
}

export const demoProviders = [
  { id: 'openai', name: 'OpenAI', available: false },
  { id: 'anthropic', name: 'Anthropic', available: false },
  { id: 'google', name: 'Google AI', available: false },
]
