import type { Doc } from './docs'
import type { Lang, Text } from './apps'

/** Barq on a computer: the page behind the Computer button. It is for Barq 1.4 or later. */
export const COMPUTER: Record<Lang, Doc> & { ui: Record<'on' | 'label' | 'go' | 'wrong' | 'phone' | 'needs' | 'title' | 'description', Text> } = {
  ui: {
    on: { en: 'on your computer', ar: 'على الكمبيوتر' },
    label: { en: 'Type the address you see on the iPhone', ar: 'اكتب العنوان الذي تراه على الآيفون' },
    go: { en: 'Connect', ar: 'اتصال' },
    wrong: { en: 'It looks like barq.local/1234: a name or a number, a slash, then four digits.', ar: 'شكله هكذا: barq.local/1234، اسم أو رقم ثم شرطة مائلة ثم أربعة أرقام.' },
    phone: { en: 'You are on a phone. On the computer, open this page:', ar: 'أنت على هاتف. افتح هذه الصفحة على الكمبيوتر:' },
    needs: { en: 'Needs Barq 1.4 or later on the iPhone.', ar: 'يحتاج إلى برق 1.4 أو أحدث على الآيفون.' },
    title: { en: 'Barq on your computer | Mustafa Nabil', ar: 'برق على الكمبيوتر | مصطفى نبيل' },
    description: {
      en: 'Send photos, videos and whole folders between an iPhone and any computer. Nothing to install, no cloud, no account.',
      ar: 'انقل الصور والفيديو ومجلدات كاملة بين الآيفون وأي كمبيوتر. بلا تثبيت ولا سحابة ولا حساب.',
    },
  },
  en: {
    intro: 'Photos, videos and whole folders, from your iPhone to any computer and back. Nothing to install: the computer only needs its browser.',
    sections: [
      { h: 'How it works', li: ['Put the iPhone and the computer on the same Wi-Fi. No Wi-Fi around? Turn on Personal Hotspot on the iPhone and connect the computer to it.', 'In Barq, tap Send, choose what you want to send, then tap Computer. To get files from the computer, tap Receive, then Computer.', 'Type the address the iPhone shows into the box on this page, or straight into any browser. Then tap Yes on the iPhone.'] },
      { h: 'Where do the files go?', p: ['Many files arrive together as one ZIP. In Chrome and Edge, choose “Save straight into a folder” and they land there one by one, with nothing to unpack. What you send from the computer goes to Photos and Files on the iPhone.'] },
      { h: 'The fastest way', p: ['Files never go over the internet, so your internet speed does not matter. The way between the iPhone and the computer does.'], li: ['Straight from the iPhone: turn on Personal Hotspot and connect the computer with the cable, or over Wi-Fi. No router stands in between.', 'Through a router: stay close to it. It gets faster if the computer is on a network cable.', 'The page measures the way for you and shows you the speed before you start.'] },
      { h: 'You can leave Barq', p: ['Once files are moving, open another app or lock the iPhone. On iOS 26 or later they go on, and the iPhone shows how far they are. If anything stops them, open Barq again and they go on where they stopped.'] },
      { h: 'Only between your two devices', p: ['Nothing connects before you tap Yes on the iPhone. The files cross your own network and never touch this website or any server. On a network you don’t trust, use Personal Hotspot.'] },
    ],
  },
  ar: {
    intro: 'صور وفيديو ومجلدات كاملة، من الآيفون إلى أي كمبيوتر وبالعكس. بلا تثبيت: يكفي أن يكون على الكمبيوتر متصفح.',
    sections: [
      { h: 'كيف يعمل؟', li: ['ضع الآيفون والكمبيوتر على شبكة الواي فاي نفسها. لا توجد شبكة؟ شغّل نقطة الاتصال الشخصية على الآيفون وصِل الكمبيوتر بها.', 'في برق اضغط «إرسال»، واختر ما تريد إرساله، ثم اضغط «كمبيوتر». ولاستلام ملفات من الكمبيوتر اضغط «استقبال» ثم «كمبيوتر».', 'اكتب العنوان الذي يظهر على الآيفون في خانة هذه الصفحة على الكمبيوتر، أو في أي متصفح مباشرة. ثم اضغط «نعم» على الآيفون.'] },
      { h: 'أين تذهب الملفات؟', p: ['تصل الملفات الكثيرة معًا في ملف ZIP واحد. وفي Chrome وEdge اختر «احفظ مباشرة داخل مجلد» فتصل إليه ملفًا ملفًا، ولا شيء تفك ضغطه. وما ترسله من الكمبيوتر يصل إلى «الصور» و«الملفات» على الآيفون.'] },
      { h: 'أسرع طريق', p: ['لا تمر الملفات عبر الإنترنت، فسرعة الإنترنت عندك لا تهم. ما يهم هو الطريق بين الآيفون والكمبيوتر.'], li: ['من الآيفون مباشرة: شغّل نقطة الاتصال الشخصية وصِل الكمبيوتر بالكابل أو عبر الواي فاي. لا راوتر بينهما.', 'عبر الراوتر: ابقَ قريبًا منه. ويصبح النقل أسرع إذا كان الكمبيوتر موصولًا بكابل الشبكة.', 'تقيس الصفحة الطريق عنك وتريك السرعة قبل أن تبدأ.'] },
      { h: 'يمكنك الخروج من برق', p: ['بعد أن يبدأ النقل افتح تطبيقًا آخر أو اقفل الآيفون. على iOS 26 أو أحدث يستمر النقل، ويُظهر لك الآيفون أين وصل. وإن أوقفه شيء فافتح برق من جديد، وسيكمل من حيث توقف.'] },
      { h: 'بين جهازيك فقط', p: ['لا يتصل شيء قبل أن تضغط «نعم» على الآيفون. تمر الملفات عبر شبكتك أنت، ولا تصل إلى هذا الموقع ولا إلى أي خادم. وعلى شبكة لا تثق بها استخدم نقطة الاتصال الشخصية.'] },
    ],
  },
}
