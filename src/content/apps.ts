export type Lang = 'en' | 'ar'
export type Text = Record<Lang, string>
export type AppId = 'tanzeel' | 'barq' | 'merula' | 'rafe' | 'babymeter' | 'justsummarize'

export interface Highlight {
  /** The short line itself. */
  text: Text
  /** Optional measured figure shown large in front of the line. */
  figure?: string
}

export interface App {
  id: AppId
  /** Chapter number on the home page, from 1. */
  chapter: number
  store: string
  /** Official App Store name and subtitle. */
  name: Text
  subtitle: Text
  /** The word set across the whole column. `stretch` is how it is drawn in Arabic lettering. */
  word: Text
  stretch?: string
  body: Text
  highlights: Highlight[]
  devices: Text
  /** Site path of the Android build, if there is one. public/_redirects sends it to the newest release on GitHub. */
  android?: string
  /** It has a page for computers, /barq/computer. */
  computer?: boolean
  /** One line for the studio index. */
  essence: Text
  accent: string
}

const store = (id: string) => `https://apps.apple.com/app/id${id}`

export const APPS: App[] = [
  {
    id: 'tanzeel',
    chapter: 1,
    store: store('6840929992'),
    name: { en: 'Tanzeel: File Manager & Unzip', ar: 'Tanzeel: مدير الملفات وفك ZIP' },
    subtitle: { en: 'Unzip files & save from links', ar: 'فك ZIP واحفظ من الروابط' },
    word: { en: 'Tanzeel', ar: 'Tanzeel' },
    body: {
      en: 'Lock the screen, switch apps, lose the Wi-Fi. Tanzeel keeps saving your file in the background, picks up where it stopped, and unpacks the ZIP in one tap.',
      ar: 'اقفل الشاشة أو انتقل إلى تطبيق آخر أو انقطع الواي فاي: يواصل Tanzeel حفظ الملفات في الخلفية، ويكمل من حيث توقف، ثم يفك الضغط بلمسة واحدة.',
    },
    highlights: [
      { text: { en: 'Keeps saving with the screen locked', ar: 'حفظ الملفات في الخلفية والشاشة مقفلة' } },
      { text: { en: 'ZIP archives unpacked in one tap', ar: 'فك ضغط الأرشيف بلمسة' } },
      { text: { en: 'A browser built in', ar: 'متصفح مدمج' } },
      { text: { en: 'An organized media player', ar: 'مشغّل وسائط منظّم' } },
    ],
    devices: { en: 'iPhone with iOS 26 or later', ar: 'آيفون بنظام iOS 26 أو أحدث' },
    essence: {
      en: 'Saves big files in the background and unpacks them.',
      ar: 'يحفظ الملفات الكبيرة في الخلفية ويفك ضغطها.',
    },
    accent: '#38BDF8',
  },
  {
    id: 'barq',
    chapter: 2,
    store: store('6846672956'),
    name: { en: 'Barq: Fast File Transfer', ar: 'برق: نقل ملفات سريع' },
    subtitle: { en: 'Send photos & videos nearby', ar: 'أرسل الصور والفيديو لمن حولك' },
    word: { en: 'Barq', ar: 'برق' },
    stretch: 'بـــرق',
    body: {
      en: 'Two phones, or a phone and a computer, talking directly over local Wi-Fi. Photos, videos and whole libraries in full original quality, with no cloud, no internet and no account.',
      ar: 'هاتفان، أو هاتف وكمبيوتر، يتصلان مباشرة عبر الواي فاي المحلي. صور وفيديو ومكتبات كاملة بجودتها الأصلية، بلا سحابة ولا إنترنت ولا حساب.',
    },
    highlights: [
      { figure: '70–80 MB/s', text: { en: 'at best, iPhone to iPhone', ar: 'في أفضل الأحوال بين آيفون وآيفون' } },
      { figure: '35–45 MB/s', text: { en: 'at best, iPhone to Android', ar: 'في أفضل الأحوال بين آيفون وأندرويد' } },
      { text: { en: 'Any computer too, nothing to install', ar: 'وأي كمبيوتر أيضًا، بلا تثبيت' } },
      { text: { en: 'Goes on after you leave the app', ar: 'يكمل النقل بعد خروجك من التطبيق' } },
    ],
    devices: { en: 'iPhone, Android 10 or later, any computer', ar: 'آيفون، وأندرويد 10 أو أحدث، وأي كمبيوتر' },
    android: 'barq/android',
    computer: true,
    essence: {
      en: 'Sends photos and videos straight to the phone or computer beside you.',
      ar: 'يرسل الصور والفيديو مباشرة إلى الهاتف أو الكمبيوتر الذي بجانبك.',
    },
    accent: '#FDE047',
  },
  {
    id: 'merula',
    chapter: 3,
    store: store('6853835989'),
    name: { en: 'Merula: Video Player', ar: 'ميرولا: مشغل فيديو' },
    subtitle: { en: 'Plays MKV, finds subtitles', ar: 'يشغل MKV ويجد لك الترجمة' },
    word: { en: 'Merula', ar: 'ميرولا' },
    stretch: 'ميـرولا',
    body: {
      en: 'Open a film and press play. Merula handles the format, finds the subtitles, shows two languages at once if you like, and returns to the exact second you left.',
      ar: 'افتح الفيلم واضغط تشغيل. تتولى ميرولا الصيغة، وتجد الترجمة، وتعرض لغتين معًا إن أردت، وتعود إلى الثانية نفسها التي توقفت عندها.',
    },
    highlights: [
      { figure: '23+', text: { en: 'video and audio formats', ar: 'صيغة فيديو وصوت' } },
      { text: { en: 'Subtitles from OpenSubtitles and SubDL', ar: 'ترجمات من OpenSubtitles وSubDL' } },
      { text: { en: 'Picture in Picture and background audio', ar: 'صورة داخل صورة وصوت في الخلفية' } },
      { text: { en: 'No ads, no account, no tracking', ar: 'بلا إعلانات ولا حساب ولا تتبّع' } },
    ],
    devices: { en: 'iPhone, iPhone Duo and iPad with iOS 18 or later', ar: 'آيفون وiPhone Duo وآيباد بنظام iOS 18 أو أحدث' },
    essence: {
      en: 'Plays any film you own and brings the subtitles.',
      ar: 'تشغّل أي فيلم لديك وتحضر له الترجمة.',
    },
    accent: '#FB7185',
  },
  {
    id: 'rafe',
    chapter: 4,
    store: store('6821346711'),
    name: { en: "Rafe: Women's Calorie Tracker", ar: 'Rafe: تغذيتكِ بلطف' },
    subtitle: { en: 'Cycle & Pregnancy Food Diary', ar: 'سعرات تتناغم مع دورتكِ' },
    word: { en: 'Rafe', ar: 'Rafe' },
    body: {
      en: 'A food diary that changes with your season: cycle, pregnancy, nursing or everyday life. Describe a meal in plain words and get a gentle number, never a red alarm.',
      ar: 'يوميات طعام تتغيّر مع موسمكِ: الدورة، والحمل، والرضاعة، والأيام العادية. صِفي وجبتكِ بكلماتكِ واحصلي على رقم لطيف، لا إنذار أحمر.',
    },
    highlights: [
      { text: { en: 'Gentle notes for each cycle phase', ar: 'ملاحظات لطيفة لكل مرحلة من الدورة' } },
      { text: { en: 'Pregnancy: never a weight-loss goal', ar: 'في الحمل: لا هدف لخسارة الوزن أبدًا' } },
      { text: { en: 'Nursing: no deficit for the first 8 weeks', ar: 'في الرضاعة: لا عجز في أول 8 أسابيع' } },
      { text: { en: 'No streaks to break, no guilt', ar: 'لا سلاسل تنكسر، ولا شعور بالذنب' } },
    ],
    devices: { en: 'iPhone with iOS 26 or later', ar: 'آيفون بنظام iOS 26 أو أحدث' },
    essence: {
      en: 'A gentle food and calorie diary, built for women.',
      ar: 'يوميات لطيفة للطعام والسعرات، صُمّمت للنساء.',
    },
    accent: '#F0937A',
  },
  {
    id: 'babymeter',
    chapter: 5,
    store: store('6804593309'),
    name: { en: 'BabyMeter: Baby Tracker & Book', ar: 'BabyMeter: متابعة نمو الطفل' },
    subtitle: { en: 'Milestones, Teething & Firsts', ar: 'مراحل النمو، التسنين، الذكريات' },
    word: { en: 'BabyMeter', ar: 'BabyMeter' },
    body: {
      en: '“Is this normal?” Calm answers for the age your baby is today, written by a pediatrician, beside a keepsake book that holds every first worth remembering.',
      ar: '«هل هذا طبيعي؟» إجابات هادئة لعمر طفلك اليوم، يكتبها طبيب أطفال، ومعها كتاب ذكريات يحفظ كل «أول مرة» تستحق أن تبقى.',
    },
    highlights: [
      { text: { en: 'CDC milestones from 2 months to 3 years', ar: 'مراحل النمو وفق CDC من شهرين إلى 3 سنوات' } },
      { text: { en: 'A teething chart, tooth by tooth', ar: 'مخطط للتسنين، سنًّا بعد سن' } },
      { text: { en: 'Growth on WHO curves', ar: 'النمو على منحنيات منظمة الصحة العالمية' } },
      { text: { en: 'Firsts that become a printed poster', ar: 'أوائل طفلك في ملصق جاهز للطباعة' } },
    ],
    devices: { en: 'iPhone and iPad with iOS 18 or later', ar: 'آيفون وآيباد بنظام iOS 18 أو أحدث' },
    essence: {
      en: 'Milestones, teeth and first moments in one calm book.',
      ar: 'مراحل النمو والأسنان واللحظات الأولى في كتاب هادئ.',
    },
    accent: '#A5ACFB',
  },
  {
    id: 'justsummarize',
    chapter: 6,
    store: store('6758664118'),
    name: { en: 'JustSummarize: AI Summarizer', ar: 'JustSummarize: ملخص ذكي' },
    subtitle: { en: 'PDF, YouTube & Article Summary', ar: 'لخّص PDF ويوتيوب والمقالات' },
    word: { en: 'JustSummarize', ar: 'JustSummarize' },
    body: {
      en: 'An article, a PDF, a lecture, a captioned YouTube video. JustSummarize finds the one line that matters, and tells you whether the rest is worth your time.',
      ar: 'مقال، أو ملف PDF، أو محاضرة، أو فيديو يوتيوب عليه ترجمة. يستخرج JustSummarize السطر الأهم، ويخبرك إن كان الباقي يستحق وقتك.',
    },
    highlights: [
      { figure: '0–10', text: { en: 'Worth-It Score, before you read', ar: 'درجة الجدوى، قبل أن تقرأ' } },
      { figure: '20', text: { en: 'links at once, best first', ar: 'رابطًا دفعة واحدة، الأجدى أولًا' } },
      { text: { en: '10 free summaries, no subscription', ar: '10 ملخصات مجانية، بلا اشتراك' } },
      { text: { en: 'Cloud only if you allow it', ar: 'لا سحابة إلا بإذنك' } },
    ],
    devices: { en: 'iPhone with iOS 26 or later', ar: 'آيفون بنظام iOS 26 أو أحدث' },
    essence: {
      en: 'Turns articles, documents and videos into the line that matters.',
      ar: 'يحوّل المقالات والمستندات والفيديوهات إلى السطر الأهم.',
    },
    accent: '#FFC56B',
  },
]

export const appById = (id: string) => APPS.find((a) => a.id === id)
