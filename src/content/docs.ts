import type { AppId, Lang } from './apps'

/**
 * Privacy and support texts. They were written from each app's own policy, help page and code,
 * so when an app changes what it does with data, change it here too.
 * A paragraph may hold <a href> links. Everything else is plain text.
 */
export interface Section { h: string; p?: string[]; li?: string[] }
export interface Doc { updated?: string; intro: string; sections: Section[] }

/** A link that starts with / is a page of this site. */
const a = (href: string, label: string) => `<a href="${href.startsWith('/') ? import.meta.env.BASE_URL.replace(/\/$/, '') + href : href}" rel="noopener">${label}</a>`

export const PRIVACY: Record<AppId | 'site', Record<Lang, Doc>> = {
  tanzeel: {
    en: {
      updated: '31 December 2026',
      intro: 'Tanzeel has no account, no ads, no analytics and no tracking. We run no server that receives your files, your links or anything about you.',
      sections: [
        { h: 'What stays on your iPhone', p: ['The files you save, your list of links, the browser’s sign-ins and your settings are stored only on your iPhone. Your files are in the Files app, under On My iPhone, Tanzeel. The private folder opens with Face ID; Apple checks your face, and Tanzeel only learns yes or no.'] },
        { h: 'What leaves it, and when', p: ['When you save from a link or open a page in the built-in browser, your iPhone connects to that site directly, as any browser does. The site sees your IP address and, if you signed in there, its own cookies. Nothing about it reaches us.'] },
        { h: 'Sending with Barq', p: ['Inside Tanzeel Pro, Barq moves files straight to the phone or computer beside you. They do not pass through a server. The transfer is not encrypted by the app itself, so when you use the browser option choose a Wi-Fi network you trust.'] },
        { h: 'Permissions', li: ['Local network, to find the phone next to you.', 'Camera, to read the code on the other phone’s screen. No picture is kept.', 'Photos, only to add what you receive.', 'Notifications, to tell you when a file is ready.', 'Face ID, for the private folder.'] },
        { h: 'Purchases', p: ['Tanzeel Pro is sold and charged by Apple. We never see your payment details.'] },
        { h: 'Deleting your data', p: ['Delete any file in the app or in Files. Deleting Tanzeel deletes everything it kept. We hold no data about you, so there is nothing for us to erase.'] },
      ],
    },
    ar: {
      updated: '31 ديسمبر 2026',
      intro: 'لا حساب في Tanzeel ولا إعلانات ولا تحليلات ولا تتبّع. ولا نشغّل أي خادم يستقبل ملفاتك أو روابطك أو أي شيء عنك.',
      sections: [
        { h: 'ما يبقى على الآيفون', p: ['الملفات التي تحفظها وقائمة روابطك وتسجيلات الدخول في المتصفح وإعداداتك محفوظة على جهازك فقط. تجد ملفاتك في تطبيق «الملفات»، على الـ iPhone، ثم Tanzeel. ويُفتح المجلد الخاص بـ Face ID: تتحقق Apple من وجهك، ولا يعرف Tanzeel سوى نعم أو لا.'] },
        { h: 'ما يخرج منه ومتى', p: ['عندما تحفظ من رابط أو تفتح صفحة في المتصفح المدمج، يتصل جهازك بذلك الموقع مباشرة كما يفعل أي متصفح. يرى الموقع عنوان IP الخاص بك، وملفات الارتباط الخاصة به إن سجّلت الدخول فيه. ولا يصلنا شيء من ذلك.'] },
        { h: 'الإرسال عبر برق', p: ['داخل Tanzeel Pro ينقل برق الملفات مباشرة إلى الهاتف أو الكمبيوتر الذي بجانبك، ولا تمرّ بأي خادم. لا يضيف التطبيق تشفيرًا خاصًا به إلى النقل، فإن استخدمت المتصفح فاختر شبكة واي فاي تثق بها.'] },
        { h: 'الأذونات', li: ['الشبكة المحلية، للعثور على الهاتف الذي بجانبك.', 'الكاميرا، لقراءة الرمز على شاشة الهاتف الآخر. لا تُحفظ أي صورة.', 'الصور، لإضافة ما تستلمه فقط.', 'الإشعارات، لإخبارك عندما يجهز الملف.', 'Face ID، للمجلد الخاص.'] },
        { h: 'المشتريات', p: ['تبيع Apple اشتراك Tanzeel Pro وتحصّل ثمنه. لا نرى بيانات الدفع أبدًا.'] },
        { h: 'حذف بياناتك', p: ['احذف أي ملف من التطبيق أو من «الملفات». وحذف Tanzeel يحذف كل ما حفظه. لا نملك بيانات عنك، فلا شيء لدينا نمحوه.'] },
      ],
    },
  },

  barq: {
    en: {
      updated: '31 December 2026',
      intro: 'Barq collects no data about you. It has no accounts, no ads, no analytics and no tracking, and we run no server that your files could reach.',
      sections: [
        { h: 'Your files', p: ['Files go directly from one device to the other. We never receive, see or store them. Received files stay on your device until you delete them.', 'Barq does not add its own encryption to a transfer. When you send to a computer or use the browser option, files cross the Wi-Fi network you are on, so use a network you trust. The computer page on this website only opens the way to your iPhone: your files never reach the website.'] },
        { h: 'Your name and history', p: ['The name you type in Barq is stored on your phone and shown to the devices you connect to. Your list of past transfers is stored only on your phone, and you can clear it in History. When you use All my photos, Barq also notes on your phone which photos have already gone to which phone, so that nothing goes twice. Deleting Barq deletes all of it.'] },
        { h: 'Permissions', li: ['Local network, to find nearby phones and computers and send files to them.', 'Camera, to read the code on the Android’s screen. No picture is taken or kept.', 'Photos: Barq only adds what you receive. It reads your whole library only if you tap All my photos and allow it. Then your photos, with their dates and the places stored in them, go straight to the phone you chose and nowhere else.', 'Bluetooth, on Android only, from version 1.4: so that two Android phones find each other. It only carries the names of the two phones and an encrypted way into their direct connection. Files never go over it.', 'Location, on some Android versions only: Android asks for it before an app may create a direct Wi-Fi connection. Barq never reads your location.'] },
        { h: 'Others', p: ['We share nothing with third parties, because we have nothing to share. Barq is suitable for all ages and collects nothing from children.'] },
        { h: 'Consent and deletion', p: ['You can withdraw any permission in your phone’s settings at any time. We hold no data about you, so there is nothing for us to delete.'] },
      ],
    },
    ar: {
      updated: '31 ديسمبر 2026',
      intro: 'لا يجمع برق أي بيانات عنك. ليس فيه حسابات ولا إعلانات ولا تحليلات ولا تتبّع، ولا نشغّل أي خادم يمكن أن تصل إليه ملفاتك.',
      sections: [
        { h: 'ملفاتك', p: ['تنتقل الملفات مباشرة من جهاز إلى آخر. لا نستلمها ولا نراها ولا نخزّنها. وتبقى الملفات المستلمة على جهازك حتى تحذفها.', 'لا يضيف برق تشفيرًا خاصًا به إلى النقل. وعند الإرسال إلى كمبيوتر أو استخدام المتصفح تمرّ الملفات عبر شبكة الواي فاي التي أنت عليها، فاستخدم شبكة تثق بها. وصفحة الكمبيوتر في هذا الموقع تفتح لك الطريق إلى الآيفون فقط: لا تصل ملفاتك إلى الموقع أبدًا.'] },
        { h: 'اسمك وسجلّك', p: ['الاسم الذي تكتبه في برق محفوظ على هاتفك ويظهر للأجهزة التي تتصل بها. وسجل عمليات النقل محفوظ على هاتفك فقط، ويمكنك مسحه من «السجل». وعند استخدام «كل صوري» يسجّل برق على هاتفك أيضًا أي الصور وصلت إلى أي هاتف، حتى لا ينتقل شيء مرتين. وحذف برق يحذف كل ذلك.'] },
        { h: 'الأذونات', li: ['الشبكة المحلية، للعثور على الهواتف والكمبيوترات القريبة وإرسال الملفات إليها.', 'الكاميرا، لقراءة الرمز الظاهر على شاشة الأندرويد. لا تُلتقط أي صورة ولا تُحفظ.', 'الصور: يضيف برق ما تستلمه فقط. ولا يقرأ مكتبتك كاملة إلا إذا ضغطت «كل صوري» وسمحت بذلك. عندها تنتقل صورك، بتواريخها والأماكن المحفوظة فيها، مباشرة إلى الهاتف الذي اخترته ولا تذهب إلى أي مكان آخر.', 'البلوتوث، على الأندرويد فقط ومن الإصدار 1.4: ليجد هاتفا أندرويد بعضهما. لا يحمل إلا اسمي الهاتفين وطريقًا مشفّرًا إلى اتصالهما المباشر. ولا تمر الملفات عبره أبدًا.', 'الموقع، في بعض إصدارات أندرويد فقط: يطلبه أندرويد قبل السماح لأي تطبيق بإنشاء اتصال واي فاي مباشر. لا يقرأ برق موقعك أبدًا.'] },
        { h: 'أطراف أخرى', p: ['لا نشارك شيئًا مع أي طرف، لأنه ليس لدينا ما نشاركه. برق مناسب لكل الأعمار ولا يجمع شيئًا من الأطفال.'] },
        { h: 'الموافقة والحذف', p: ['يمكنك سحب أي إذن من إعدادات هاتفك في أي وقت. ولا نحتفظ بأي بيانات عنك، فلا يوجد لدينا ما نحذفه.'] },
      ],
    },
  },

  merula: {
    en: {
      updated: '30 December 2026',
      intro: 'Merula has no account, no ads, no analytics and no tracking. Your videos, your library and your history stay on your device. We do not run a server that receives anything about you.',
      sections: [
        { h: 'What stays on your device', li: ['Your videos and music. Merula plays them where they are and never uploads them.', 'Your library, watch history, the position in each video, subtitles and settings.', 'If you enter your own key or sign in to OpenSubtitles, the key or sign-in token is kept in the iOS Keychain. Your password is used once to sign in and is not stored.'] },
        { h: 'Looking for subtitles', p: [`If you leave Find Subtitles Online on, or search yourself, Merula sends the title, year, season and episode number, a short fingerprint calculated from the file, and the languages you read to ${a('https://www.opensubtitles.com/en/privacy', 'OpenSubtitles')}, and the title, year, season, episode and languages to SubDL. Like every website, these services also see your IP address. The video itself is never sent. Merula explains this before the first search, and you can turn it off in Settings, under Subtitles.`] },
        { h: 'Pictures for films', p: ['If this feature is available in your version and you turn it on, the title is sent to The Movie Database (TMDB) to get a picture and a description. It is off by default.'] },
        { h: 'Links you open', p: ['When you open the address of a video, your device connects to that address, as a browser would.'] },
        { h: 'Apple', p: ['If you share analytics with app developers in your device’s settings, Apple may give us anonymous crash reports and usage figures. You decide this in Settings, under Privacy & Security.'] },
        { h: 'Keeping and deleting', p: ['Clear Watch History, in Settings under Privacy, removes your history. Deleting the app deletes everything it kept. We hold no data about you. To ask OpenSubtitles or SubDL about data they hold, contact them directly.'] },
        { h: 'Children', p: ['Merula is a player for your own files. It does not knowingly collect information from anyone, including children.'] },
      ],
    },
    ar: {
      updated: '30 ديسمبر 2026',
      intro: 'لا حساب في ميرولا ولا إعلانات ولا تحليلات ولا تتبّع. فيديوهاتك ومكتبتك وسجلّك تبقى على جهازك. وليس لدينا خادم يستقبل أي شيء عنك.',
      sections: [
        { h: 'ما يبقى على جهازك', li: ['فيديوهاتك وموسيقاك. تشغّلها ميرولا من مكانها ولا ترفعها أبدًا.', 'مكتبتك وسجل المشاهدة وموضعك في كل فيديو والترجمات والإعدادات.', 'إن أدخلت مفتاحًا خاصًا بك أو سجّلت الدخول إلى OpenSubtitles، يُحفظ المفتاح أو رمز الدخول في سلسلة مفاتيح iOS. تُستخدم كلمة المرور مرة واحدة لتسجيل الدخول ولا تُحفظ.'] },
        { h: 'البحث عن الترجمة', p: [`إن تركت «البحث عن ترجمات على الإنترنت» مفعّلًا، أو بحثت بنفسك، ترسل ميرولا العنوان والسنة ورقم الموسم والحلقة وبصمة قصيرة محسوبة من الملف واللغات التي تقرأ بها إلى ${a('https://www.opensubtitles.com/en/privacy', 'OpenSubtitles')}، والعنوان والسنة والموسم والحلقة واللغات إلى SubDL. وكأي موقع، ترى هذه الخدمات عنوان IP الخاص بك. أما الفيديو نفسه فلا يُرسل أبدًا. تشرح ميرولا ذلك قبل أول بحث، ويمكنك إيقافه من الإعدادات، ثم الترجمة.`] },
        { h: 'صور الأفلام', p: ['إن كانت هذه الميزة متاحة في إصدارك وفعّلتها، يُرسل العنوان إلى The Movie Database (TMDB) لإحضار صورة ووصف. وهي متوقفة افتراضيًا.'] },
        { h: 'الروابط التي تفتحها', p: ['عندما تفتح عنوان فيديو يتصل جهازك بذلك العنوان كما يفعل المتصفح.'] },
        { h: 'Apple', p: ['إن كنت تشارك التحليلات مع مطوّري التطبيقات في إعدادات جهازك، فقد تعطينا Apple تقارير أعطال وأرقام استخدام مجهولة الهوية. القرار لك في الإعدادات، ثم الخصوصية والأمن.'] },
        { h: 'الحفظ والحذف', p: ['يمحو «مسح سجل المشاهدة» في الإعدادات، ثم الخصوصية، سجلّك. وحذف التطبيق يحذف كل ما حفظه. لا نملك بيانات عنك. وللسؤال عن بيانات لدى OpenSubtitles أو SubDL تواصل معهما مباشرة.'] },
        { h: 'الأطفال', p: ['ميرولا مشغّل لملفاتك أنت، ولا يجمع عن قصد معلومات من أي أحد، بمن في ذلك الأطفال.'] },
      ],
    },
  },

  rafe: {
    en: {
      updated: '16 November 2026',
      intro: 'Rafe has no account server. Your meals, water, targets and life-stage details are stored on your iPhone, and in your own private iCloud if you sign in with Apple. No ads, no analytics, no tracking, and we never sell or share your personal information.',
      sections: [
        { h: 'What Rafe handles', li: ['Health and fitness: life stage, period dates, due date, your baby’s birth date, age, height, weight, activity, goal, calories, macros and water.', 'Meals: the descriptions and photos you choose to analyse, and the names and notes you save.', 'Sign in with Apple (optional): the identifier, name and email Apple shares, kept on your device.', 'Purchases: whether Rafe Pro or a theme is unlocked.'] },
        { h: 'iCloud and Apple Health', p: ['With Sign in with Apple and iCloud Drive on, Rafe keeps a copy in the app’s private folder in your own iCloud Drive. We cannot see it. Meal photos are not synced. You can pause sync under You, Account.', 'If you allow it, Rafe reads your period dates from Apple Health and writes back the ones you log in Rafe. Dates read from Health stay on your device and are never uploaded.'] },
        { h: 'Meal estimates', p: ['Rafe first tries to match familiar foods on your iPhone. If it needs the AI, and only after you tap Allow, it sends that one meal’s description, photo or recording to the Google Gemini API. Your name, age, weight, life stage and cycle are not sent. You can switch AI estimates off in the You tab; adding meals by hand still works.', `Google handles that data under its ${a('https://policies.google.com/privacy', 'privacy policy')} and API terms.`] },
        { h: 'Other services', li: ['Open Food Facts and USDA FoodData Central receive only the barcode number you scan.', 'RevenueCat manages purchases with an anonymous ID, receipts and basic device information.', 'Apple provides purchases, sign-in, iCloud and Health.'] },
        { h: 'Deleting your data', p: ['Open You, then Danger area. You can delete life-stage data only, everything on this iPhone, or your account together with its iCloud copy. These cannot be undone.'] },
        { h: 'Android waitlist', p: [`The waitlist on Rafe’s own website keeps your email and an approximate country with Baserow, only to announce the Android version. The full policy for Rafe and that website is at ${a('https://rafeapp.surge.sh/privacy/', 'rafeapp.surge.sh/privacy')}.`] },
      ],
    },
    ar: {
      updated: '16 نوفمبر 2026',
      intro: 'ليس لدى Rafe خادم حسابات. وجباتكِ والماء وأهدافكِ وتفاصيل مرحلتكِ محفوظة على الآيفون، وفي iCloud الخاص بكِ إن سجّلتِ الدخول بحساب Apple. بلا إعلانات ولا تحليلات ولا تتبّع، ولا نبيع معلوماتكِ الشخصية ولا نشاركها أبدًا.',
      sections: [
        { h: 'ما يتعامل معه Rafe', li: ['الصحة واللياقة: المرحلة، ومواعيد الدورة، وموعد الولادة، وتاريخ ميلاد طفلكِ، والعمر والطول والوزن والنشاط والهدف والسعرات والماكروز والماء.', 'الوجبات: الأوصاف والصور التي تختارين تحليلها، والأسماء والملاحظات التي تحفظينها.', 'تسجيل الدخول بحساب Apple (اختياري): المعرّف والاسم والبريد الذي تشاركه Apple، ويبقى على جهازكِ.', 'المشتريات: هل Rafe Pro أو أحد المظاهر مفتوح.'] },
        { h: 'iCloud وتطبيق «صحتي»', p: ['مع تسجيل الدخول وتفعيل iCloud Drive، يحتفظ Rafe بنسخة في مجلد التطبيق الخاص داخل iCloud Drive الخاص بكِ. لا نستطيع رؤيتها. ولا تُزامَن صور الوجبات. ويمكنكِ إيقاف المزامنة من «أنتِ» ثم «الحساب».', 'إن سمحتِ بذلك، يقرأ Rafe مواعيد دورتكِ من «صحتي» ويكتب فيه ما تسجّلينه في Rafe. المواعيد المقروءة من «صحتي» تبقى على جهازكِ ولا تُرفع أبدًا.'] },
        { h: 'تقدير الوجبات', p: ['يحاول Rafe أولًا مطابقة الأطعمة المألوفة على جهازكِ. وإن احتاج إلى الذكاء الاصطناعي، وبعد أن تضغطي «سماح» فقط، يرسل وصف تلك الوجبة أو صورتها أو تسجيلها إلى Google Gemini. لا يُرسل اسمكِ ولا عمركِ ولا وزنكِ ولا مرحلتكِ ولا دورتكِ. ويمكنكِ إيقاف التقدير من تبويب «أنتِ»، وتبقى الإضافة اليدوية متاحة.', `تتعامل Google مع هذه البيانات وفق ${a('https://policies.google.com/privacy', 'سياسة الخصوصية')} وشروط الواجهة البرمجية لديها.`] },
        { h: 'خدمات أخرى', li: ['يستلم Open Food Facts وUSDA FoodData Central رقم الباركود الذي تمسحينه فقط.', 'تدير RevenueCat المشتريات بمعرّف مجهول والإيصالات ومعلومات أساسية عن الجهاز.', 'توفّر Apple المشتريات وتسجيل الدخول وiCloud و«صحتي».'] },
        { h: 'حذف بياناتكِ', p: ['افتحي «أنتِ» ثم «منطقة الخطر». يمكنكِ حذف بيانات المرحلة فقط، أو كل ما على هذا الآيفون، أو حسابكِ مع نسخة iCloud. ولا يمكن التراجع عن ذلك.'] },
        { h: 'قائمة انتظار أندرويد', p: [`تحفظ قائمة الانتظار في موقع Rafe بريدكِ ودولة تقريبية لدى Baserow، للإعلان عن نسخة أندرويد فقط. السياسة الكاملة لتطبيق Rafe وموقعه على ${a('https://rafeapp.surge.sh/privacy/', 'rafeapp.surge.sh/privacy')} (بالإنجليزية).`] },
      ],
    },
  },

  babymeter: {
    en: {
      updated: '13 December 2026',
      intro: 'Your baby’s growth and milestones are your family’s private story. Everything you add stays on your iPhone and in your own private iCloud. No ads, no analytics trackers, and we never sell or share your data.',
      sections: [
        { h: 'Where your data lives', p: ['Every profile, measurement, milestone, tooth, photo, video, moment and note is stored on your iPhone and in your own private iCloud database, so it stays in sync and comes back if you reinstall. That database belongs to your Apple account. We cannot see it, and we keep no copy.'] },
        { h: 'Family sharing', p: ['If you share a baby with your partner or family, BabyMeter uses Apple’s CloudKit sharing. Only people who open your invite link can see and add to that baby’s timeline, and you can stop sharing at any time in Settings.'] },
        { h: 'Sign in with Apple (optional)', p: ['You can use BabyMeter without signing in. If you do, the app keeps only the identifier Apple provides and, the first time, your first name, on your iPhone. It is not sent to us.'] },
        { h: 'Photos, camera and notifications', p: ['The app uses only the photos and videos you choose to add, and saves to your library only the cards and posters you export. Reminders are scheduled on your device; family updates arrive through Apple’s iCloud.'] },
        { h: 'Purchases', p: [`Apple processes subscriptions and the lifetime purchase. RevenueCat helps restore them, and receives an anonymous app user ID, your purchase history and basic device information, under ${a('https://www.revenuecat.com/privacy', 'its privacy policy')}.`] },
        { h: 'Health information', p: ['BabyMeter gives general information based on CDC, AAP and WHO guidance. It is not a medical device and does not diagnose.'] },
        { h: 'Children', p: ['BabyMeter is made for parents and caregivers, not for children to use. It stores information about your baby only because you add it, and only in your own storage.'] },
        { h: 'Deleting your data', p: ['Delete one baby in Settings, Delete data, or everything in Settings, Delete account. This removes the data from your iPhone and your iCloud.'] },
      ],
    },
    ar: {
      updated: '13 ديسمبر 2026',
      intro: 'نمو طفلك ومراحله قصة عائلتك الخاصة. كل ما تضيفه يبقى على الآيفون وفي iCloud الخاص بك. بلا إعلانات ولا أدوات تتبّع، ولا نبيع بياناتك ولا نشاركها أبدًا.',
      sections: [
        { h: 'أين تُحفظ بياناتك', p: ['كل ملف وقياس ومرحلة نمو وسنّ وصورة وفيديو ولحظة وملاحظة محفوظة على جهازك وفي قاعدة بيانات iCloud الخاصة بك، فتبقى متزامنة وتعود إن أعدت تثبيت التطبيق. تلك القاعدة تتبع حساب Apple الخاص بك. لا نستطيع رؤيتها ولا نحتفظ بنسخة منها.'] },
        { h: 'المشاركة العائلية', p: ['إذا شاركت طفلك مع شريكك أو عائلتك، يستخدم BabyMeter مشاركة CloudKit من Apple. لا يرى الخط الزمني للطفل ولا يضيف إليه إلا من يفتح رابط الدعوة، ويمكنك إيقاف المشاركة متى شئت من الإعدادات.'] },
        { h: 'تسجيل الدخول بحساب Apple (اختياري)', p: ['يمكنك استخدام BabyMeter دون تسجيل دخول. وإن سجّلت، يحتفظ التطبيق على جهازك بالمعرّف الذي توفّره Apple وباسمك الأول في المرة الأولى فقط. ولا يُرسل ذلك إلينا.'] },
        { h: 'الصور والكاميرا والإشعارات', p: ['يستخدم التطبيق الصور والفيديوهات التي تختار إضافتها فقط، ولا يحفظ في مكتبتك إلا البطاقات والملصقات التي تصدّرها. التذكيرات مجدولة على جهازك، وتحديثات العائلة تصل عبر iCloud من Apple.'] },
        { h: 'المشتريات', p: [`تعالج Apple الاشتراكات والشراء مدى الحياة. وتساعد RevenueCat في استعادتها، ويصلها معرّف مجهول وسجل مشترياتك ومعلومات أساسية عن الجهاز، وفق ${a('https://www.revenuecat.com/privacy', 'سياسة الخصوصية لديها')}.`] },
        { h: 'المعلومات الصحية', p: ['يقدّم BabyMeter معلومات عامة مبنية على إرشادات CDC وAAP ومنظمة الصحة العالمية. ليس جهازًا طبيًا ولا يشخّص.'] },
        { h: 'الأطفال', p: ['صُمّم BabyMeter للوالدين ومقدّمي الرعاية، لا ليستخدمه الأطفال. يحفظ معلومات عن طفلك لأنك أضفتها فقط، وفي مساحتك أنت فقط.'] },
        { h: 'حذف بياناتك', p: ['احذف طفلًا واحدًا من الإعدادات ثم «حذف البيانات»، أو كل شيء من الإعدادات ثم «حذف الحساب». يزيل ذلك البيانات من جهازك ومن iCloud.'] },
      ],
    },
  },

  justsummarize: {
    en: {
      updated: '31 December 2026',
      intro: 'JustSummarize needs no account and has no ads, no analytics and no tracking. Your library stays on your iPhone, and in your own iCloud Drive if you choose to sign in.',
      sections: [
        { h: 'What stays on your device', p: ['Your summaries, source text, questions, flashcards, tags and settings. Deleting an item or the app deletes it.', 'Your credit balance is the exception: it is kept in your iPhone’s Keychain and can remain after you delete the app, so credits you bought aren’t lost. Your device backups may include this data, under your Apple settings.'] },
        { h: 'Cloud summaries, questions and flashcards', p: ['Only after you allow it, for example for Arabic or on iPhones without Apple Intelligence: the text being processed, its title, the mode and language, a random install ID and your anonymous purchase ID go to our server, which runs an AI model on Cloudflare Workers AI to produce the result.', 'We do not store or log this content. Under Cloudflare’s published terms it is kept only as long as needed to answer, and it is not used to train AI models.'] },
        { h: 'Briefs', p: ['Only after you allow it, separately: the subject you type, the language, a random install ID and your anonymous purchase ID go to our server. The server finds open sources such as Wikipedia and Europe PMC, and an AI model writes the brief from them.', 'Outside the European Economic Area, the United Kingdom and Switzerland, the subject and those sources are processed by Google Gemini’s free service: Google may use what it receives to improve its products, and people at Google may read it, so don’t type anything personal or confidential. Inside those places, Cloudflare Workers AI is used instead. Your documents, summaries and questions are never sent to Google.', 'A finished brief is kept on the server for up to 30 days, so the next person who asks about the same subject gets it at once. It is not linked to you, and what you typed is not kept. The name of the subject is.'] },
        { h: 'News bulletins', p: ['Your iPhone asks our server for the day’s bulletin by field, language and, for “My country”, the country you chose with a random install ID. Bulletins are the same for everyone. For three days the server remembers which bulletins were opened or played (field, language and, for “My country”, the country), without who asked, so it can prepare them each morning. The voice is synthetic: a recording made with Google’s AI from the bulletin’s text, or your iPhone’s own voice.'] },
        { h: 'YouTube and web links', p: ['Your iPhone reads a video’s public captions as text, directly from YouTube. If that fails, and you have allowed cloud processing, the video’s ID goes to our server, which reads the captions instead. The video and its sound are never saved.', 'For a web link, your iPhone loads the page directly, so that website sees an ordinary visit.'] },
        { h: 'Speech to text', p: ['Recordings are transcribed on the device where possible. For some languages, including Arabic on many devices, Apple’s speech recognition service processes the audio under Apple’s privacy policy. We never receive your audio.'] },
        { h: 'Sign in with Apple and iCloud (optional)', p: ['Apple tells the app a private user ID and, the first time, your name and email if you share them. They stay on your iPhone. We do not receive them and have no account database.', 'After you sign in, your library can be saved as one file in the app’s iCloud Drive container, in your own iCloud account, so your devices can share it. A profile photo you choose is part of that file. Apple processes it under its privacy policy, and we cannot see or reach it. Credits are not synced.'] },
        { h: 'Purchases', p: [`Apple processes payment. RevenueCat receives purchase records linked to an anonymous ID, under ${a('https://www.revenuecat.com/privacy', 'its privacy policy')}, so your credits can be added and an earlier subscription recognized.`] },
        { h: 'Limits and security', p: ['To prevent abuse the server keeps daily request counts against the install ID and a hashed form of your IP address. They expire after 48 hours. Connections use HTTPS. Our hosting provider, Cloudflare, processes requests to deliver the service.'] },
        { h: 'Your choices', p: ['Turn cloud processing or Briefs off on the You page at any time, or choose “On-device only”. From the same page you can turn sync off, sign out, or use “Delete synced copy”.'] },
        { h: 'Children', p: ['The app is not directed at children under 13.'] },
      ],
    },
    ar: {
      updated: '31 ديسمبر 2026',
      intro: 'لا يحتاج JustSummarize إلى حساب، وليس فيه إعلانات ولا تحليلات ولا تتبّع. مكتبتك تبقى على هاتفك، وفي iCloud Drive الخاص بك إن اخترت تسجيل الدخول.',
      sections: [
        { h: 'ما يبقى على جهازك', p: ['ملخصاتك ونصوص المصادر وأسئلتك وبطاقات المراجعة والوسوم والإعدادات. حذف العنصر أو التطبيق يحذفها.', 'ويُستثنى رصيد الكريدت: يُحفظ في سلسلة المفاتيح على هاتفك وقد يبقى بعد حذف التطبيق حتى لا يضيع ما اشتريته. وقد تشمل النسخ الاحتياطية لجهازك هذه البيانات حسب إعدادات Apple لديك.'] },
        { h: 'التلخيص والأسئلة والبطاقات السحابية', p: ['بعد موافقتك فقط، مثلًا للغة العربية أو للأجهزة التي لا تدعم Apple Intelligence: يُرسل النص المطلوب معالجته وعنوانه والنمط واللغة ومعرّف تثبيت عشوائي ومعرّف مشتريات مجهول إلى خادمنا، الذي يشغّل نموذج ذكاء اصطناعي على Cloudflare Workers AI لإنتاج النتيجة.', 'نحن لا نخزّن هذا المحتوى ولا نسجّله. ووفق شروط Cloudflare المنشورة لا يُحتفظ به إلا بقدر ما يلزم للرد، ولا يُستخدم لتدريب نماذج الذكاء الاصطناعي.'] },
        { h: 'الموجزات', p: ['بعد موافقة منفصلة منك فقط: يُرسل الموضوع الذي تكتبه واللغة ومعرّف تثبيت عشوائي ومعرّف مشتريات مجهول إلى خادمنا. يبحث الخادم عن مصادر مفتوحة مثل ويكيبيديا وEurope PMC، ثم يكتب نموذج ذكاء اصطناعي الموجز منها.', 'خارج المنطقة الاقتصادية الأوروبية والمملكة المتحدة وسويسرا، تعالج خدمة Google Gemini المجانية الموضوع وتلك المصادر: وقد تستخدم Google ما يصلها لتحسين منتجاتها وقد يطّلع عليه أشخاص يعملون لديها، فلا تكتب شيئًا شخصيًّا أو سرّيًّا. أما داخل تلك المناطق فتُستخدم Cloudflare Workers AI بدلًا منها. مستنداتك وملخصاتك وأسئلتك لا تُرسل إلى Google أبدًا.', 'يُحفظ الموجز الجاهز على الخادم حتى 30 يومًا ليصل فورًا إلى من يسأل بعدك عن الموضوع نفسه. لا يرتبط بك، ولا يُحفظ ما كتبته، بل يُحفظ اسم الموضوع فقط.'] },
        { h: 'نشرات الأخبار', p: ['يطلب هاتفك نشرة اليوم من خادمنا حسب المجال واللغة، ولنشرة «بلدي» يُرسل البلد الذي اخترته مع معرّف تثبيت عشوائي. النشرة واحدة للجميع. ويتذكّر الخادم ثلاثة أيام أي النشرات فُتحت أو شُغّلت (المجال واللغة، والبلد لنشرة «بلدي») دون من طلبها، ليجهّزها كل صباح. والصوت اصطناعي: تسجيل يُنتَج بذكاء Google الاصطناعي من نص النشرة، أو صوت هاتفك نفسه.'] },
        { h: 'يوتيوب وروابط الويب', p: ['يقرأ هاتفك الترجمات العامة للفيديو كنص مباشرة من يوتيوب. وإن تعذّر ذلك وكنت قد وافقت على المعالجة السحابية، يُرسل معرّف الفيديو إلى خادمنا ليقرأ الترجمات بدلًا منه. ولا يُحفظ الفيديو ولا صوته أبدًا.', 'أما رابط الويب فيفتح هاتفك صفحته مباشرة، فيراها الموقع كزيارة عادية.'] },
        { h: 'تحويل الكلام إلى نص', p: ['يتم على الجهاز متى أمكن. وفي بعض اللغات، ومنها العربية على كثير من الأجهزة، تعالج خدمة Apple للتعرّف على الكلام الصوتَ وفق سياسة خصوصية Apple. نحن لا نستلم صوتك أبدًا.'] },
        { h: 'تسجيل الدخول بحساب Apple وiCloud (اختياري)', p: ['تعطي Apple التطبيق معرّف مستخدم خاصًّا، وفي أول مرة اسمك وبريدك إن شاركتهما. تبقى على هاتفك ولا نستلمها، وليس لدينا قاعدة بيانات حسابات.', 'وبعد تسجيل الدخول يمكن حفظ مكتبتك كملف واحد في حاوية iCloud Drive الخاصة بالتطبيق داخل حسابك لتتشاركها أجهزتك. وصورة الملف الشخصي التي تختارها جزء من هذا الملف. تعالجه Apple وفق سياسة خصوصيتها، ولا نستطيع رؤيته أو الوصول إليه. ولا يُزامَن الرصيد.'] },
        { h: 'المشتريات', p: [`تعالج Apple الدفع، وتستلم RevenueCat سجلات الشراء مرتبطة بمعرّف مجهول، وفق ${a('https://www.revenuecat.com/privacy', 'سياسة الخصوصية لديها')}، لإضافة رصيدك والتعرّف على أي اشتراك سابق.`] },
        { h: 'الحدود والأمان', p: ['لمنع إساءة الاستخدام يحتفظ الخادم بعدّاد يومي للطلبات مرتبط بمعرّف التثبيت وبصيغة مشفّرة من عنوان IP، ويُحذف بعد 48 ساعة. الاتصال عبر HTTPS، ويعالج مزوّد الاستضافة Cloudflare الطلبات لتقديم الخدمة.'] },
        { h: 'خياراتك', p: ['يمكنك إيقاف المعالجة السحابية أو الموجزات من صفحة «أنت» في أي وقت، أو اختيار «على الجهاز فقط». ومن الصفحة نفسها يمكنك إيقاف المزامنة أو تسجيل الخروج أو استخدام «حذف النسخة المتزامنة».'] },
        { h: 'الأطفال', p: ['التطبيق غير موجّه لمن هم دون 13 عامًا.'] },
      ],
    },
  },

  site: {
    en: {
      intro: 'This website sets no cookies, runs no analytics, and loads nothing from anyone else as you browse: the fonts, the pictures and the 3D all come from this same address.',
      sections: [
        { h: 'This website', p: ['Your browser remembers one thing here, the language you picked, and keeps it on your device. Like every website, the company that hosts these pages sees your IP address when you visit. If you write to us, we use your address only to answer you.'] },
        { h: 'Barq for Android', p: ['GitHub keeps the Android app and counts how many copies it has given out. When you press the Android button, and only then, your browser asks GitHub for the file and for that count, so GitHub sees your IP address. We see the total and nothing about you.'] },
      ],
    },
    ar: {
      intro: 'لا يضع هذا الموقع ملفات ارتباط، ولا يستخدم تحليلات، ولا يجلب شيئًا من جهة أخرى وأنت تتصفّح: الخطوط والصور والمشاهد ثلاثية الأبعاد كلها من العنوان نفسه.',
      sections: [
        { h: 'هذا الموقع', p: ['يتذكر متصفحك هنا شيئًا واحدًا، هو اللغة التي اخترتها، ويبقيه على جهازك. وكأي موقع، ترى الشركة المستضيفة عنوان IP عند زيارتك. وإن راسلتنا، نستخدم عنوانك للرد عليك فقط.'] },
        { h: 'برق للأندرويد', p: ['ملف تطبيق الأندرويد محفوظ لدى GitHub، وهو يعدّ النسخ التي أعطاها. عندما تضغط زر الأندرويد، وعندها فقط، يطلب متصفحك من GitHub الملف وهذا العدد، فيرى GitHub عنوان IP الخاص بك. نحن نرى المجموع فقط، ولا شيء عنك.'] },
      ],
    },
  },
}

