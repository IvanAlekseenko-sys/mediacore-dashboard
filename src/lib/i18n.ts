export type Locale = 'en' | 'ru'

const translations: Record<Locale, Record<string, string>> = {
  en: {
    // Navigation
    'nav.missionControl': 'Mission Control',
    'nav.projects': 'Projects',
    'nav.templates': 'Templates',
    'nav.queue': 'Review Queue',
    'nav.activity': 'Activity',
    'nav.settings': 'Settings',
    'nav.prompts': 'Prompts',
    'nav.aiConfig': 'AI Config',
    'nav.assets': 'Assets',

    // Mission Control
    'mc.title': 'Mission Control',
    'mc.subtitle': 'What requires your attention right now',
    'mc.activeProjects': 'Active Projects',
    'mc.awaitingReview': 'Awaiting Review',
    'mc.publishedToday': 'Published Today',
    'mc.aiCostToday': 'AI Cost Today',
    'mc.notifications': 'Notifications',
    'mc.allClear': 'All clear — nothing requires attention',
    'mc.quickActions': 'Quick Actions',
    'mc.newProject': '+ New Project',
    'mc.browseTemplates': 'Browse Templates',
    'mc.reviewQueue': 'Review Queue',
    'mc.systemStatus': 'System Status',
    'mc.recentActivity': 'Recent Activity',
    'mc.viewAll': 'View All',

    // Activity
    'activity.title': 'Activity Center',
    'activity.search': 'Search activities...',
    'activity.allActions': 'All Actions',
    'activity.noResults': 'No activities found',
    'activity.emptyState': 'Activities will appear here as operations occur',

    // Search
    'search.placeholder': 'Search projects, content, templates, prompts...',
    'search.noResults': 'No results for',
    'search.navigate': 'Navigate',
    'search.open': 'Open',
    'search.close': 'Close',

    // Notifications
    'notif.title': 'Notifications',
    'notif.allClear': 'All clear',
    'notif.reviewRequired': 'Content awaiting review',
    'notif.publishFailed': 'Publication failed',
    'notif.contentRejected': 'Content was rejected',
    'notif.revisionRequested': 'Revision requested',

    // Content
    'content.review': 'Review',
    'content.approve': 'Approve',
    'content.reject': 'Reject',
    'content.edit': 'Edit',
    'content.preview': 'Preview',
    'content.history': 'History',
    'content.save': 'Save',
    'content.regenerate': 'Regenerate',
    'content.requestRevision': 'Request Revision',
    'content.pendingReview': 'pending_review',
    'content.approved': 'approved',
    'content.rejected': 'rejected',
    'content.revision': 'revision',
    'content.published': 'published',
    'content.failed': 'failed',

    // Projects
    'projects.title': 'Projects',
    'projects.new': 'New Project',
    'projects.noProjects': 'No projects yet',
    'projects.createFirst': 'Create your first project to get started',

    // Templates
    'templates.title': 'Template Center',
    'templates.create': 'Create Template',
    'templates.preview': 'Preview',
    'templates.edit': 'Edit',
    'templates.duplicate': 'Duplicate',
    'templates.archive': 'Archive',
    'templates.restore': 'Restore',
    'templates.all': 'All',
    'templates.archived': 'Archived',

    // Prompts
    'prompts.title': 'Prompt Center',
    'prompts.create': 'Create Prompt',
    'prompts.systemPrompt': 'System Prompt',
    'prompts.userPrompt': 'User Prompt',
    'prompts.variables': 'Variables',
    'prompts.preview': 'Preview',
    'prompts.versionHistory': 'Version History',
    'prompts.restore': 'Restore',

    // AI Config
    'ai.title': 'AI Configuration',
    'ai.provider': 'Provider',
    'ai.model': 'Model',
    'ai.temperature': 'Temperature',
    'ai.maxTokens': 'Max Tokens',
    'ai.fallback': 'Fallback Provider',
    'ai.retryPolicy': 'Retry Policy',
    'ai.limits': 'Limits',
    'ai.testConnection': 'Test Connection',
    'ai.save': 'Save Configuration',
    'ai.usage': 'Usage Statistics',

    // Assets
    'assets.title': 'Asset Center',
    'assets.upload': 'Upload Assets',
    'assets.totalAssets': 'Total Assets',
    'assets.images': 'Images',
    'assets.fonts': 'Fonts',
    'assets.totalSize': 'Total Size',
    'assets.noAssets': 'No assets found',
    'assets.uploadFirst': 'Upload your first asset to get started',

    // Generic
    'generic.loading': 'Loading...',
    'generic.save': 'Save',
    'generic.cancel': 'Cancel',
    'generic.delete': 'Delete',
    'generic.confirm': 'Confirm',
    'generic.back': '← Back',
    'generic.error': 'An error occurred',
    'generic.success': 'Success',

    // Settings
    'settings.title': 'Settings',
    'settings.subtitle': 'Customize your experience',
    'settings.general': 'General',
    'settings.generalDesc': 'Language, display, and formatting preferences',
    'settings.language': 'Language',
    'settings.theme': 'Theme',
    'settings.themeLight': '☀️ Light',
    'settings.themeDark': '🌙 Dark',
    'settings.themeSystem': '💻 System',
    'settings.density': 'Interface Density',
    'settings.densityComfortable': 'Comfortable',
    'settings.densityCompact': 'Compact',
    'settings.dateFormat': 'Date Format',
    'settings.timeFormat': 'Time Format',
    'settings.timeFormat24': '24-hour',
    'settings.timeFormat12': '12-hour',
    'settings.notifications': 'Notifications',
    'settings.notificationsDesc': 'Choose how you receive updates',
    'settings.emailNotifications': 'Email Notifications',
    'settings.emailNotificationsDesc': 'Get updates about content and publishing via email',
    'settings.pushNotifications': 'Push Notifications',
    'settings.pushNotificationsDesc': 'Browser alerts for important events',
    'settings.advanced': 'Advanced',
    'settings.advancedDesc': 'Technical configuration for administrators',
    'settings.apiConnection': 'API Connection',
    'settings.apiConnectionDesc': 'Backend server address',
    'settings.apiUrlHint': 'Configured in hosting dashboard',
    'settings.version': 'Version',
    'settings.environment': 'Environment',
    'settings.environmentProduction': 'Production',
    'settings.environmentDemo': 'Demo',
  },

  ru: {
    // Navigation
    'nav.missionControl': 'Панель управления',
    'nav.projects': 'Проекты',
    'nav.templates': 'Шаблоны',
    'nav.queue': 'Очередь обзора',
    'nav.activity': 'Активность',
    'nav.settings': 'Настройки',
    'nav.prompts': 'Промпты',
    'nav.aiConfig': 'AI Настройки',
    'nav.assets': 'Ассеты',

    // Mission Control
    'mc.title': 'Панель управления',
    'mc.subtitle': 'Что требует вашего внимания прямо сейчас',
    'mc.activeProjects': 'Активные проекты',
    'mc.awaitingReview': 'Ожидают обзора',
    'mc.publishedToday': 'Опубликовано сегодня',
    'mc.aiCostToday': 'Стоимость AI сегодня',
    'mc.notifications': 'Уведомления',
    'mc.allClear': 'Всё в порядке — ничего не требует внимания',
    'mc.quickActions': 'Быстрые действия',
    'mc.newProject': '+ Новый проект',
    'mc.browseTemplates': 'Обзор шаблонов',
    'mc.reviewQueue': 'Очередь обзора',
    'mc.systemStatus': 'Состояние системы',
    'mc.recentActivity': 'Последняя активность',
    'mc.viewAll': 'Показать все',

    // Activity
    'activity.title': 'Центр активности',
    'activity.search': 'Поиск активностей...',
    'activity.allActions': 'Все действия',
    'activity.noResults': 'Активности не найдены',
    'activity.emptyState': 'Активности появятся здесь по мере выполнения операций',

    // Search
    'search.placeholder': 'Поиск проектов, контента, шаблонов, промптов...',
    'search.noResults': 'Нет результатов для',
    'search.navigate': 'Перейти',
    'search.open': 'Открыть',
    'search.close': 'Закрыть',

    // Notifications
    'notif.title': 'Уведомления',
    'notif.allClear': 'Всё в порядке',
    'notif.reviewRequired': 'Контент ожидает обзора',
    'notif.publishFailed': 'Публикация не удалась',
    'notif.contentRejected': 'Контент отклонён',
    'notif.revisionRequested': 'Запрошены правки',

    // Content
    'content.review': 'Обзор',
    'content.approve': 'Одобрить',
    'content.reject': 'Отклонить',
    'content.edit': 'Редактировать',
    'content.preview': 'Предпросмотр',
    'content.history': 'История',
    'content.save': 'Сохранить',
    'content.regenerate': 'Перегенерировать',
    'content.requestRevision': 'Запросить правки',
    'content.pendingReview': 'ожидает обзора',
    'content.approved': 'одобрено',
    'content.rejected': 'отклонено',
    'content.revision': 'правки',
    'content.published': 'опубликовано',
    'content.failed': 'ошибка',

    // Projects
    'projects.title': 'Проекты',
    'projects.new': 'Новый проект',
    'projects.noProjects': 'Проектов пока нет',
    'projects.createFirst': 'Создайте первый проект для начала',

    // Templates
    'templates.title': 'Центр шаблонов',
    'templates.create': 'Создать шаблон',
    'templates.preview': 'Предпросмотр',
    'templates.edit': 'Редактировать',
    'templates.duplicate': 'Дублировать',
    'templates.archive': 'Архивировать',
    'templates.restore': 'Восстановить',
    'templates.all': 'Все',
    'templates.archived': 'Архив',

    // Prompts
    'prompts.title': 'Центр промптов',
    'prompts.create': 'Создать промпт',
    'prompts.systemPrompt': 'Системный промпт',
    'prompts.userPrompt': 'Пользовательский промпт',
    'prompts.variables': 'Переменные',
    'prompts.preview': 'Предпросмотр',
    'prompts.versionHistory': 'История версий',
    'prompts.restore': 'Восстановить',

    // AI Config
    'ai.title': 'Настройки AI',
    'ai.provider': 'Провайдер',
    'ai.model': 'Модель',
    'ai.temperature': 'Температура',
    'ai.maxTokens': 'Макс. токенов',
    'ai.fallback': 'Резервный провайдер',
    'ai.retryPolicy': 'Политика повторов',
    'ai.limits': 'Ограничения',
    'ai.testConnection': 'Проверить соединение',
    'ai.save': 'Сохранить настройки',
    'ai.usage': 'Статистика использования',

    // Assets
    'assets.title': 'Центр ассетов',
    'assets.upload': 'Загрузить ассеты',
    'assets.totalAssets': 'Всего ассетов',
    'assets.images': 'Изображения',
    'assets.fonts': 'Шрифты',
    'assets.totalSize': 'Общий размер',
    'assets.noAssets': 'Ассеты не найдены',
    'assets.uploadFirst': 'Загрузите первый ассет для начала',

    // Generic
    'generic.loading': 'Загрузка...',
    'generic.save': 'Сохранить',
    'generic.cancel': 'Отмена',
    'generic.delete': 'Удалить',
    'generic.confirm': 'Подтвердить',
    'generic.back': '← Назад',
    'generic.error': 'Произошла ошибка',
    'generic.success': 'Успешно',

    // Settings
    'settings.title': 'Настройки',
    'settings.subtitle': 'Настройте интерфейс под себя',
    'settings.general': 'Общие',
    'settings.generalDesc': 'Язык, отображение и формат',
    'settings.language': 'Язык',
    'settings.theme': 'Тема',
    'settings.themeLight': '☀️ Светлая',
    'settings.themeDark': '🌙 Тёмная',
    'settings.themeSystem': '💻 Системная',
    'settings.density': 'Плотность интерфейса',
    'settings.densityComfortable': 'Комфортная',
    'settings.densityCompact': 'Компактная',
    'settings.dateFormat': 'Формат даты',
    'settings.timeFormat': 'Формат времени',
    'settings.timeFormat24': '24-часовой',
    'settings.timeFormat12': '12-часовой',
    'settings.notifications': 'Уведомления',
    'settings.notificationsDesc': 'Выберите способ получения обновлений',
    'settings.emailNotifications': 'Уведомления по email',
    'settings.emailNotificationsDesc': 'Получать обновления о контенте и публикациях',
    'settings.pushNotifications': 'Push-уведомления',
    'settings.pushNotificationsDesc': 'Оповещения в браузере о важных событиях',
    'settings.advanced': 'Для разработчиков',
    'settings.advancedDesc': 'Технические настройки',
    'settings.apiConnection': 'Подключение к API',
    'settings.apiConnectionDesc': 'Адрес сервера',
    'settings.apiUrlHint': 'Настраивается в панели хостинга',
    'settings.version': 'Версия',
    'settings.environment': 'Среда',
    'settings.environmentProduction': 'Продакшн',
    'settings.environmentDemo': 'Демо',
  },
}

let currentLocale: Locale = 'en'

export function setLocale(locale: Locale) {
  currentLocale = locale
  if (typeof window !== 'undefined') {
    localStorage.setItem('mediacore-locale', locale)
  }
}

export function getLocale(): Locale {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem('mediacore-locale') as Locale
    if (saved && (saved === 'en' || saved === 'ru')) {
      currentLocale = saved
    }
  }
  return currentLocale
}

export function t(key: string): string {
  const locale = getLocale()
  return translations[locale]?.[key] || translations.en[key] || key
}

export function getLocaleLabel(locale: Locale): string {
  return locale === 'en' ? 'English' : 'Русский'
}
