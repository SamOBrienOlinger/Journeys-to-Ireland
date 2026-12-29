"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  ArrowLeft, ArrowRight, BookOpen, ExternalLink, FileSearch, Globe2,
  GraduationCap, Search, ShieldCheck, UserRound, X,
} from "lucide-react";
import { LanguageControl, ui, useLanguage } from "../i18n";
import { MobileNavigation } from "../mobile-navigation";
import { BrandMark } from "../brand-mark";
import { FooterCredits } from "../footer-credits";
import { FooterTagline } from "../footer-tagline";
import { FooterNavigation, InlineBackToTop, primarySiteLinks } from "../footer-navigation";
import { factNavLabel } from "../fact-or-fiction/locales";
import { searchText, suggestedQueries, type SearchGroup } from "./search-copy";
import { buildSearchDocuments, searchDocuments, searchExcerpt } from "./search-index";
import { explanationCopy } from "../explanations/explanation-copy";
import { languageHref } from "../url-state";
import { SkipLink } from "../site-accessibility";
import { learningCopy } from "../learning-copy";
import { searchTerms } from "./query-matching";
import "./search.css";

const resultPageSize = 16;
const groups: SearchGroup[] = ["journeys", "facts", "resources", "about"];
const groupIcons: Record<SearchGroup, typeof Search> = {
  journeys: UserRound, facts: ShieldCheck, resources: BookOpen, about: GraduationCap,
};

function highlighted(text: string, query: string): ReactNode {
  const words = searchTerms(query).slice(0, 10);
  if (!words.length) return text;
  const escaped = words.map((word) => word.replace(/[.*+?^$()|[\]{}\\]/g, "\\$&"));
  const expression = new RegExp("(" + escaped.join("|") + ")", "gi");
  const parts = text.split(expression);
  return parts.map((part, index) =>
    words.some((word) => part.toLocaleLowerCase() === word.toLocaleLowerCase())
      ? <mark key={index}>{part}</mark>
      : <span key={index}>{part}</span>
  );
}

function readQuery(): string {
  return new URLSearchParams(window.location.search).get("q")?.slice(0, 180) ?? "";
}

function readGroup(): "all" | SearchGroup {
  const group = new URLSearchParams(window.location.search).get("group");
  return groups.includes(group as SearchGroup) ? group as SearchGroup : "all";
}

