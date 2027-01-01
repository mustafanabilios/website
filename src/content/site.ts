import type { Text } from './apps'

/**
 * Where the site lives now. Shared links, their pictures, the sitemap and search engines all use it.
 * Once mustafanabil.app is registered and connected in Cloudflare, change it to 'https://mustafanabil.app'.
 */
export const SITE = 'https://mnapp.pages.dev'
export const EMAIL = 'mustafanabilinvesting@gmail.com'
export const COPYRIGHT = '© 2026 MustafaNabil'

/** His account on X. Without a `url` the handle shows as plain text. */
export const SOCIAL: { handle: string; url: string | null } = { handle: '@mustafanabil93', url: 'https://x.com/mustafanabil93' }

export const UI = {
  mark: { en: 'Mustafa Nabil', ar: 'مصطفى نبيل' },
  skip: { en: 'Skip to the apps', ar: 'تجاوز إلى التطبيقات' },
  index: { en: 'Index', ar: 'الفهرس' },
  close: { en: 'Close', ar: 'إغلاق' },
  chapters: { en: 'Chapters', ar: 'الفصول' },
  overture: { en: 'Overture', ar: 'البداية' },
  finale: { en: 'Studio index', ar: 'فهرس الاستوديو' },
  appStore: { en: 'App Store', ar: 'App Store' },
  android: { en: 'Android', ar: 'أندرويد' },
  getAndroid: { en: 'Get the newest Barq for Android', ar: 'احصل على أحدث نسخة من برق للأندرويد' },
  computer: { en: 'Computer', ar: 'كمبيوتر' },
  onComputer: { en: 'Barq on your computer', ar: 'برق على الكمبيوتر' },
  openStore: { en: 'on the App Store', ar: 'على App Store' },
  privacy: { en: 'Privacy', ar: 'الخصوصية' },
  support: { en: 'Support', ar: 'الدعم' },
  home: { en: 'Back to the studio', ar: 'العودة إلى الاستوديو' },
  backTo: { en: 'See the chapter', ar: 'شاهد الفصل' },
  updated: { en: 'Last updated', ar: 'آخر تحديث' },
  write: { en: 'Write to', ar: 'راسل' },
} satisfies Record<string, Text>

/** Beside the Android button once it is pressed. `$` is the number of the copy. */
export const APK = {
  coming: { en: 'barq.apk is on its way', ar: 'barq.apk في طريقه إليك' },
  copy: { en: 'Your Barq for Android is copy number $', ar: 'نسختك من برق للأندرويد رقم $' },
  open: { en: 'Open barq.apk on the Android phone and tap Install', ar: 'افتح barq.apk على هاتف الأندرويد واضغط «تثبيت»' },
} satisfies Record<string, Text>

export const HERO = {
  lines: {
    en: ['Six apps.', 'One obsession.'],
    ar: ['ستة تطبيقات.', 'شغف واحد بالتفاصيل.'],
  },
  body: {
    en: 'Built solo by physician & iOS craftsman Mustafa Nabil — focused tools that respect your time, privacy, and device.',
    ar: 'يبنيها وحده الطبيب وصانع تطبيقات iOS مصطفى نبيل: أدوات مركّزة تحترم وقتك وخصوصيتك وجهازك.',
  },
  cta: { en: 'Explore the suite', ar: 'استكشف التطبيقات' },
}

/** What the tower of writing in the last chapter comes down to: JustSummarize's own tagline. */
export const SENTENCE: Text = { en: 'Read less. Know more.', ar: 'اقرأ أقل. اعرف أكثر.' }

export const FINALE = {
  title: { en: 'Studio index', ar: 'فهرس الاستوديو' },
  makerName: { en: 'Mustafa Nabil', ar: 'مصطفى نبيل' },
  makerRole: { en: 'Physician & Indie iOS Developer', ar: 'طبيب ومطوّر iOS مستقل' },
  makerNote: {
    en: 'Every app here is designed, written and supported by one person. When you write, he is the one who answers.',
    ar: 'كل تطبيق هنا يصمّمه ويكتبه ويدعمه شخص واحد. وعندما تراسلنا، فهو من يجيب.',
  },
}

export const META = {
  home: {
    title: { en: 'Mustafa Nabil: six iOS apps, one obsession', ar: 'مصطفى نبيل: ستة تطبيقات iOS وشغف واحد' },
    description: {
      en: 'The studio of Mustafa Nabil, physician and solo iOS developer. Tanzeel, Barq, Merula, Rafe, BabyMeter and JustSummarize: focused iPhone apps that respect your time, privacy and device.',
      ar: 'استوديو مصطفى نبيل، طبيب ومطوّر iOS مستقل. Tanzeel وبرق وميرولا وRafe وBabyMeter وJustSummarize: تطبيقات آيفون مركّزة تحترم وقتك وخصوصيتك وجهازك.',
    },
  },
  privacy: {
    title: { en: 'Privacy | Mustafa Nabil', ar: 'الخصوصية | مصطفى نبيل' },
    description: {
      en: 'How each app by Mustafa Nabil, and this website, treats your data.',
      ar: 'كيف يتعامل كل تطبيق من تطبيقات مصطفى نبيل، وهذا الموقع، مع بياناتك.',
    },
  },
  support: {
    title: { en: 'Support | Mustafa Nabil', ar: 'الدعم | مصطفى نبيل' },
    description: {
      en: 'Help with Tanzeel, Barq, Merula, Rafe, BabyMeter and JustSummarize, and a direct address to the person who makes them.',
      ar: 'مساعدة في Tanzeel وبرق وميرولا وRafe وBabyMeter وJustSummarize، وعنوان مباشر لمن يصنعها.',
    },
  },
}
