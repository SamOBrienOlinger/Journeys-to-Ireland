import type { Language } from "./i18n";

export const loadingSavedJourneysText: Record<Language, string> = {
  en: "Loading saved journeys…",
  ga: "Na turais a sábháladh á lódáil…",
  ar: "جارٍ تحميل الرحلات المحفوظة…",
  zh: "正在加载已保存的旅程…",
  fr: "Chargement des parcours enregistrés…",
  pt: "A carregar percursos guardados…",
  es: "Cargando los recorridos guardados…",
  nl: "Opgeslagen reizen worden geladen…",
  fa: "در حال بارگیری مسیرهای ذخیره‌شده…",
  xh: "Kulayishwa iihambo ezigciniweyo…",
  ln: "Kozwa mibembo oyo ebombami…",
  yo: "Ń gbé àwọn ìrìnàjò tí a fi pamọ́ wọlé…",
  sw: "Inapakia safari zilizohifadhiwa…",
  tr: "Kaydedilen yolculuklar yükleniyor…",
  ps: "خوندي شوي سفرونه بارېږي…",
};

type JourneySelectionCopy = {
  grid: string;
  carousel: string;
  layout: string;
  changeRoute: string;
  showAll: string;
  checked: string;
};

export const journeySelectionCopy: Record<Language, JourneySelectionCopy> = {
  en: { grid: "Grid", carousel: "Carousel", layout: "Journey layout", changeRoute: "Change route", showAll: "Show all {count} journeys", checked: "{count} of {total} decisions checked" },
  ga: { grid: "Greille", carousel: "Timpeallán", layout: "Leagan amach na dturas", changeRoute: "Athraigh bealach", showAll: "Taispeáin na turais ar fad ({count})", checked: "Cinntí seiceáilte: {count} as {total}" },
  ar: { grid: "شبكة", carousel: "عرض متتابع", layout: "طريقة عرض الرحلات", changeRoute: "تغيير المسار", showAll: "عرض جميع الرحلات ({count})", checked: "القرارات التي تم التحقق منها: {count} من {total}" },
  zh: { grid: "网格", carousel: "轮播", layout: "旅程布局", changeRoute: "更改路线", showAll: "显示全部 {count} 个旅程", checked: "已核对 {count}/{total} 个决定" },
  fr: { grid: "Grille", carousel: "Carrousel", layout: "Affichage des parcours", changeRoute: "Changer de voie", showAll: "Afficher les {count} parcours", checked: "Décisions vérifiées : {count} sur {total}" },
  pt: { grid: "Grelha", carousel: "Carrossel", layout: "Apresentação dos percursos", changeRoute: "Mudar de percurso", showAll: "Mostrar todos os percursos ({count})", checked: "Decisões verificadas: {count} de {total}" },
  es: { grid: "Cuadrícula", carousel: "Carrusel", layout: "Vista de recorridos", changeRoute: "Cambiar de ruta", showAll: "Mostrar los {count} recorridos", checked: "Decisiones revisadas: {count} de {total}" },
  nl: { grid: "Raster", carousel: "Carrousel", layout: "Weergave van reizen", changeRoute: "Route wijzigen", showAll: "Alle {count} reizen tonen", checked: "{count} van {total} beslissingen gecontroleerd" },
  fa: { grid: "شبکه‌ای", carousel: "چرخشی", layout: "نحوهٔ نمایش سفرها", changeRoute: "تغییر مسیر", showAll: "نمایش هر {count} سفر", checked: "تصمیم‌های بررسی‌شده: {count} از {total}" },
  xh: { grid: "Igridi", carousel: "Umboniso ojikelezayo", layout: "Indlela yokubonisa iihambo", changeRoute: "Tshintsha indlela", showAll: "Bonisa zonke iihambo eziyi-{count}", checked: "Izigqibo ezijongiweyo: {count} kweziyi-{total}" },
  ln: { grid: "Etanda", carousel: "Elakiseli ya kobaluka", layout: "Ndenge ya kolakisa mibembo", changeRoute: "Bongolá nzela", showAll: "Lakisá mibembo nyonso ({count})", checked: "Bikateli oyo etalelami: {count} kati na {total}" },
  yo: { grid: "Àkójọ onígun", carousel: "Àfihàn yíyí", layout: "Ìtòlẹ́sẹẹsẹ àwọn ìrìnàjò", changeRoute: "Yí ọ̀nà padà", showAll: "Fi gbogbo ìrìnàjò {count} hàn", checked: "Àwọn ìpinnu tí a ti yẹ̀ wò: {count} nínú {total}" },
  sw: { grid: "Gridi", carousel: "Onyesho la kutelezesha", layout: "Mpangilio wa safari", changeRoute: "Badilisha njia", showAll: "Onyesha safari zote {count}", checked: "Maamuzi yaliyokaguliwa: {count} kati ya {total}" },
  tr: { grid: "Izgara", carousel: "Kaydırmalı görünüm", layout: "Yolculuk düzeni", changeRoute: "Rotayı değiştir", showAll: "Tüm yolculukları göster ({count})", checked: "Kontrol edilen kararlar: {count}/{total}" },
  ps: { grid: "جال", carousel: "پرله‌پسې ښودنه", layout: "د سفرونو بڼه", changeRoute: "لاره بدله کړئ", showAll: "ټول {count} سفرونه وښایئ", checked: "کتل شوې پرېکړې: له {total} څخه {count}" },
};
