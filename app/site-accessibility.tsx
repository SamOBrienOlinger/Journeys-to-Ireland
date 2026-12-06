"use client";

import type { Language } from "./i18n";

const skipLabels: Record<Language, string> = {
  en: "Skip to content", ga: "Téigh chuig an ábhar", ar: "انتقل إلى المحتوى",
  zh: "跳至内容", fr: "Aller au contenu", pt: "Saltar para o conteúdo",
  es: "Saltar al contenido", nl: "Ga naar de inhoud", fa: "رفتن به محتوا",
  xh: "Tsibela kumxholo", ln: "Kende na makambo ya lokasa", yo: "Lọ sí àkóónú",
  sw: "Ruka hadi kwenye maudhui", tr: "İçeriğe geç", ps: "منځپانګې ته لاړ شئ",
};

export function SkipLink({ language, targetId }: { language: Language; targetId: string }) {
  return <a className="skip-link" href={`#${targetId}`} onClick={(event) => {
    const target = document.getElementById(targetId);
    if (!target) return;
    event.preventDefault();
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "start", behavior: "instant" });
  }}>{skipLabels[language]}</a>;
}
