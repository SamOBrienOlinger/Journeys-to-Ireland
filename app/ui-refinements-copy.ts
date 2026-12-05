import type { Language } from "./i18n";

type EntryCopy = {
  heroIntro: string; findJourney: string; exploreInfo: string;
  howTitle: string; how2: string; routeEyebrow: string; routeTitle: string;
};

/** New interface translations are identified as awaiting fluent-speaker review. */
export const uiRefinements: Record<Language, EntryCopy> = {
  en: {
    heroIntro: "Explore fictional journeys to understand moving to and settling in Ireland, or go straight to trusted practical information.",
    findJourney: "Explore a journey", exploreInfo: "Find practical information",
    howTitle: "Consider a decision. Explore its consequences.", how2: "Explore a decision and its consequences",
    routeEyebrow: "Find a story to explore", routeTitle: "Which journey would you like to explore?",
  },
  ga: {
    heroIntro: "Fiosraigh turais fhicseanúla chun bogadh go hÉirinn agus socrú inti a thuiscint, nó téigh díreach chuig eolas praiticiúil iontaofa.",
    findJourney: "Fiosraigh turas", exploreInfo: "Aimsigh eolas praiticiúil",
    howTitle: "Déan machnamh ar chinneadh. Fiosraigh a iarmhairtí.", how2: "Fiosraigh cinneadh agus a iarmhairtí",
    routeEyebrow: "Aimsigh scéal le fiosrú", routeTitle: "Cén turas ar mhaith leat a fhiosrú?",
  },
  ar: {
    heroIntro: "استكشف رحلات خيالية لفهم الانتقال إلى أيرلندا والاستقرار فيها، أو انتقل مباشرة إلى معلومات عملية موثوقة.",
    findJourney: "استكشف رحلة", exploreInfo: "اعثر على معلومات عملية",
    howTitle: "تأمل قراراً. استكشف نتائجه.", how2: "استكشف قراراً ونتائجه",
    routeEyebrow: "اختر قصة لاستكشافها", routeTitle: "أي رحلة تود استكشافها؟",
  },
  zh: {
    heroIntro: "通过虚构人物的旅程了解如何迁往爱尔兰并在此生活，或直接查找可靠的实用信息。",
    findJourney: "探索一段旅程", exploreInfo: "查找实用信息",
    howTitle: "思考一个决定，探索它的后果。", how2: "探索一个决定及其后果",
    routeEyebrow: "选择一个故事", routeTitle: "你想探索哪一段旅程？",
  },
  fr: {
    heroIntro: "Explorez des parcours fictifs pour comprendre l’installation en Irlande, ou accédez directement à des informations pratiques fiables.",
    findJourney: "Explorer un parcours", exploreInfo: "Trouver des informations pratiques",
    howTitle: "Réfléchir à une décision. Explorer ses conséquences.", how2: "Explorer une décision et ses conséquences",
    routeEyebrow: "Choisir une histoire", routeTitle: "Quel parcours souhaitez-vous explorer ?",
  },
  pt: {
    heroIntro: "Explore percursos fictícios para compreender a mudança e a vida na Irlanda, ou aceda diretamente a informação prática de confiança.",
    findJourney: "Explorar um percurso", exploreInfo: "Encontrar informação prática",
    howTitle: "Pense numa decisão. Explore as suas consequências.", how2: "Explorar uma decisão e as suas consequências",
    routeEyebrow: "Escolha uma história", routeTitle: "Que percurso gostaria de explorar?",
  },
  es: {
    heroIntro: "Explora historias ficticias para comprender la llegada y la vida en Irlanda, o accede directamente a información práctica fiable.",
    findJourney: "Explorar una historia", exploreInfo: "Encontrar información práctica",
    howTitle: "Reflexiona sobre una decisión. Explora sus consecuencias.", how2: "Explorar una decisión y sus consecuencias",
    routeEyebrow: "Elige una historia", routeTitle: "¿Qué historia te gustaría explorar?",
  },
  nl: {
    heroIntro: "Verken fictieve verhalen over verhuizen naar en leven in Ierland, of ga direct naar betrouwbare praktische informatie.",
    findJourney: "Verken een reis", exploreInfo: "Vind praktische informatie",
    howTitle: "Overweeg een beslissing. Verken de gevolgen.", how2: "Verken een beslissing en de gevolgen",
    routeEyebrow: "Kies een verhaal", routeTitle: "Welke reis wil je verkennen?",
  },
  fa: {
    heroIntro: "با سفرهای داستانی، مهاجرت و زندگی در ایرلند را بشناسید یا مستقیم به اطلاعات کاربردی و معتبر بروید.",
    findJourney: "کاوش یک سفر", exploreInfo: "یافتن اطلاعات کاربردی",
    howTitle: "به یک تصمیم فکر کنید. پیامدهایش را بررسی کنید.", how2: "بررسی یک تصمیم و پیامدهای آن",
    routeEyebrow: "داستانی برای بررسی انتخاب کنید", routeTitle: "کدام سفر را می‌خواهید بررسی کنید؟",
  },
  xh: {
    heroIntro: "Phonononga amabali abantu abaqanjiweyo ukuze uqonde ukufudukela nokuhlala eIreland, okanye uye ngqo kulwazi oluluncedo noluthembekileyo.",
    findJourney: "Phonononga uhambo", exploreInfo: "Fumana ulwazi oluluncedo",
    howTitle: "Cinga ngesigqibo. Phonononga iziphumo zaso.", how2: "Phonononga isigqibo neziphumo zaso",
    routeEyebrow: "Khetha ibali oza kuliphonononga", routeTitle: "Loluphi uhambo ongathanda ukuluphonononga?",
  },
  ln: {
    heroIntro: "Talá masolo ya bato ya makanisi mpo na koyeba kokende mpe kofanda na Irlande, to kende mbala moko na bansango ya ntina oyo okoki kotyela motema.",
    findJourney: "Talá mobembo", exploreInfo: "Luká bansango ya ntina",
    howTitle: "Kanisá na ekateli. Talá mbano na yango.", how2: "Talá ekateli mpe mbano na yango",
    routeEyebrow: "Poná lisolo ya kotala", routeTitle: "Mobembo nini olingi kotala?",
  },
  yo: {
    heroIntro: "Ṣàwárí ìrìnàjò àwọn ènìyàn àròsọ láti lóye bí a ṣe ń lọ sí Ireland àti gbé ibẹ̀, tàbí lọ tààrà sí ìsọfúnni tó wúlò tí ó ṣeé gbẹ́kẹ̀ lé.",
    findJourney: "Ṣàwárí ìrìnàjò kan", exploreInfo: "Wa ìsọfúnni tó wúlò",
    howTitle: "Ronú nípa ìpinnu kan. Ṣàwárí àbájáde rẹ̀.", how2: "Ṣàwárí ìpinnu àti àbájáde rẹ̀",
    routeEyebrow: "Yan ìtàn láti ṣàwárí", routeTitle: "Ìrìnàjò wo ni o fẹ́ ṣàwárí?",
  },
  sw: {
    heroIntro: "Chunguza safari za wahusika wa kubuni ili kuelewa kuhamia na kuishi Ireland, au nenda moja kwa moja kwenye taarifa za vitendo zinazoaminika.",
    findJourney: "Chunguza safari", exploreInfo: "Pata taarifa za vitendo",
    howTitle: "Fikiria uamuzi. Chunguza matokeo yake.", how2: "Chunguza uamuzi na matokeo yake",
    routeEyebrow: "Chagua hadithi ya kuchunguza", routeTitle: "Ungependa kuchunguza safari gani?",
  },
  tr: {
    heroIntro: "İrlanda’ya taşınmayı ve yerleşmeyi anlamak için kurgusal yolculukları keşfedin veya doğrudan güvenilir pratik bilgilere ulaşın.",
    findJourney: "Bir yolculuk keşfet", exploreInfo: "Pratik bilgi bul",
    howTitle: "Bir kararı düşünün. Sonuçlarını keşfedin.", how2: "Bir kararı ve sonuçlarını keşfedin",
    routeEyebrow: "Keşfedecek bir hikâye seçin", routeTitle: "Hangi yolculuğu keşfetmek istersiniz?",
  },
  ps: {
    heroIntro: "آیرلنډ ته د کډه کېدو او هلته د ژوند د پوهېدو لپاره خیالي سفرونه وپلټئ، یا نېغ په نېغه باوري عملي معلومات ومومئ.",
    findJourney: "یو سفر وپلټئ", exploreInfo: "عملي معلومات ومومئ",
    howTitle: "د یوې پرېکړې په اړه فکر وکړئ. پایلې یې وپلټئ.", how2: "یوه پرېکړه او پایلې یې وپلټئ",
    routeEyebrow: "د پلټلو لپاره یوه کیسه وټاکئ", routeTitle: "کوم سفر پلټل غواړئ؟",
  },
};
