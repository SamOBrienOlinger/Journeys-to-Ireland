import type { Language } from "./i18n";
import { isPackedLanguage } from "./language-packs";

type ReviewCopy = { summary: string; updated: string; unreviewed: string; notes: string; correction: string };
const copy: Record<Language, ReviewCopy> = {
  en: { summary: "About translations", updated: "Translations support learning. New interface translations are AI-assisted and await independent review by fluent speakers. The Lingala, Yoruba, Swahili, Turkish and Pashto versions also await independent fluent-speaker review.", unreviewed: "This language version was prepared with AI assistance and has not been independently reviewed by a fluent speaker.", notes: "Translation notes", correction: "Suggest a correction" },
  ga: { summary: "Maidir leis na haistriúcháin", updated: "Tacaíonn na haistriúcháin leis an bhfoghlaim. Ullmhaíodh téacs nua an chomhéadain le cúnamh IS agus tá athbhreithniú neamhspleách ó chainteoirí líofa fós le déanamh.", unreviewed: "Ullmhaíodh an leagan teanga seo le cúnamh IS agus níl athbhreithniú neamhspleách déanta ag cainteoir líofa air.", notes: "Nótaí aistriúcháin", correction: "Mol ceartúchán" },
  ar: { summary: "حول الترجمات", updated: "الترجمات وسيلة للتعلم. أُعدّت ترجمات نصوص الواجهة الجديدة بمساعدة الذكاء الاصطناعي وتنتظر مراجعة مستقلة من متحدثين متمكنين.", unreviewed: "أُعدّت هذه النسخة اللغوية بمساعدة الذكاء الاصطناعي ولم يراجعها متحدث متمكن بصورة مستقلة بعد.", notes: "ملاحظات الترجمة", correction: "اقترح تصحيحاً" },
  zh: { summary: "关于翻译", updated: "翻译用于辅助学习。新增界面译文由人工智能辅助完成，尚待熟练使用该语言的人士独立审核。", unreviewed: "此语言版本由人工智能辅助完成，尚未经过熟练使用该语言的人士独立审核。", notes: "翻译说明", correction: "建议更正" },
  fr: { summary: "À propos des traductions", updated: "Les traductions facilitent l’apprentissage. Les nouveaux textes d’interface ont été traduits avec l’aide de l’IA et attendent une révision indépendante par des personnes maîtrisant la langue.", unreviewed: "Cette version a été traduite avec l’aide de l’IA et n’a pas encore été révisée indépendamment par une personne maîtrisant la langue.", notes: "Notes sur les traductions", correction: "Proposer une correction" },
  pt: { summary: "Sobre as traduções", updated: "As traduções apoiam a aprendizagem. Os novos textos da interface foram traduzidos com auxílio de IA e aguardam revisão independente por pessoas fluentes.", unreviewed: "Esta versão foi preparada com auxílio de IA e ainda não foi revista de forma independente por uma pessoa fluente.", notes: "Notas de tradução", correction: "Sugerir uma correção" },
  es: { summary: "Sobre las traducciones", updated: "Las traducciones ayudan al aprendizaje. Los nuevos textos de la interfaz se tradujeron con ayuda de IA y esperan una revisión independiente por personas que dominen el idioma.", unreviewed: "Esta versión se preparó con ayuda de IA y aún no ha sido revisada de forma independiente por una persona que domine el idioma.", notes: "Notas sobre traducciones", correction: "Sugerir una corrección" },
  nl: { summary: "Over de vertalingen", updated: "De vertalingen ondersteunen het leren. Nieuwe interfaceteksten zijn met AI vertaald en wachten op onafhankelijke controle door mensen die de taal vloeiend spreken.", unreviewed: "Deze taalversie is met AI opgesteld en is nog niet onafhankelijk gecontroleerd door iemand die de taal vloeiend spreekt.", notes: "Toelichting bij vertalingen", correction: "Een verbetering voorstellen" },
  fa: { summary: "درباره ترجمه‌ها", updated: "ترجمه‌ها برای کمک به یادگیری هستند. متن‌های تازه رابط با کمک هوش مصنوعی ترجمه شده‌اند و در انتظار بازبینی مستقل توسط افراد مسلط به زبان هستند.", unreviewed: "این نسخه زبانی با کمک هوش مصنوعی تهیه شده و هنوز فردی مسلط به زبان آن را به‌طور مستقل بازبینی نکرده است.", notes: "یادداشت‌های ترجمه", correction: "پیشنهاد اصلاح" },
  xh: { summary: "Malunga neenguqulelo", updated: "Iinguqulelo zinceda ekufundeni. Umbhalo omtsha wonxibelelwano uguqulelwe ngoncedo lwe-AI kwaye usalinde uphononongo oluzimeleyo lwabantu abaluthetha kakuhle ulwimi.", unreviewed: "Le nguqulelo yolwimi yenziwe ngoncedo lwe-AI kwaye ayikaphononongwa ngokuzimeleyo ngumntu oluthetha kakuhle ulwimi.", notes: "Amanqaku eenguqulelo", correction: "Cebisa isilungiso" },
  ln: { summary: "Na ntina ya mabongoli", updated: "Mabongoli esalisaka koyekola. Makomi ya sika ebongolami na lisalisi ya AI mpe ezali kozela botali ya bato oyo bayebi monoko malamu.", unreviewed: "Version oyo ebongolami na lisalisi ya AI. Moto oyo ayebi monoko malamu atali yango naino na ndenge ya lipanda te.", notes: "Bansango ya mabongoli", correction: "Pesá likanisi ya kobongisa" },
  yo: { summary: "Nípa àwọn ìtumọ̀", updated: "Àwọn ìtumọ̀ ń ṣe ìrànlọ́wọ́ fún ẹ̀kọ́. A fi AI ṣe ìrànwọ́ sí ìtumọ̀ ọ̀rọ̀ tuntun ojú-ewé, ó sì ń dúró de àyẹ̀wò olómìnira látọ̀dọ̀ ẹni tó mọ èdè dáadáa.", unreviewed: "A pèsè ẹ̀dà èdè yìí pẹ̀lú ìrànlọ́wọ́ AI; ẹni tó mọ èdè dáadáa kò tíì ṣe àyẹ̀wò olómìnira rẹ̀.", notes: "Àlàyé nípa ìtumọ̀", correction: "Dábàá àtúnṣe" },
  sw: { summary: "Kuhusu tafsiri", updated: "Tafsiri husaidia kujifunza. Maandishi mapya ya kiolesura yametafsiriwa kwa msaada wa AI na yanasubiri mapitio huru ya watu wanaojua lugha vizuri.", unreviewed: "Toleo hili la lugha limeandaliwa kwa msaada wa AI na bado halijapitiwa kwa kujitegemea na mtu anayejua lugha vizuri.", notes: "Maelezo ya tafsiri", correction: "Pendekeza marekebisho" },
  tr: { summary: "Çeviriler hakkında", updated: "Çeviriler öğrenmeyi destekler. Yeni arayüz metinleri yapay zekâ yardımıyla çevrilmiştir ve dili akıcı konuşan kişiler tarafından bağımsız inceleme beklemektedir.", unreviewed: "Bu dil sürümü yapay zekâ yardımıyla hazırlanmıştır ve dili akıcı konuşan biri tarafından henüz bağımsız olarak incelenmemiştir.", notes: "Çeviri notları", correction: "Düzeltme önerin" },
  ps: { summary: "د ژباړو په اړه", updated: "ژباړې له زده کړې سره مرسته کوي. د مخ نوي متنونه د مصنوعي ځیرکتیا په مرسته ژباړل شوي او د ژبې د روانو ویونکو خپلواکې بیاکتنې ته په تمه دي.", unreviewed: "دا ژبنۍ نسخه د مصنوعي ځیرکتیا په مرسته چمتو شوې او تر اوسه د ژبې یوه روان ویونکي په خپلواکه توګه نه ده کتلې.", notes: "د ژباړې یادښتونه", correction: "د سمون وړاندیز وکړئ" },
};

export function TranslationReview({ language }: { language: Language }) {
  const t = copy[language];
  return <details className="translation-review">
    <summary>{t.summary}</summary>
    <div className="translation-review-content">
      <p>{isPackedLanguage(language) ? t.unreviewed : t.updated}</p>
      <div className="translation-review-links">
        <a href="https://github.com/SamOBrienOlinger/My-New-Life-in-Ireland/blob/main/README.md#languages" target="_blank" rel="noopener noreferrer">{t.notes}</a>
        <a href="https://samobrienolinger.github.io/SamOBrienOlinger/#contact" target="_blank" rel="noopener noreferrer">{t.correction}</a>
      </div>
    </div>
  </details>;
}
