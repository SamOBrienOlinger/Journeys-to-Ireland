import type { Language } from "./i18n";
import { learningCopy } from "./learning-copy";
import { sourceInfo } from "./source-info";
import "./source-details.css";

const dateLocales: Record<Language, string> = {
  en: "en-IE", ga: "ga-IE", ar: "ar", zh: "zh-CN", fr: "fr-FR",
  pt: "pt-PT", es: "es-ES", nl: "nl-NL", fa: "fa-IR", xh: "xh-ZA",
  ln: "ln-CD", yo: "yo-NG", sw: "sw-KE",
  tr: "tr-TR", ps: "ps-AF",
};

export function SourceDetails({ href, language, publisher, compact = false }: { href: string; language: Language; publisher?: string; compact?: boolean }) {
  const copy = learningCopy(language);
  const info = sourceInfo(href);
  const date = info.checkedAt ? new Intl.DateTimeFormat(dateLocales[language], {
    year: "numeric", month: "long", day: "numeric", timeZone: "UTC", calendar: "gregory",
  }).format(new Date(`${info.checkedAt}T12:00:00Z`)) : undefined;
  const metadata = <dl className="source-details">
    <div><dt>{copy.sourcePublisher}</dt><dd><bdi>{publisher || info.publisher}</bdi></dd></div>
    <div><dt>{copy.sourceScope}</dt><dd>{copy.scopes[info.scope]}</dd></div>
    <div><dt>{copy.sourceChecked}</dt><dd>{info.checkedAt ? <time dateTime={info.checkedAt}>{date}</time> : copy.sourceUndated}</dd></div>
  </dl>;
  if (!compact) return metadata;

  return <div className="source-summary">
    <p className="source-summary-publisher"><span>{copy.sourcePublisher}: </span><bdi>{publisher || info.publisher}</bdi></p>
    <details className="source-review-details">
      <summary>{info.checkedAt ? <>{copy.sourceChecked}: <time dateTime={info.checkedAt}>{date}</time></> : copy.sourceUndated}</summary>
      {metadata}
      <p className="source-review-meaning">{copy.sourceDateMeaning}</p>
    </details>
  </div>;
}
