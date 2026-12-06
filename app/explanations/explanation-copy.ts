import type { Language } from "../i18n";

type ExplanationCopy = {
  title: string; note: string; readLink: string; journey: string; choices: string;
  invalidTitle: string; invalidBody: string;
};

export const explanationCopy: Record<Language, ExplanationCopy> = {
  en: {
    title: "A decision, explained", note: "Read this fictional learning example directly. Reading here does not change your saved journey.",
    readLink: "Read the explanation", journey: "Explore {name}’s journey", choices: "Choices and explanations",
    invalidTitle: "This explanation could not be found", invalidBody: "Choose a journey or search for a topic to find an explanation.",
  },
  ga: {
    title: "Cinneadh, mínithe", note: "Léigh an sampla foghlama ficseanúil seo go díreach. Ní athraíonn léamh anseo do thuras sábháilte.",
    readLink: "Léigh an míniú", journey: "Fiosraigh turas {name}", choices: "Roghanna agus mínithe",
    invalidTitle: "Níor aimsíodh an míniú seo", invalidBody: "Roghnaigh turas nó cuardaigh ábhar chun míniú a fháil.",
  },
  ar: {
    title: "شرح قرار", note: "اقرأ هذا المثال التعليمي الخيالي مباشرة. القراءة هنا لا تغيّر رحلتك المحفوظة.",
    readLink: "اقرأ الشرح", journey: "استكشف رحلة {name}", choices: "الخيارات وشروحها",
    invalidTitle: "تعذّر العثور على هذا الشرح", invalidBody: "اختر رحلة أو ابحث عن موضوع للعثور على شرح.",
  },
  zh: {
    title: "决策解析", note: "直接阅读这个虚构的学习案例。在这里阅读不会更改已保存的旅程。",
    readLink: "阅读解析", journey: "探索{name}的旅程", choices: "选项与解析",
    invalidTitle: "未找到此解析", invalidBody: "请选择一段旅程或搜索主题以查找解析。",
  },
  fr: {
    title: "Une décision expliquée", note: "Lisez directement cet exemple fictif. Cette lecture ne modifie pas votre parcours enregistré.",
    readLink: "Lire l’explication", journey: "Explorer le parcours de {name}", choices: "Choix et explications",
    invalidTitle: "Cette explication est introuvable", invalidBody: "Choisissez un parcours ou recherchez un sujet pour trouver une explication.",
  },
  pt: {
    title: "Uma decisão explicada", note: "Leia diretamente este exemplo fictício de aprendizagem. A leitura não altera o seu percurso guardado.",
    readLink: "Ler a explicação", journey: "Explorar o percurso de {name}", choices: "Escolhas e explicações",
    invalidTitle: "Esta explicação não foi encontrada", invalidBody: "Escolha um percurso ou pesquise um tema para encontrar uma explicação.",
  },
  es: {
    title: "Una decisión explicada", note: "Lee directamente este ejemplo ficticio de aprendizaje. La lectura no cambia tu recorrido guardado.",
    readLink: "Leer la explicación", journey: "Explorar el recorrido de {name}", choices: "Opciones y explicaciones",
    invalidTitle: "No se encontró esta explicación", invalidBody: "Elige un recorrido o busca un tema para encontrar una explicación.",
  },
  nl: {
    title: "Een beslissing uitgelegd", note: "Lees dit fictieve leervoorbeeld rechtstreeks. Lezen verandert je opgeslagen reis niet.",
    readLink: "Lees de uitleg", journey: "Verken de reis van {name}", choices: "Keuzes en uitleg",
    invalidTitle: "Deze uitleg is niet gevonden", invalidBody: "Kies een reis of zoek een onderwerp om uitleg te vinden.",
  },
  fa: {
    title: "توضیح یک تصمیم", note: "این نمونهٔ آموزشی تخیلی را مستقیماً بخوانید. خواندن این صفحه سفر ذخیره‌شدهٔ شما را تغییر نمی‌دهد.",
    readLink: "خواندن توضیح", journey: "کاوش در سفر {name}", choices: "گزینه‌ها و توضیحات",
    invalidTitle: "این توضیح پیدا نشد", invalidBody: "یک سفر انتخاب کنید یا موضوعی را جست‌وجو کنید تا توضیحی پیدا کنید.",
  },
  xh: {
    title: "Isigqibo esichaziweyo", note: "Funda lo mzekelo wokufunda oyintsomi ngqo. Ukufunda apha akutshintshi uhambo lwakho olugciniweyo.",
    readLink: "Funda ingcaciso", journey: "Phonononga uhambo luka{name}", choices: "Ukhetho neengcaciso",
    invalidTitle: "Le ngcaciso ayifumanekanga", invalidBody: "Khetha uhambo okanye ukhangele umxholo ukuze ufumane ingcaciso.",
  },
  ln: {
    title: "Ekateli oyo elimbolami", note: "Tángá mbala moko ndakisa oyo ya koyekola ya lisapo. Kotánga awa ebongolaka te mobembo na yo oyo ebombami.",
    readLink: "Tángá ndimbola", journey: "Talá mobembo ya {name}", choices: "Boponi mpe bandimbola",
    invalidTitle: "Ndimbola oyo ezwami te", invalidBody: "Poná mobembo to luká likambo mpo na kozwa ndimbola.",
  },
  yo: {
    title: "Àlàyé ìpinnu kan", note: "Ka àpẹẹrẹ ẹ̀kọ́ àròsọ yìí tààrà. Kíka níbí kò yí ìrìnàjò tí o ti fipamọ́ padà.",
    readLink: "Ka àlàyé", journey: "Ṣàwárí ìrìnàjò {name}", choices: "Àwọn yíyan àti àlàyé",
    invalidTitle: "A kò rí àlàyé yìí", invalidBody: "Yan ìrìnàjò kan tàbí wá kókó kan láti rí àlàyé.",
  },
  sw: {
    title: "Uamuzi umeelezwa", note: "Soma mfano huu wa kubuni wa kujifunza moja kwa moja. Kusoma hapa hakubadilishi safari yako iliyohifadhiwa.",
    readLink: "Soma maelezo", journey: "Chunguza safari ya {name}", choices: "Chaguo na maelezo",
    invalidTitle: "Maelezo haya hayakupatikana", invalidBody: "Chagua safari au tafuta mada ili kupata maelezo.",
  },
  tr: {
    title: "Bir kararın açıklaması", note: "Bu kurgusal öğrenme örneğini doğrudan okuyun. Burada okumak kayıtlı yolculuğunuzu değiştirmez.",
    readLink: "Açıklamayı okuyun", journey: "{name} adlı kişinin yolculuğunu keşfedin", choices: "Seçenekler ve açıklamalar",
    invalidTitle: "Bu açıklama bulunamadı", invalidBody: "Bir açıklama bulmak için yolculuk seçin veya konu arayın.",
  },
  ps: {
    title: "د یوې پرېکړې تشریح", note: "دا خیالي زده‌کړیزه بېلګه نېغ ولولئ. دلته لوستل ستاسو خوندي شوی سفر نه بدلوي.",
    readLink: "تشریح ولولئ", journey: "د {name} سفر وپلټئ", choices: "انتخابونه او تشریحګانې",
    invalidTitle: "دا تشریح ونه موندل شوه", invalidBody: "سفر وټاکئ یا یوه موضوع ولټوئ، څو تشریح ومومئ.",
  },
};