export const SUPPORT: Record<AppId, Record<Lang, Doc>> = {
  tanzeel: {
    en: {
      intro: 'Saving, unpacking and finding your files.',
      sections: [
        { h: 'How do I save a file?', p: ['Tap the plus button and paste one link or several. Or open the page in the built-in browser and tap the file. From Safari or any other app, use the share sheet and choose Save with Tanzeel.'] },
        { h: 'Does it carry on when I lock the screen?', p: ['Yes. iOS itself carries the transfer, so it goes on with the screen locked or another app open. The one exception: if you swipe Tanzeel away in the app switcher, iOS stops it. Open Tanzeel again and it continues from the same point.'] },
        { h: 'The link expired halfway', p: ['With Tanzeel Pro, open the page again or paste a fresh link to the same file. Tanzeel recognizes it and continues instead of starting over.'] },
        { h: 'How do I unpack a ZIP?', p: ['Tap the archive in My Files and it opens into a folder beside it. For a ZIP you received in Mail, WhatsApp or Files, choose Tanzeel in the share sheet.'] },
        { h: 'Where are my files?', p: ['In Tanzeel under My Files, and in the Files app under On My iPhone, Tanzeel.'] },
        { h: 'Which sites does it work with?', p: ['Sites that let you save their files. It does not work with social networks or streaming services, and it does not bypass protection. Please save only what you own or have permission to keep.'] },
        { h: 'How do I manage or cancel Tanzeel Pro?', p: ['In your iPhone’s Settings, tap your name, then Subscriptions, then Tanzeel. On a new phone, open the Pro page and restore your purchase.'] },
      ],
    },
    ar: {
      intro: 'الحفظ وفك الضغط والعثور على ملفاتك.',
      sections: [
        { h: 'كيف أحفظ ملفًا؟', p: ['اضغط زر الزائد والصق رابطًا أو عدة روابط. أو افتح الصفحة في المتصفح المدمج واضغط الملف. ومن Safari أو أي تطبيق آخر، استخدم قائمة المشاركة واختر «حفظ بواسطة Tanzeel».'] },
        { h: 'هل يكمل عندما أقفل الشاشة؟', p: ['نعم. ينفّذ نظام iOS النقل بنفسه، فيستمر والشاشة مقفلة أو تطبيق آخر مفتوح. والاستثناء الوحيد: إن أغلقت Tanzeel بالسحب من قائمة التطبيقات المفتوحة يوقفه iOS. افتحه من جديد فيكمل من النقطة نفسها.'] },
        { h: 'انتهت صلاحية الرابط في المنتصف', p: ['مع Tanzeel Pro، افتح الصفحة من جديد أو الصق رابطًا جديدًا للملف نفسه. يتعرّف عليه Tanzeel ويكمل بدل أن يبدأ من الصفر.'] },
        { h: 'كيف أفك ضغط ملف ZIP؟', p: ['اضغط الأرشيف في «ملفاتي» فيُفتح في مجلد بجانبه. وإن وصلك ZIP في البريد أو واتساب أو «الملفات»، فاختر Tanzeel من قائمة المشاركة.'] },
        { h: 'أين ملفاتي؟', p: ['في Tanzeel ضمن «ملفاتي»، وفي تطبيق «الملفات» ضمن على الـ iPhone، ثم Tanzeel.'] },
        { h: 'مع أي مواقع يعمل؟', p: ['مع المواقع التي تسمح بحفظ ملفاتها. لا يعمل مع شبكات التواصل أو خدمات البث، ولا يتجاوز الحماية. احفظ فقط ما تملكه أو يحق لك الاحتفاظ به.'] },
        { h: 'كيف أدير Tanzeel Pro أو ألغيه؟', p: ['من إعدادات الآيفون اضغط اسمك، ثم الاشتراكات، ثم Tanzeel. وعلى هاتف جديد، افتح صفحة Pro واستعد مشترياتك.'] },
      ],
    },
  },

  barq: {
    en: {
      intro: 'Connecting two phones or a computer, and keeping the transfer fast.',
      sections: [
        { h: 'The phones don’t find each other', li: ['Keep them close, with Wi-Fi turned on. You don’t need to join a network.', 'On the other iPhone, open Barq and tap Receive.', 'On both iPhones, open Settings, then Barq, and turn on Local Network.'] },
        { h: 'The transfer is slow', li: ['Between two iPhones: swipe down from the top corner and tap the blue Wi-Fi button. The iPhone leaves the network, but Wi-Fi stays on.', 'With an Android: disconnect the Android from its Wi-Fi network and leave Wi-Fi on.'] },
        { h: 'Sending to a computer', p: [`Put the iPhone and the computer on the same Wi-Fi. In Barq, tap Send, choose your files, then tap Computer. Type the address you see into the computer’s browser, or into ${a('/barq/computer', 'Barq on your computer')}, and tap Yes on the iPhone. It needs Barq 1.4 or later.`] },
        { h: 'Can I leave Barq while it is sending?', li: ['Yes, with Barq 1.4 on iOS 26 or later. Files go on, and the iPhone shows how far they are in the Dynamic Island and on the Lock Screen. Pressing Stop there pauses them.', 'On an older iOS, keep Barq open until it is done.', 'Don’t swipe Barq away in the app switcher. That ends it.', 'If it stops anyway, open Barq again. It goes on where it stopped. If the computer’s browser says that it failed, press Resume there.'] },
        { h: 'Moving all your photos to a new phone', li: ['From an iPhone: tap Send, then All my photos, and choose the other phone. From an Android: connect it to the iPhone first, then tap All my photos.', 'Barq must be version 1.3 or later on both phones.', 'Allow Barq to see all photos, plug in both phones and keep Barq open. If it stops, start again: only what is missing goes.', 'Photos that are only in iCloud stay behind the first time. Barq tells you how many, and can fetch them if you ask. Hidden photos are not moved.'] },
        { h: 'Where are my files?', p: ['Photos and videos go to your Photos app. Everything else is in the Files app, in the Barq folder.'] },
        { h: 'The Android doesn’t have Barq', p: [`${a('/barq/android', 'Get the newest Barq for Android')} on that phone, open barq.apk and tap Install. If Android asks, allow your browser to install apps. It needs Android 10 or later.`, 'From another Android with Barq 1.4 or later: tap Give Barq there and scan the two codes with the other phone’s camera. That works without internet.', 'Or go without it: put both phones on the same Wi-Fi, tap the Android button in Barq, then Use the browser.'] },
      ],
    },
    ar: {
      intro: 'وصل هاتفين أو كمبيوتر، والحفاظ على سرعة النقل.',
      sections: [
        { h: 'الهاتفان لا يجدان بعضهما', li: ['قرّبهما وأبقِ الواي فاي مفعّلًا. لا حاجة للاتصال بأي شبكة.', 'في الآيفون الآخر، افتح برق واضغط «استقبال».', 'في كل آيفون، افتح الإعدادات ثم برق، وفعّل «الشبكة المحلية».'] },
        { h: 'النقل بطيء', li: ['بين جهازي آيفون: اسحب من زاوية الشاشة العلوية إلى الأسفل واضغط زر الواي فاي الأزرق. يخرج الآيفون من الشبكة ويبقى الواي فاي مفعّلًا.', 'مع أندرويد: اقطع اتصال الأندرويد بشبكة الواي فاي، وأبقِ الواي فاي نفسه مفعّلًا.'] },
        { h: 'الإرسال إلى كمبيوتر', p: [`ضع الآيفون والكمبيوتر على شبكة الواي فاي نفسها. في برق اضغط «إرسال»، واختر ملفاتك، ثم «كمبيوتر». اكتب العنوان الذي يظهر لك في متصفح الكمبيوتر، أو في صفحة ${a('/ar/barq/computer', 'برق على الكمبيوتر')}، ثم اضغط «نعم» على الآيفون. يحتاج إلى برق 1.4 أو أحدث.`] },
        { h: 'هل يمكنني الخروج من برق أثناء النقل؟', li: ['نعم، مع برق 1.4 على iOS 26 أو أحدث. يستمر النقل، ويُظهر لك الآيفون أين وصل في الجزيرة التفاعلية وعلى شاشة القفل. وزر الإيقاف هناك يوقفه مؤقتًا.', 'على إصدار iOS أقدم أبقِ برق مفتوحًا حتى ينتهي.', 'لا تسحب برق إلى الأعلى من قائمة التطبيقات المفتوحة، فذلك ينهيه.', 'إذا توقف رغم ذلك فافتح برق من جديد، وسيكمل من حيث توقف. وإذا قال متصفح الكمبيوتر إنه فشل فاضغط «استئناف» هناك.'] },
        { h: 'نقل كل صورك إلى هاتف جديد', li: ['من الآيفون: اضغط «إرسال» ثم «كل صوري» واختر الهاتف الآخر. ومن الأندرويد: اربطه بالآيفون أولًا ثم اضغط «كل صوري».', 'يجب أن يكون برق بالإصدار 1.3 أو أحدث على الهاتفين.', 'اسمح لبرق برؤية كل الصور، وضع الهاتفين على الشاحن وأبقِ برق مفتوحًا. وإن توقف فابدأ من جديد: ينتقل الناقص فقط.', 'الصور الموجودة في iCloud فقط تبقى في المرة الأولى. يخبرك برق بعددها ويحضرها إن طلبت. ولا تنتقل الصور المخفية.'] },
        { h: 'أين ملفاتي؟', p: ['الصور والفيديو في تطبيق الصور. وباقي الملفات في تطبيق «الملفات» داخل مجلد برق.'] },
        { h: 'الأندرويد ليس عليه برق', p: [`${a('/barq/android', 'احصل على أحدث نسخة من برق للأندرويد')} على ذلك الهاتف، ثم افتح barq.apk واضغط «تثبيت». وإن سألك أندرويد، فاسمح للمتصفح بتثبيت التطبيقات. يحتاج إلى أندرويد 10 أو أحدث.`, 'من أندرويد آخر عليه برق 1.4 أو أحدث: اضغط فيه «أهدِ برق» وامسح الرمزين بكاميرا الهاتف الآخر. يعمل ذلك بلا إنترنت.', 'أو من دون تثبيت: ضع الهاتفين على شبكة الواي فاي نفسها، واضغط زر الأندرويد في برق، ثم «استخدم المتصفح».'] },
      ],
    },
  },

  merula: {
    en: {
      intro: 'Adding films, and getting the right subtitles.',
      sections: [
        { h: 'How do I add videos?', p: ['Tap the plus sign on the first screen. Choose files, add a whole folder, or open the address of a video. You can also share a video from another app and choose Merula. Files stay where they are.'] },
        { h: 'How do subtitles work?', p: ['Choose your main language in Settings, under Subtitles. When a film opens, Merula looks inside the video, then next to it, then online. If the match is not certain, it shows you what it found and you pick. The file name matters: “Low Tide 2024” finds more than “video1”.'] },
        { h: 'The subtitles come too early or too late', p: ['Tap Subtitles in the player and use Timing. Your correction is remembered for that video.'] },
        { h: 'A video will not play', p: ['Make sure the whole file has arrived, then try again. Films bought or rented in another app are protected and only play there. If a file plays elsewhere but not in Merula, write to us with its type.'] },
        { h: 'How do I use it on a table with iPhone Duo?', p: ['Open a film, fold the phone half way and stand it up. The film moves above the fold and the controls below it.'] },
        { h: 'How do I delete my history?', p: ['Settings, Privacy, Clear Watch History.'] },
      ],
    },
    ar: {
      intro: 'إضافة الأفلام، والحصول على الترجمة الصحيحة.',
      sections: [
        { h: 'كيف أضيف الفيديوهات؟', p: ['اضغط علامة الزائد في الشاشة الأولى. اختر ملفات، أو أضف مجلدًا كاملًا، أو افتح عنوان فيديو. ويمكنك أيضًا مشاركة فيديو من تطبيق آخر واختيار ميرولا. تبقى الملفات في مكانها.'] },
        { h: 'كيف تعمل الترجمة؟', p: ['اختر لغتك الأساسية من الإعدادات، ثم الترجمة. عند فتح الفيلم تبحث ميرولا داخل الفيديو، ثم بجانبه، ثم على الإنترنت. وإن لم يكن التطابق مؤكدًا تعرض لك ما وجدته لتختار. اسم الملف مهم: اسم مثل “Low Tide 2024” يعطي نتائج أكثر من “video1”.'] },
        { h: 'الترجمة متقدمة أو متأخرة', p: ['اضغط «الترجمة» في المشغّل واستخدم «التوقيت». يُحفظ تعديلك لذلك الفيديو.'] },
        { h: 'الفيديو لا يعمل', p: ['تأكد من وصول الملف كاملًا ثم حاول مجددًا. الأفلام المشتراة أو المستأجرة من تطبيق آخر محمية ولا تعمل إلا فيه. وإن كان الملف يعمل في مكان آخر ولا يعمل في ميرولا، فراسلنا واذكر نوعه.'] },
        { h: 'كيف أستخدمه على الطاولة مع iPhone Duo؟', p: ['افتح فيلمًا، واطوِ الهاتف إلى نصفه وأوقفه. ينتقل الفيلم فوق الطيّة وأزرار التحكم تحتها.'] },
        { h: 'كيف أحذف سجل المشاهدة؟', p: ['الإعدادات، ثم الخصوصية، ثم مسح سجل المشاهدة.'] },
      ],
    },
  },

  rafe: {
    en: {
      intro: 'Your season, your target and your meals.',
      sections: [
        { h: 'Getting started', p: ['Choose your season (cycle, pregnancy, nursing or everyday) and add your age, height, weight, activity and goal. Sign in with Apple is optional. Then tap the plus button and describe your first meal.'] },
        { h: 'How is my daily target calculated?', p: ['Tap your target on Home, then How your target is calculated. Rafe uses your resting energy (Mifflin-St Jeor for women) and your activity, adjusts for your goal, then adds what your stage needs. Weight loss is paused in pregnancy, there is no deficit in the first eight weeks of nursing, and a clinician’s target, if you add one, always wins.'] },
        { h: 'Estimates aren’t working', li: ['Check that AI meal estimates is on in the You tab. Without it, Rafe uses on-device matches only.', 'For photos, allow camera access in Settings, Rafe. Good light and the whole plate in frame help.', 'Some products aren’t in public food databases yet. Describe the food instead, or add it by hand.'] },
        { h: 'A new iPhone', p: ['Sign in to Rafe with the same Apple Account and your data returns from your private iCloud Drive. Meal photos stay on the iPhone that took them.'] },
        { h: 'Managing or cancelling Rafe Pro', p: ['In your iPhone’s Settings, tap your name, then Subscriptions, then Rafe. Cancel at least 24 hours before renewal. If you switched phones, open the Pro page and tap Restore purchases.'] },
        { h: 'Your health comes first', p: ['Rafe gives general nutrition information and is not medical advice. Talk to a clinician about medical conditions, pregnancy or nursing decisions. In an emergency, call your local emergency number.'] },
      ],
    },
    ar: {
      intro: 'موسمكِ وهدفكِ ووجباتكِ.',
      sections: [
        { h: 'البداية', p: ['اختاري موسمكِ (الدورة أو الحمل أو الرضاعة أو الأيام العادية) وأضيفي العمر والطول والوزن والنشاط والهدف. تسجيل الدخول بحساب Apple اختياري. ثم اضغطي زر الزائد وصِفي أول وجبة.'] },
        { h: 'كيف يُحسب هدفي اليومي؟', p: ['اضغطي هدفكِ في الشاشة الرئيسية ثم «كيف يُحسب هدفكِ». يستخدم Rafe طاقة الراحة (معادلة Mifflin-St Jeor للنساء) ونشاطكِ، ويعدّلها حسب هدفكِ، ثم يضيف ما تحتاجه مرحلتكِ. تتوقف خسارة الوزن في الحمل، ولا عجز في أول ثمانية أسابيع من الرضاعة، وإن أضفتِ هدفًا من طبيبتكِ فهو المقدَّم دائمًا.'] },
        { h: 'التقدير لا يعمل', li: ['تأكدي من تفعيل تقدير الوجبات بالذكاء الاصطناعي في تبويب «أنتِ». من دونه يستخدم Rafe المطابقات الموجودة على الجهاز فقط.', 'للصور، اسمحي بالكاميرا من الإعدادات ثم Rafe. الإضاءة الجيدة وظهور الطبق كاملًا يساعدان.', 'بعض المنتجات غير موجودة في قواعد الأطعمة العامة بعد. صِفي الطعام بدلًا من ذلك أو أضيفيه يدويًا.'] },
        { h: 'آيفون جديد', p: ['سجّلي الدخول إلى Rafe بحساب Apple نفسه فتعود بياناتكِ من iCloud Drive الخاص بكِ. تبقى صور الوجبات على الجهاز الذي التقطها.'] },
        { h: 'إدارة Rafe Pro أو إلغاؤه', p: ['من إعدادات الآيفون اضغطي اسمكِ، ثم الاشتراكات، ثم Rafe. ألغي قبل التجديد بـ 24 ساعة على الأقل. وإن غيّرتِ هاتفكِ فافتحي صفحة Pro واضغطي «استعادة المشتريات».'] },
        { h: 'صحتكِ أولًا', p: ['يقدّم Rafe معلومات غذائية عامة وليس نصيحة طبية. تحدّثي مع مختص عن الحالات المرضية وقرارات الحمل والرضاعة. وفي الطوارئ اتصلي برقم الطوارئ في بلدكِ.'] },
      ],
    },
  },

  babymeter: {
    en: {
      intro: 'Your baby’s data, sharing with your partner, and BabyMeter Plus.',
      sections: [
        { h: 'Do I need an account?', p: ['No. Add your baby and start. Sign in with Apple is optional and only keeps your first name on your iPhone.'] },
        { h: 'Will I lose my data if I change phones?', p: ['No, as long as iCloud is on. BabyMeter keeps your baby’s data in your own private iCloud, so it comes back when you reinstall or sign in on a new iPhone.'] },
        { h: 'How do Mum and Dad share one timeline?', p: ['With BabyMeter Plus, open Settings, Family, and send the invite link. Whoever opens it joins the same baby, and each of you gets a note when the other adds a moment, a first or a tooth.'] },
        { h: 'Can I track more than one baby?', p: ['Yes. Add another baby from Settings with BabyMeter Plus.'] },
        { h: 'What is BabyMeter Plus, and how do I cancel?', p: ['Plus unlocks the full guide, every milestone age, growth percentiles, family sharing, unlimited photo memories, the photo widget and every poster style. It comes yearly, monthly or as one lifetime purchase. To cancel a subscription, open your iPhone’s Settings, tap your name, then Subscriptions.'] },
        { h: 'Is this medical advice?', p: ['No. BabyMeter is made by a pediatrician and based on CDC, AAP and WHO guidance, but it gives general information and does not diagnose. If you are worried about your baby, call your doctor. In an emergency, call your local emergency number.'] },
      ],
    },
    ar: {
      intro: 'بيانات طفلك، والمشاركة مع شريكك، وBabyMeter Plus.',
      sections: [
        { h: 'هل أحتاج إلى حساب؟', p: ['لا. أضف طفلك وابدأ. تسجيل الدخول بحساب Apple اختياري، ولا يحتفظ إلا باسمك الأول على جهازك.'] },
        { h: 'هل أفقد بياناتي إن غيّرت هاتفي؟', p: ['لا، ما دام iCloud مفعّلًا. يحفظ BabyMeter بيانات طفلك في iCloud الخاص بك، فتعود عند إعادة التثبيت أو تسجيل الدخول على آيفون جديد.'] },
        { h: 'كيف يتشارك الأم والأب خطًا زمنيًا واحدًا؟', p: ['مع BabyMeter Plus، افتح الإعدادات ثم «العائلة» وأرسل رابط الدعوة. من يفتحه ينضم إلى الطفل نفسه، ويصل كلًّا منكما تنبيه عندما يضيف الآخر لحظة أو «أول مرة» أو سنًّا.'] },
        { h: 'هل يمكنني متابعة أكثر من طفل؟', p: ['نعم. أضف طفلًا آخر من الإعدادات مع BabyMeter Plus.'] },
        { h: 'ما هو BabyMeter Plus وكيف ألغيه؟', p: ['يفتح Plus الدليل كاملًا، ومراحل النمو لكل الأعمار، ومئينات النمو، والمشاركة العائلية، وذكريات مصوّرة بلا حد، وأداة الصور، وكل أشكال الملصقات. يتوفر سنويًا أو شهريًا أو بشراء واحد مدى الحياة. لإلغاء الاشتراك افتح إعدادات الآيفون، ثم اسمك، ثم الاشتراكات.'] },
        { h: 'هل هذه نصيحة طبية؟', p: ['لا. صنع BabyMeter طبيب أطفال، وهو مبني على إرشادات CDC وAAP ومنظمة الصحة العالمية، لكنه يقدّم معلومات عامة ولا يشخّص. إن كنت قلقًا على طفلك فاتصل بطبيبك. وفي الطوارئ اتصل برقم الطوارئ في بلدك.'] },
      ],
    },
  },

  justsummarize: {
    en: {
      intro: 'Summaries, briefs, the daily news and your credits.',
      sections: [
        { h: 'Do I need an account?', p: ['No. Sign in with Apple is optional; it only keeps your library in sync through your own iCloud.'] },
        { h: 'Why does it ask about cloud processing?', p: ['Your iPhone may not support Apple Intelligence, or the language (such as Arabic) is not supported on the device. Nothing is sent until you allow it.'] },
        { h: 'What is a brief?', p: ['Open Briefs and type any subject. Quick gives you the idea, Exam covers every side of it. If the subject is in the news you get its story from the beginning to its latest events. The small number on each line opens the source it came from.'] },
        { h: 'How do I hear the news?', p: ['Open Briefs, pick a field or your country and press play. It goes on with the screen locked. Where a recording isn’t available, your iPhone’s own voice reads it.'] },
        { h: 'A YouTube video or web page can’t be summarized', p: ['The video has no captions, or YouTube summaries are temporarily unavailable. Some websites require sign-in or build the page with scripts: copy the article’s text and paste it.'] },
        { h: 'What is free, and what uses a credit?', p: ['You start with 10 credits, a gift that opens the whole app. One saved summary or brief uses one credit, and one that fails costs nothing. Questions (20 per summary, then 1 credit for 20 more), flashcards and exports are included, and you can change a summary’s style or length 3 times for free. News bulletins are free.'] },
        { h: 'How do I get more credits?', p: ['Tap the credit counter on Home, or “Add credits” on the You page. Packs are one-time purchases of 50, 100 or 200 credits, and they never expire. Credits stay on the iPhone where you bought them, even if you delete the app and install it again.'] },
        { h: 'I paid and the credits didn’t appear', p: ['If the purchase needs approval (Ask to Buy), the credits arrive once it is approved. Otherwise close and reopen the app while online, and write to us if they are still missing.'] },
        { h: 'I subscribed to an earlier version', p: ['Your summaries stay unlimited while the subscription is active. If the app doesn’t show it, open You and choose “Restore an earlier subscription” with the same Apple Account. To cancel, open your iPhone’s Settings, tap your name, then Subscriptions.'] },
        { h: 'Are summaries always right?', p: ['No. Check important facts, especially medical ones, against the source.'] },
      ],
    },
    ar: {
      intro: 'الملخصات والموجزات وأخبار اليوم ورصيدك.',
      sections: [
        { h: 'هل أحتاج إلى حساب؟', p: ['لا. تسجيل الدخول بحساب Apple اختياري، ويفيد فقط في مزامنة مكتبتك عبر iCloud الخاص بك.'] },
        { h: 'لماذا يسألني عن المعالجة السحابية؟', p: ['قد لا يدعم هاتفك Apple Intelligence، أو لا تكون اللغة (مثل العربية) مدعومة على الجهاز. لا يُرسل شيء قبل موافقتك.'] },
        { h: 'ما هو الموجز؟', p: ['افتح «الموجزات» واكتب أي موضوع. «سريع» يعطيك الفكرة، و«امتحان» يغطي كل جوانبها. وإن كان الموضوع في الأخبار تصلك قصته من بدايتها إلى آخر أحداثها. والرقم الصغير عند كل سطر يفتح المصدر الذي جاء منه.'] },
        { h: 'كيف أستمع إلى الأخبار؟', p: ['افتح «الموجزات» واختر مجالًا أو بلدك واضغط تشغيل. تستمر النشرة والشاشة مقفلة. وحيث لا يتوفر تسجيل، يقرؤها صوت هاتفك نفسه.'] },
        { h: 'تعذّر تلخيص فيديو يوتيوب أو صفحة ويب', p: ['قد لا يحتوي الفيديو على ترجمات، أو يكون تلخيص يوتيوب غير متاح مؤقتًا. وبعض المواقع تتطلب تسجيل الدخول: انسخ نص المقال والصقه.'] },
        { h: 'ما المجاني، وما الذي يستهلك الكريدت؟', p: ['تبدأ بـ 10 كريدت هديةً، والتطبيق مفتوح لك كاملًا. كل ملخص أو موجز يُحفظ يستهلك كريدت واحدًا، والفاشل لا يكلّف شيئًا. الأسئلة (20 لكل ملخص، ثم كريدت واحد لكل 20 إضافية) وبطاقات المراجعة والتصدير مشمولة، ويمكنك تغيير نمط الملخص أو طوله 3 مرات مجانًا. ونشرات الأخبار مجانية.'] },
        { h: 'كيف أحصل على كريدت إضافي؟', p: ['اضغط عدّاد الرصيد في الصفحة الرئيسية، أو «أضف كريدت» من صفحة «أنت». الباقات شراء لمرة واحدة: 50 أو 100 أو 200، ولا تنتهي صلاحيتها. ويبقى الرصيد على الهاتف الذي اشتريت منه، حتى لو حذفت التطبيق وأعدت تثبيته.'] },
        { h: 'دفعت ولم يظهر الرصيد', p: ['إذا احتاج الشراء إلى موافقة (Ask to Buy) يصل الرصيد بعد الموافقة. وإلا فأغلق التطبيق وافتحه وأنت متصل بالإنترنت، وراسلنا إن لم يظهر.'] },
        { h: 'اشتركت في إصدار سابق', p: ['تبقى ملخصاتك غير محدودة ما دام الاشتراك فعّالًا. إن لم يظهر، استخدم «استعادة اشتراك سابق» من صفحة «أنت» بنفس حساب Apple. وللإلغاء افتح إعدادات الآيفون واضغط اسمك ثم الاشتراكات.'] },
        { h: 'هل الملخصات صحيحة دائمًا؟', p: ['لا. تحقّق من المعلومات المهمة، خاصة الطبية، من المصدر.'] },
      ],
    },
  },
}