export default function SiteSearchPage() {
  const { language, navigationLanguage, setLanguage, dir } = useLanguage();
  const t = searchText[language];
  const shared = ui[language];
  const href = (value: string) => languageHref(value, navigationLanguage);
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<"all" | SearchGroup>("all");
  const [visible, setVisible] = useState(resultPageSize);
  const queryEditing = useRef(false);

  useEffect(() => {
    function restore() { queryEditing.current = false; setQuery(readQuery()); setGroup(readGroup()); setVisible(resultPageSize); }
    const frame = window.requestAnimationFrame(restore);
    window.addEventListener("popstate", restore);
    return () => { window.cancelAnimationFrame(frame); window.removeEventListener("popstate", restore); };
  }, []);

  const documents = useMemo(() => buildSearchDocuments(language), [language]);
  const matches = useMemo(() => searchDocuments(documents, query), [documents, query]);
  const shown = useMemo(() => group === "all" ? matches : matches.filter((item) => item.group === group), [matches, group]);
  const perGroup = useMemo(() => Object.fromEntries(groups.map((item) => [item, matches.filter((match) => match.group === item).length])) as Record<SearchGroup, number>, [matches]);

  function changeQuery(value: string, editing = false) {
    const next = value.slice(0, 180);
    setQuery(next);
    setVisible(resultPageSize);
    setGroup("all");
    // Keep the previous search in Back history, with one entry per editing session.
    const url = new URL(window.location.href);
    if (next.trim()) url.searchParams.set("q", next.trim());
    else url.searchParams.delete("q");
    url.searchParams.delete("group");
    if (url.href !== window.location.href) {
      window.history[editing && queryEditing.current ? "replaceState" : "pushState"](
        window.history.state, "", url.pathname + url.search + url.hash,
      );
      queryEditing.current = editing;
    } else if (!editing) queryEditing.current = false;
  }

  function changeGroup(next: "all" | SearchGroup) {
    queryEditing.current = false;
    setGroup(next);
    setVisible(resultPageSize);
    const url = new URL(window.location.href);
    if (next === "all") url.searchParams.delete("group");
    else url.searchParams.set("group", next);
    if (url.href !== window.location.href) window.history.pushState(window.history.state, "", url.pathname + url.search + url.hash);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    queryEditing.current = false;
    const heading = document.getElementById("search-results-title");
    heading?.scrollIntoView({ block: "start", behavior: "auto" });
    heading?.focus({ preventScroll: true });
  }

  return <main className="site-search-page" lang={language} dir={dir}>
    <SkipLink language={language} targetId="search-title" />
    <nav className="home-nav site-search-nav" aria-label={shared.siteName + ": " + shared.menu}>
      <a className="brand-button" href={href("../")} aria-label={shared.siteName + ": " + shared.home}>
        <BrandMark rootPrefix="../" />
        <span>{shared.siteName}</span>
      </a>
      <div className="nav-links"><a className="nav-link" href={href("../#choose-character")}>{shared.journeys}</a><a className="nav-link" href={href("../resources/")}>{shared.hub}</a><a className="nav-link" href={href("../#official-guidance")}>{shared.official}</a><a className="nav-link" href={href("../fact-or-fiction/")}>{factNavLabel(language)}</a><a className="nav-link site-search-link" href={href("./")} aria-current="page"><Search size={17} aria-hidden="true" />{searchText[language].nav}</a><a className="nav-link" href={href("../about/")}>{shared.about}</a></div>
      <LanguageControl language={language} setLanguage={setLanguage} label={shared.language} />
      <MobileNavigation links={primarySiteLinks(language, "../", "search", navigationLanguage)} language={language} setLanguage={setLanguage} languageLabel={shared.language}
      menuLabel={shared.menu} closeLabel={shared.closeMenu} />
    </nav>

    <header className="search-hero utility-header">
      <div className="search-hero-inner utility-header-inner">
        <a className="search-back" href={href("../")}><ArrowLeft size={17} aria-hidden="true" />{t.back}</a>
        <p className="eyebrow"><FileSearch size={18} aria-hidden="true" />{t.eyebrow}</p>
        <h1 id="search-title" tabIndex={-1}>{t.title}</h1>
        <p className="search-intro">{t.intro}</p>
        <form className="site-search-form" role="search" onSubmit={submit}>
          <label className="sr-only" htmlFor="site-search-query">{t.title}</label>
          <Search size={22} aria-hidden="true" />
          <input id="site-search-query" name="q" type="search" autoComplete="off" enterKeyHint="search"
            value={query} onChange={(event) => changeQuery(event.target.value, true)} onBlur={() => { queryEditing.current = false; }} placeholder={t.placeholder} />
          {query ? <button className="search-input-clear" type="button" onClick={() => changeQuery("")} aria-label={t.clear}><X size={19} aria-hidden="true" /></button> : null}
          <button className="search-submit" type="submit" aria-label={t.submit}><span>{t.submit}</span><ArrowRight size={17} aria-hidden="true" /></button>
        </form>
        <p className="search-scope"><Globe2 size={16} aria-hidden="true" />{t.scope}</p>
      </div>
    </header>

    <section className="search-body" aria-labelledby="search-results-title">
      {!query.trim() ? (
        <div className="search-empty-start">
          <div className="search-section-title"><p className="eyebrow">{t.featured}</p><h2 id="search-results-title" tabIndex={-1}>{t.suggestions}</h2><p>{t.tip}</p></div>
          <div className="search-suggestion-list">{(suggestedQueries[language] ?? suggestedQueries.en!).map((suggestion) =>
            <button key={suggestion} type="button" onClick={() => changeQuery(suggestion)}>
              <Search size={17} aria-hidden="true" />{suggestion}<ArrowRight size={15} aria-hidden="true" />
            </button>)}</div>
          <div className="search-sections-grid">{groups.map((item) => {
            const Icon = groupIcons[item];
            return <div className="search-section-summary" key={item}><Icon size={23} aria-hidden="true" /><h3>{t.groups[item]}</h3></div>;
          })}</div>
        </div>
      ) : (
        <>
          <div className="search-section-title">
            <p className="eyebrow">{t.nav}</p>
            <h2 id="search-results-title" tabIndex={-1}>{matches.length} {t.results} {t.forQuery} <span className="search-quoted-query" dir="auto">“{query.trim()}”</span></h2>
            <p>{t.guidance}</p>
          </div>
          <div className="search-result-filters" aria-label={t.filters} role="group">
            <button type="button" aria-pressed={group === "all"} onClick={() => changeGroup("all")}>
              {t.all}<span>{matches.length}</span>
            </button>
            {groups.map((item) => <button type="button" aria-pressed={group === item} onClick={() => changeGroup(item)} key={item}>
              {t.groups[item]}<span>{perGroup[item]}</span>
            </button>)}
          </div>
          <p className="sr-only" role="status" aria-live="polite">{shown.length} {t.results}</p>

          {shown.length ? <>
            <div className="search-result-grid">
              {shown.slice(0, visible).map((item) => {
                const Icon = groupIcons[item.group];
                return <article className="site-search-result" key={item.id}>
                  <div className="search-result-meta"><span className="search-result-group"><Icon size={15} aria-hidden="true" />{t.groups[item.group]}</span><span>{item.meta}</span></div>
                  <h3><a href={href(item.href)}><span className="search-result-title">{highlighted(item.title, query)}<span className="sr-only"> · {t.open}</span></span><ArrowRight size={18} aria-hidden="true" /></a></h3>
                  <p>{highlighted(searchExcerpt(item, query), query)}</p>
                  {item.sourceUrl && <a className="search-stage-note" href={item.sourceUrl} target="_blank" rel="noreferrer">
                    {learningCopy(language).openResource}<span className="sr-only">: {item.title}</span><ExternalLink size={15} aria-hidden="true" />
                  </a>}
                  {item.stage ? <a className="search-stage-note" href={href(item.href)}><BookOpen size={15} aria-hidden="true" />{explanationCopy[language].readLink}<ArrowRight size={15} aria-hidden="true" /></a> : null}
                </article>;
              })}
            </div>
            <InlineBackToTop language={language} />
            {shown.length > visible ? <button className="quiet-button search-load-more" type="button" onClick={() => setVisible((count) => count + resultPageSize)}>
              {t.more} ({shown.length - visible})<ArrowRight size={16} aria-hidden="true" />
            </button> : null}
          </> : <div className="search-no-results" role="status">
            <FileSearch size={34} aria-hidden="true" /><h3>{t.empty}</h3><p>{t.emptyHelp}</p>
            <div className="search-recovery-actions"><button className="quiet-button" type="button" onClick={() => changeQuery("")}>{t.clear}</button><a className="quiet-button" href={href("../resources/")}>{shared.hub}</a></div>
            <div className="search-suggestion-list search-recovery-suggestions" aria-label={t.suggestions}>{(suggestedQueries[language] ?? suggestedQueries.en!).slice(0, 3).map((suggestion) => <button key={suggestion} type="button" onClick={() => changeQuery(suggestion)}>{suggestion}<ArrowRight size={15} aria-hidden="true" /></button>)}</div>
          </div>}
        </>
      )}
    </section>
    <footer className="site-footer">
      <div className="site-footer-content">
        <FooterTagline siteName={shared.siteName} text={shared.tagline} />
        <FooterNavigation language={language} navigationLanguage={navigationLanguage} rootPrefix="../" currentPage="search" />
        <FooterCredits language={language} rootPrefix="../">
          <a href="https://samobrienolinger.github.io/SamOBrienOlinger/" target="_blank" rel="noreferrer">Social Fabric Software<ExternalLink size={15} aria-hidden="true" /></a>
        </FooterCredits>
      </div>
    </footer>
  </main>;
}
