import type { Language } from "./i18n";

type RefinementsCopy = {
  journeysShown: string;
  readingOptions: string;
  takeaways: string;
  reflectionTools: string;
  exerciseCount: string;
  exerciseCountNote: string;
};

const copy: Record<Language, RefinementsCopy> = {
  en: { journeysShown: "Journeys shown: {count}", readingOptions: "Reading and learning options", takeaways: "What to take away", reflectionTools: "Reflection and download", exerciseCount: "Choices matching the guidance in this exercise: {count} of {total}.", exerciseCountNote: "This count describes choices in a fictional exercise. It does not measure learning or readiness to immigrate." },
  ga: { journeysShown: "Turais ar taispeáint: {count}", readingOptions: "Roghanna léitheoireachta agus foghlama", takeaways: "Na príomhphointí", reflectionTools: "Machnamh agus íoslódáil", exerciseCount: "Roghanna a bhí ag teacht leis an treoir sa chleachtadh seo: {count} as {total}.", exerciseCountNote: "Déanann an líon seo cur síos ar roghanna i gcleachtadh ficseanúil. Ní thomhaiseann sé foghlaim ná ullmhacht don inimirce." },
  ar: { journeysShown: "الرحلات المعروضة: {count}", readingOptions: "خيارات القراءة والتعلّم", takeaways: "أهم ما تعلّمته", reflectionTools: "التأمل والتنزيل", exerciseCount: "اختيارات وافقت الإرشادات في هذا التمرين: {count} من {total}.", exerciseCountNote: "يصف هذا العدد الاختيارات في تمرين خيالي. وهو لا يقيس التعلّم أو الاستعداد للهجرة." },
  zh: { journeysShown: "显示的旅程：{count}", readingOptions: "阅读和学习选项", takeaways: "学习要点", reflectionTools: "反思与下载", exerciseCount: "本练习中符合指引的选择：{count}/{total}。", exerciseCountNote: "此数字仅描述虚构练习中的选择，不衡量学习成果或移民准备程度。" },
  fr: { journeysShown: "Parcours affichés : {count}", readingOptions: "Options de lecture et d’apprentissage", takeaways: "Les points à retenir", reflectionTools: "Réflexion et téléchargement", exerciseCount: "Choix conformes aux indications de cet exercice : {count} sur {total}.", exerciseCountNote: "Ce nombre décrit des choix dans un exercice fictif. Il ne mesure ni les acquis ni la préparation à l’immigration." },
  pt: { journeysShown: "Percursos apresentados: {count}", readingOptions: "Opções de leitura e aprendizagem", takeaways: "O que reter", reflectionTools: "Reflexão e transferência", exerciseCount: "Escolhas de acordo com as orientações deste exercício: {count} em {total}.", exerciseCountNote: "Este número descreve escolhas num exercício fictício. Não mede a aprendizagem nem a preparação para imigrar." },
  es: { journeysShown: "Recorridos mostrados: {count}", readingOptions: "Opciones de lectura y aprendizaje", takeaways: "Qué recordar", reflectionTools: "Reflexión y descarga", exerciseCount: "Opciones acordes con las orientaciones de este ejercicio: {count} de {total}.", exerciseCountNote: "Este recuento describe elecciones en un ejercicio ficticio. No mide el aprendizaje ni la preparación para inmigrar." },
  nl: { journeysShown: "Getoonde reizen: {count}", readingOptions: "Lees- en leeropties", takeaways: "Wat je meeneemt", reflectionTools: "Reflectie en downloaden", exerciseCount: "Keuzes die aansluiten bij de uitleg in deze oefening: {count} van {total}.", exerciseCountNote: "Dit aantal gaat over keuzes in een fictieve oefening. Het meet niet hoeveel je hebt geleerd of hoe goed je bent voorbereid op immigratie." },
  fa: { journeysShown: "مسیرهای نمایش‌داده‌شده: {count}", readingOptions: "گزینه‌های خواندن و یادگیری", takeaways: "نکات کلیدی", reflectionTools: "بازاندیشی و دانلود", exerciseCount: "انتخاب‌های مطابق با راهنمایی این تمرین: {count} از {total}.", exerciseCountNote: "این تعداد، انتخاب‌ها در یک تمرین خیالی را توصیف می‌کند. این عدد معیار یادگیری یا آمادگی برای مهاجرت نیست." },
  xh: { journeysShown: "Iihambo ezibonisiweyo: {count}", readingOptions: "Iindlela zokufunda nokufunda ngokunzulu", takeaways: "Amanqaku aphambili", reflectionTools: "Ukucamngca nokukhuphela", exerciseCount: "Ukhetho oluhambelana nesikhokelo kulo msebenzi: {count} kwi-{total}.", exerciseCountNote: "Eli nani lichaza ukhetho kumsebenzi oqanjiweyo. Alilinganisi oko ukufundileyo okanye ukulungela ukufudukela kwelinye ilizwe." },
  ln: { journeysShown: "Mibembo oyo elakisami: {count}", readingOptions: "Maponi ya kotánga mpe koyekola", takeaways: "Makambo ya kobatela na makanisi", reflectionTools: "Kokanisa mpe kozwa mokanda", exerciseCount: "Maponi oyo eyokani na malako ya ngalasisi oyo: {count} kati na {total}.", exerciseCountNote: "Motángo oyo elakisi maponi na ngalasisi ya lisolo ya kokela. Elakisi te soki oyekoli to soki omibongisi mpo na kokende kofanda na mboka mosusu." },
  yo: { journeysShown: "Àwọn ìrìnàjò tí a fi hàn: {count}", readingOptions: "Àwọn àṣàyàn kíkà àti ẹ̀kọ́", takeaways: "Àwọn kókó pàtàkì", reflectionTools: "Ìṣàrò àti gbígbà sílẹ̀", exerciseCount: "Àwọn àṣàyàn tó bá ìtọ́sọ́nà inú ìdánilẹ́kọ̀ọ́ yìí mu: {count} nínú {total}.", exerciseCountNote: "Iye yìí ṣàpèjúwe àwọn àṣàyàn nínú ìdánilẹ́kọ̀ọ́ àròsọ. Kì í ṣe ìwọ̀n ohun tí a ti kọ́ tàbí ìmúrasílẹ̀ láti ṣí lọ sí orílẹ̀-èdè mìíràn." },
  sw: { journeysShown: "Safari zilizoonyeshwa: {count}", readingOptions: "Chaguo za kusoma na kujifunza", takeaways: "Mambo muhimu ya kukumbuka", reflectionTools: "Tafakari na kupakua", exerciseCount: "Chaguo zinazolingana na mwongozo katika zoezi hili: {count} kati ya {total}.", exerciseCountNote: "Idadi hii inaeleza chaguo katika zoezi la kubuni. Haipimi ujifunzaji au utayari wa kuhamia nchi nyingine." },
  tr: { journeysShown: "Gösterilen yolculuklar: {count}", readingOptions: "Okuma ve öğrenme seçenekleri", takeaways: "Akılda tutulacak noktalar", reflectionTools: "Değerlendirme ve indirme", exerciseCount: "Bu alıştırmadaki rehberliğe uygun seçimler: {total} üzerinden {count}.", exerciseCountNote: "Bu sayı, kurgusal bir alıştırmadaki seçimleri gösterir. Öğrenmeyi veya göç etmeye hazır olmayı ölçmez." },
  ps: { journeysShown: "ښودل شوي سفرونه: {count}", readingOptions: "د لوستلو او زده کړې غوراوي", takeaways: "مهم ټکي", reflectionTools: "فکر او ډاونلوډ", exerciseCount: "په دې تمرین کې له لارښوونو سره سم انتخابونه: {count} له {total} څخه.", exerciseCountNote: "دا شمېر په یوه خیالي تمرین کې انتخابونه ښيي. دا د زده کړې یا کډوالۍ ته د چمتووالي اندازه نه ده." },
};

export function journeyRefinementsCopy(language: Language): RefinementsCopy {
  return copy[language];
}
