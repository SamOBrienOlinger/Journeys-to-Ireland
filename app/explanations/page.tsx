"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, ChevronDown, ExternalLink, Search } from "lucide-react";
import { LanguageControl, localCharacter, localRoute, localStep, ui, useLanguage } from "../i18n";
import { FooterNavigation, InlineBackToTop, primarySiteLinks } from "../footer-navigation";
import { BrandMark } from "../brand-mark";
import { FooterCredits } from "../footer-credits";
import { FooterTagline } from "../footer-tagline";
import { MobileNavigation } from "../mobile-navigation";
import { factNavLabel } from "../fact-or-fiction/locales";
import { searchText } from "../search/search-copy";
import { stepsByRoute } from "../journey-data";
import { JourneyInsight } from "../journey-learning-panels";
import { SourceDetails } from "../source-details";
import { learningCopy } from "../learning-copy";
import { engagementCopy } from "../engagement-copy";
import { journeyControls } from "../journey-translations";
import { SkipLink } from "../site-accessibility";
import { languageHref } from "../url-state";
import { resolveExplanation, type ExplanationRoute } from "./explanation-route";
import { explanationCopy } from "./explanation-copy";
import "./explanations.css";
import { portraitIllustration } from "../illustrations";

/** Reading a published explanation never loads, records or completes a journey. */
export default function ExplanationPage() {
  const { language, navigationLanguage, setLanguage, dir } = useLanguage();
  const [route, setRoute] = useState<ExplanationRoute | null | undefined>(undefined);
  const t = ui[language];
  const copy = explanationCopy[language];
  const learning = learningCopy(language);
  const experience = engagementCopy(language);
  const controls = journeyControls(language);
  const href = (value: string) => languageHref(value, navigationLanguage);

  useEffect(() => {
    function readRoute() { setRoute(resolveExplanation(window.location.search)); }
    const frame = window.requestAnimationFrame(readRoute);
    window.addEventListener("popstate", readRoute);
    return () => { window.cancelAnimationFrame(frame); window.removeEventListener("popstate", readRoute); };
  }, []);

  const character = route ? localCharacter(route.character, language) : null;
  const step = route ? localStep(route.step, route.character.route, language) : null;
  const journeyHref = character ? href(`../#character-${character.id}`) : href("../#choose-character");
  const journeyLabel = character ? copy.journey.replace("{name}", character.name) : t.journeys;

  return <main className="explanation-page" lang={language} dir={dir}>
    <SkipLink language={language} targetId="explanation-title" />
    <nav className="home-nav explanation-nav" aria-label={`${t.siteName}: ${t.menu}`}>
      <a className="brand-button" href={href("../")} aria-label={`${t.siteName}: ${t.home}`}><BrandMark rootPrefix="../" /><span>{t.siteName}</span></a>
      <div className="nav-links"><a className="nav-link" href={href("../#choose-character")}>{t.journeys}</a><a className="nav-link" href={href("../resources/")}>{t.hub}</a><a className="nav-link" href={href("../#official-guidance")}>{t.official}</a><a className="nav-link" href={href("../fact-or-fiction/")}>{factNavLabel(language)}</a><a className="nav-link site-search-link" href={href("../search/")}><Search size={17} aria-hidden="true" />{searchText[language].nav}</a><a className="nav-link" href={href("../about/")}>{t.about}</a></div>
      <LanguageControl language={language} setLanguage={setLanguage} label={t.language} />
      <MobileNavigation links={primarySiteLinks(language, "../", "journeys", navigationLanguage)} language={language} setLanguage={setLanguage} languageLabel={t.language} menuLabel={t.menu} closeLabel={t.closeMenu} />
    </nav>

    <header className="utility-header explanation-header">
      <div className="utility-header-inner explanation-header-inner">
        <a className="explanation-back" href={href("../search/")}><ArrowLeft size={17} aria-hidden="true" />{searchText[language].nav}</a>
        <p className="eyebrow"><BookOpen size={17} aria-hidden="true" />{copy.title}</p>
        <h1 id="explanation-title" tabIndex={-1}>{step ? step.title : route === null ? copy.invalidTitle : copy.title}</h1>
        {route && step ? <p className="explanation-stage-label">{controls.stage} {route.stageIndex + 1} {t.of} {stepsByRoute[route.character.route].length} · {step.stage}</p> : null}
        <p className="explanation-note">{copy.note}</p>
      </div>
    </header>

    {route && character && step ? <div className="explanation-body">
      <section className="explanation-person" aria-labelledby="explanation-person-title">
        <div className="explanation-person-heading"><img src={"../" + portraitIllustration(character.id).src} data-illustration-collection="people" width={56} height={56} alt="" /><div><h2 id="explanation-person-title">{character.name}</h2><p>{character.role} · {character.origin}</p></div></div>
        <p>{character.summary}</p>
        <details className="explanation-context"><summary>{learning.livedContext}<ChevronDown size={17} aria-hidden="true" /></summary><p>{character.identity}</p><p>{character.stakes}</p><p>{localRoute(character.route, language).label}</p></details>
        <a className="quiet-button explanation-journey-link" href={journeyHref}>{journeyLabel}<ArrowRight size={17} aria-hidden="true" /></a>
      </section>

      <nav className="explanation-stages" aria-label={t.stages}><ol>{stepsByRoute[character.route].map((original, index) => <li key={original.stage}><a href={href(`./?character=${character.id}&stage=${index + 1}`)} aria-current={index === route.stageIndex ? "step" : undefined}><span aria-hidden="true">{index + 1}</span>{localStep(original, character.route, language).stage}</a></li>)}</ol></nav>

      <article className="explanation-article">
        <p className="explanation-scene">{step.scene}</p>
        <section className="explanation-guidance" aria-labelledby="explanation-guidance-title"><h2 id="explanation-guidance-title">{t.rule}</h2><p>{step.plainLaw}</p><details><summary>{t.detailed}<ChevronDown size={17} aria-hidden="true" /></summary><p>{step.law}</p></details></section>
        <JourneyInsight character={character} step={step} index={route.stageIndex} language={language} />
        <section className="explanation-choices" aria-labelledby="explanation-choices-title"><h2 id="explanation-choices-title">{copy.choices}</h2><p className="explanation-question">{step.question}</p>{step.choices.map((choice) => <details className="explanation-choice" key={`${character.id}:${route.stageIndex}:${choice.id}`} open={Boolean(choice.correct)}><summary><span>{choice.label}</span><ChevronDown size={18} aria-hidden="true" /></summary><div>{choice.correct ? <p className="explanation-informed">{learning.informedChoice}</p> : null}<h3>{experience.whatMeans}</h3><p>{choice.feedback}</p><p><strong>{t.changes}: </strong>{choice.consequence}</p></div></details>)}</section>
        <InlineBackToTop language={language} />
        <section className="explanation-sources" aria-labelledby="explanation-sources-title"><h2 id="explanation-sources-title">{learning.relatedResources}</h2><a className="explanation-source-link" href={step.sourceUrl} target="_blank" rel="noreferrer">{step.sourceLabel}<ExternalLink size={17} aria-hidden="true" /></a><SourceDetails href={step.sourceUrl} language={language} /><p className="source-date-note">{learning.sourceDateMeaning} <a href={href("../about/#source-method")}>{learning.sourceMethodLink}</a></p></section>
        <p className="explanation-disclaimer">{t.disclaimer}</p>
        <div className="explanation-actions"><a className="primary-button" href={journeyHref}>{journeyLabel}<ArrowRight size={17} aria-hidden="true" /></a><a className="quiet-button" href={href("../resources/")}>{t.hub}</a></div>
      </article>
    </div> : route === null ? <section className="explanation-empty"><p>{copy.invalidBody}</p><div className="explanation-actions"><a className="primary-button" href={href("../search/")}>{searchText[language].nav}</a><a className="quiet-button" href={journeyHref}>{t.journeys}</a></div></section> : null}

    <footer className="site-footer">
      <div className="site-footer-content">
        <FooterTagline siteName={t.siteName} text={t.tagline} />
        <FooterNavigation language={language} navigationLanguage={navigationLanguage} rootPrefix="../" currentPage="journeys" />
        <FooterCredits language={language} rootPrefix="../">
          <a href="https://samobrienolinger.github.io/SamOBrienOlinger/" target="_blank" rel="noreferrer">Social Fabric Software</a>
        </FooterCredits>
      </div>
    </footer>
  </main>;
}
