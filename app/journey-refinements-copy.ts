import type { Language } from "./i18n";

type RefinementsCopy = {
  journeysShown: string;
  readingOptions: string;
  takeaways: string;
  reflectionTools: string;
};

const copy: Record<Language, RefinementsCopy> = {
  en: { journeysShown: "Journeys shown: {count}", readingOptions: "Reading and learning options", takeaways: "What to take away", reflectionTools: "Reflection and download" },
  ga: { journeysShown: "Turais ar taispeáint: {count}", readingOptions: "Roghanna léitheoireachta agus foghlama", takeaways: "Na príomhphointí", reflectionTools: "Machnamh agus íoslódáil" },
  ar: { journeysShown: "الرحلات المعروضة: {count}", readingOptions: "خيارات القراءة والتعلّم", takeaways: "أهم ما تعلّمته", reflectionTools: "التأمل والتنزيل" },
  zh: { journeysShown: "显示的旅程：{count}", readingOptions: "阅读和学习选项", takeaways: "学习要点", reflectionTools: "反思与下载" },
  fr: { journeysShown: "Parcours affichés : {count}", readingOptions: "Options de lecture et d’apprentissage", takeaways: "Les points à retenir", reflectionTools: "Réflexion et téléchargement" },
  pt: { journeysShown: "Percursos apresentados: {count}", readingOptions: "Opções de leitura e aprendizagem", takeaways: "O que reter", reflectionTools: "Reflexão e transferência" },
  es: { journeysShown: "Recorridos mostrados: {count}", readingOptions: "Opciones de lectura y aprendizaje", takeaways: "Qué recordar", reflectionTools: "Reflexión y descarga" },
  nl: { journeysShown: "Getoonde reizen: {count}", readingOptions: "Lees- en leeropties", takeaways: "Wat je meeneemt", reflectionTools: "Reflectie en downloaden" },
  fa: { journeysShown: "مسیرهای نمایش‌داده‌شده: {count}", readingOptions: "گزینه‌های خواندن و یادگیری", takeaways: "نکات کلیدی", reflectionTools: "بازاندیشی و دانلود" },
  xh: { journeysShown: "Iihambo ezibonisiweyo: {count}", readingOptions: "Iindlela zokufunda nokufunda ngokunzulu", takeaways: "Amanqaku aphambili", reflectionTools: "Ukucamngca nokukhuphela" },
  ln: { journeysShown: "Mibembo oyo elakisami: {count}", readingOptions: "Maponi ya kotánga mpe koyekola", takeaways: "Makambo ya kobatela na makanisi", reflectionTools: "Kokanisa mpe kozwa mokanda" },
  yo: { journeysShown: "Àwọn ìrìnàjò tí a fi hàn: {count}", readingOptions: "Àwọn àṣàyàn kíkà àti ẹ̀kọ́", takeaways: "Àwọn kókó pàtàkì", reflectionTools: "Ìṣàrò àti gbígbà sílẹ̀" },
  sw: { journeysShown: "Safari zilizoonyeshwa: {count}", readingOptions: "Chaguo za kusoma na kujifunza", takeaways: "Mambo muhimu ya kukumbuka", reflectionTools: "Tafakari na kupakua" },
  tr: { journeysShown: "Gösterilen yolculuklar: {count}", readingOptions: "Okuma ve öğrenme seçenekleri", takeaways: "Akılda tutulacak noktalar", reflectionTools: "Değerlendirme ve indirme" },
  ps: { journeysShown: "ښودل شوي سفرونه: {count}", readingOptions: "د لوستلو او زده کړې غوراوي", takeaways: "مهم ټکي", reflectionTools: "فکر او ډاونلوډ" },
};

export function journeyRefinementsCopy(language: Language): RefinementsCopy {
  return copy[language];
}
