"use client";

import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import {
  Accessibility, ArrowLeft, ArrowRight, BookOpen, BriefcaseBusiness, Check, CheckCircle2,
  BookmarkCheck, ChevronDown, ExternalLink, GalleryHorizontal, Globe2, GraduationCap, HeartHandshake, Languages, LayoutGrid, Map, MapPin,
  NotebookPen, RotateCcw, Scale, Search, ShieldCheck, Sparkles, Users,
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  characters, routeFilters, stepsByRoute,
  type RouteFilter, type RouteKey,
} from "./journey-data";
import { LanguageControl, localCharacter, localFilter, localRoute, localStep, ui, useLanguage } from "./i18n";
import { additionalOfficialSourceDescriptions } from "./additional-page-copy";
import { MobileNavigation } from "./mobile-navigation";
import { CharacterPortrait } from "./character-portrait";
import { CharacterCarousel } from "./character-carousel";
import { characterCarouselCopy } from "./character-carousel-copy";
import {
  completedStorageKey, createSavedJourney, parseCompletedJourneys, parseSavedJourneys,
  progressStorageKey, serialiseSavedJourneys, type SavedJourney, type SavedJourneys,
} from "./journey-progress";
import { journeyControls } from "./journey-translations";
import { learningCopy } from "./learning-copy";
import { ipoApplicationUrl, isdPublisher, protectionResources } from "./protection-guidance";
import { SourceDetails } from "./source-details";
import { JourneyInsight, JourneyRecap } from "./journey-learning-panels";
import { resourceTopicForRoute } from "./journey-learning";
import { usePageMotion } from "./use-page-motion";
import { BrandMark } from "./brand-mark";
import { FooterCredits } from "./footer-credits";
import { FooterTagline } from "./footer-tagline";
import { FooterNavigation, InlineBackToTop, primarySiteLinks, type HomeSectionTarget } from "./footer-navigation";
import { factNavLabel, factUi } from "./fact-or-fiction/locales";
import { searchText } from "./search/search-copy";
import { engagementCopy } from "./engagement-copy";
import { ChapterBanner, JourneyCharacter } from "./journey-chapter";
import { JourneyChoiceComparison } from "./journey-choice-comparison";
import { JourneyAudio } from "./journey-audio";
import { JourneyGlossary } from "./journey-glossary";
import { JourneyJournalEntry, JourneyJournalLibrary, useJourneyJournal } from "./journey-journal-panels";
import { journalCopy } from "./journal-copy";
import { JourneyComparison } from "./journey-comparison";
import { journeyRefinementsCopy } from "./journey-refinements-copy";
import { journeySelectionCopy, loadingSavedJourneysText } from "./journey-selection-copy";
import { SkipLink } from "./site-accessibility";
import { languageHref } from "./url-state";
import { journeyNavigationHref, landingHeadingId, landingTarget, linkedCharacterId, readJourneyHistory, withJourneyHistory, type JourneyHistoryEntry, type LandingTarget } from "./journey-navigation";
import "./engagement.css";
import "./search/search.css";
import "./fact-or-fiction/facts.css";
import "./journey-refinements.css";
import "./editorial-artwork.css";
import { EditorialIllustration } from "./editorial-illustration";
import { illustrations } from "./illustrations";

const scrollBehavior = (): ScrollBehavior => window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

type StoryView = { view: "story"; saved: SavedJourney; completed: boolean; reviewing: boolean; revealedGuidance: string };
type LandingView = { view: "landing"; selectedId: string; filter: RouteFilter; gridView: boolean };

const routeIcons: Record<RouteKey, typeof ShieldCheck> = {
  critical: BriefcaseBusiness, general: BriefcaseBusiness, protection: ShieldCheck,
  study: GraduationCap, family: HeartHandshake,
  "protection-access": Accessibility, "eu-mobility": Globe2, "family-safety": ShieldCheck,
};

const guidanceSources: [string, string, string, "independent"?][] = [
  [isdPublisher + " (ISD)", "Work, study, family, registration and permission", "https://www.irishimmigration.ie/"],
  ["Employment Permits", "Current permit types, eligibility and occupation lists", "https://enterprise.gov.ie/en/what-we-do/workplace-and-skills/employment-permits/"],
  ["International Protection Office", "How to apply for international protection and get to Citywest Reception Centre", ipoApplicationUrl],
  ["Irish Refugee Council", "Independent advice on rights and procedures for applications made on or after 12 June 2026", "https://www.irishrefugeecouncil.ie/get-help/information-hub/", "independent"],
  ["Workplace Relations Commission", "Employment rights and workplace remedies", "https://www.workplacerelations.ie/en/what_you_should_know/"],
];

const officialSourceDescriptions = {
  ga: ["Obair, staidéar, teaghlach, clárú agus cead","Cineálacha ceada, incháilitheacht agus liostaí gairmeacha reatha","Iarratas ar chosaint idirnáisiúnta in Éirinn","Cearta agus nósanna imeachta, lena n-áirítear iarratais an 12 Meitheamh 2026 nó ina dhiaidh","Cearta fostaíochta agus leigheasanna san ionad oibre"],
  ar: ["العمل والدراسة والأسرة والتسجيل والإذن","أنواع التصاريح الحالية والأهلية وقوائم المهن","التقدم للحماية الدولية في أيرلندا","الحقوق والإجراءات، بما فيها الطلبات في 12 يونيو 2026 أو بعده","حقوق العمل وسبل الانتصاف في مكان العمل"],
  ...additionalOfficialSourceDescriptions,
};

type GuidanceLink = { title: string; description: string; href: string };

function GuidanceLinks({ links }: { links: GuidanceLink[] }) {
  return links.map(({ title, description, href }) => (
    <a key={href} href={href} target="_blank" rel="noreferrer">
      <span><strong><bdi>{title}</bdi></strong><small><bdi>{description}</bdi></small></span>
      <ExternalLink size={17} aria-hidden="true" />
    </a>
  ));
}

// Both resuming and answering record the interaction before navigating away.
function recordInteraction(saved: Omit<SavedJourney, "updatedAt">, updatedAt = Date.now()): SavedJourney {
  return { ...saved, updatedAt };
}

export default function Home() {
  const [selectedId, setSelectedId] = useState("");
  const [filter, setFilter] = useState<RouteFilter>("all");
  const [started, setStarted] = useState(false);
  const navigationEntryRef = useRef<JourneyHistoryEntry | undefined>(undefined);
  const navigationViewsRef = useRef(new globalThis.Map<string, StoryView | LandingView>());
  const navigationInitialisedRef = useRef(false);
  const [navigationFocus, setNavigationFocus] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [checkedSteps, setCheckedSteps] = useState<number[]>([]);
  const [choiceOrder, setChoiceOrder] = useState<Record<number, string[]>>({});
  const [completed, setCompleted] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [plainLanguage, setPlainLanguage] = useState(true);
  const [guidanceMode, setGuidanceMode] = useState<"guided" | "practice">("guided");
  const [revealedGuidance, setRevealedGuidance] = useState("");
  const [gridView, setGridView] = useState(false);
  const pageRef = useRef<HTMLElement>(null);
  const decisionPanelRef = useRef<HTMLElement>(null);
  const stageHeadingRef = useRef<HTMLHeadingElement>(null);
  const completionHeadingRef = useRef<HTMLHeadingElement>(null);
  const characterHeadingRef = useRef<HTMLHeadingElement>(null);
  const landingFocusRef = useRef<LandingTarget | null>(null);
  const [savedJourneys, setSavedJourneys] = useState<SavedJourneys>({});
  const [storageReady, setStorageReady] = useState(false);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const { language, navigationLanguage, setLanguage, dir } = useLanguage();
  const [completedCharacters, setCompletedCharacters] = useState<string[]>([]);
  const journal = useJourneyJournal();

  useEffect(() => {
    function readProgress() {
      try {
        setSavedJourneys(parseSavedJourneys(window.localStorage.getItem(progressStorageKey)));
        setCompletedCharacters(parseCompletedJourneys(window.localStorage.getItem(completedStorageKey)));
      } catch { setStorageAvailable(false); }
      setStorageReady(true);
    }
    const frame = window.requestAnimationFrame(readProgress);
    function syncStorage(event: StorageEvent) {
      if (event.key === null || event.key === progressStorageKey || event.key === completedStorageKey) readProgress();
    }
    function syncRestoredPage(event: PageTransitionEvent) {
      if (event.persisted) readProgress();
    }
    window.addEventListener("storage", syncStorage);
    window.addEventListener("pageshow", syncRestoredPage);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("storage", syncStorage);
      window.removeEventListener("pageshow", syncRestoredPage);
    };
  }, []);

  const t = ui[language];
  const controls = journeyControls(language);
  const learning = learningCopy(language);
  const experience = engagementCopy(language);
  const refinements = journeyRefinementsCopy(language);
  const baseCharacter = useMemo(() => characters.find((item) => item.id === selectedId), [selectedId]);
  const character = useMemo(() => baseCharacter ? localCharacter(baseCharacter, language) : undefined, [baseCharacter, language]);
  const visibleCharacters = useMemo(() => characters.filter((item) => filter === "all" || item.filter === filter).map((item) => localCharacter(item, language)), [filter, language]);
  const steps = character ? stepsByRoute[character.route].map((item, index) => {
    const translated = localStep(item, character.route, language);
    const order = choiceOrder[index];
    return order ? { ...translated, choices: order.map((id) => translated.choices.find((choice) => choice.id === id)).filter((choice) => choice !== undefined) } : translated;
  }) : [];
  const step = steps[stepIndex];
  const selection = journeySelectionCopy[language];
  const stagePosition = step && `${controls.stage} ${stepIndex + 1} ${t.of} ${steps.length} · ${step.stage}`;
  const decisionsChecked = selection.checked.replace("{count}", String(checkedSteps.length)).replace("{total}", String(steps.length));
  const checked = checkedSteps.includes(stepIndex);
  const choiceId = answers[stepIndex] || "";
  const choice = step?.choices.find((item) => item.id === choiceId);
  const guidanceContext = `${selectedId}:${stepIndex}:${guidanceMode}`;
  const firstUnfinishedStep = steps.findIndex((item, index) => !checkedSteps.includes(index) || !item.choices.some((option) => option.id === answers[index]));
  const recentJourney = Object.values(savedJourneys).sort((a, b) => b.updatedAt - a.updatedAt)[0];
  const recentCharacter = recentJourney ? characters.find((item) => item.id === recentJourney.characterId) : undefined;

  usePageMotion(pageRef,
    started ? (completed ? `recap:${selectedId}` : "journey") : `home:${filter}`,
    started && !completed ? `${selectedId}:${stepIndex}` : null);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      if (started) {
        const heading = completed ? completionHeadingRef.current : stageHeadingRef.current;
        heading?.focus({ preventScroll: true });
        // A new screen must settle before the next keyboard or pointer action.
        const start = window.matchMedia("(max-width: 900px)").matches && !completed
          ? pageRef.current?.querySelector(".journey-layout") : decisionPanelRef.current;
        start?.scrollIntoView({ block: "start", behavior: "instant" });
        if (heading && heading.getBoundingClientRect().bottom > window.innerHeight - 20) {
          heading.scrollIntoView({ block: "center", behavior: "instant" });
        }
      } else if (landingFocusRef.current) {
        const target = landingFocusRef.current;
        landingFocusRef.current = null;
        const heading = document.getElementById(landingHeadingId(target));
        heading?.focus({ preventScroll: true });
        document.querySelector(target)?.scrollIntoView({ block: "start", behavior: "instant" });
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [started, stepIndex, completed, selectedId, navigationFocus]);

  useEffect(() => () => {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }, [started, stepIndex, language]);

  function persistJourneys(journeys: SavedJourneys, finished = completedCharacters) {
    let mergedJourneys = journeys;
    let mergedCompleted = finished;
    let available = true;
    try {
      // Apply this interaction's changed character to the latest stored snapshot.
      // Other tabs may have saved a different character since this page rendered.
      mergedJourneys = parseSavedJourneys(window.localStorage.getItem(progressStorageKey));
      for (const id of new Set([...Object.keys(savedJourneys), ...Object.keys(journeys)])) {
        if (savedJourneys[id] === journeys[id]) continue;
        if (journeys[id]) mergedJourneys[id] = journeys[id];
        else delete mergedJourneys[id];
      }
      mergedCompleted = [...new Set([...parseCompletedJourneys(window.localStorage.getItem(completedStorageKey)), ...finished])];
      window.localStorage.setItem(progressStorageKey, serialiseSavedJourneys(mergedJourneys));
      window.localStorage.setItem(completedStorageKey, JSON.stringify(mergedCompleted));
    } catch {
      // Keep every in-memory attempt if storage is readable but cannot be written.
      mergedJourneys = journeys;
      mergedCompleted = finished;
      available = false;
    }
    setSavedJourneys(mergedJourneys);
    setCompletedCharacters(mergedCompleted);
    setStorageAvailable(available);
  }

  // Save within the interaction, before a link can leave the page.
  function saveActiveJourney(changes: Partial<SavedJourney>) {
    if (!baseCharacter || !storageReady) return;
    persistJourneys({ ...savedJourneys, [baseCharacter.id]: recordInteraction({
      characterId: baseCharacter.id, route: baseCharacter.route, stepIndex,
      answers, checkedSteps, choiceOrder, plainLanguage, guidanceMode, ...changes,
    }) });
  }

  function rememberCurrentView() {
    const entry = navigationEntryRef.current;
    if (!entry) return;
    if (started && baseCharacter && entry.view === "story" && entry.characterId === baseCharacter.id) {
      navigationViewsRef.current.set(entry.id, {
        view: "story", completed, reviewing, revealedGuidance,
        saved: {
          characterId: baseCharacter.id, route: baseCharacter.route, stepIndex, answers, checkedSteps, choiceOrder,
          plainLanguage, guidanceMode, updatedAt: savedJourneys[baseCharacter.id]?.updatedAt ?? 0,
        },
      });
    } else if (!started && entry.view === "landing") {
      navigationViewsRef.current.set(entry.id, { view: "landing", selectedId, filter, gridView });
    }
  }

  function writeNavigation(entry: JourneyHistoryEntry, method: "push" | "replace", target: string) {
    window.history[method === "push" ? "pushState" : "replaceState"](
      withJourneyHistory(window.history.state, entry), "", journeyNavigationHref(window.location.href, target),
    );
    navigationEntryRef.current = entry;
  }

  function ensureLandingEntry() {
    if (navigationInitialisedRef.current) return;
    navigationInitialisedRef.current = true;
    const target = landingTarget(window.location.hash);
    const entry: JourneyHistoryEntry = { version: 1, id: window.crypto.randomUUID(), view: "landing", target };
    // Reload and fresh shared links still open the selector, even if this tab previously held a story.
    writeNavigation(entry, "replace", window.location.hash);
    navigationViewsRef.current.set(entry.id, { view: "landing", selectedId: linkedCharacterId(target) ?? selectedId, filter, gridView });
  }

  function showStory(view: StoryView) {
    const saved = view.saved;
    landingFocusRef.current = null;
    setRevealedGuidance(view.revealedGuidance);
    setSelectedId(saved.characterId);
    setStepIndex(saved.stepIndex);
    setAnswers(saved.answers);
    setCheckedSteps(saved.checkedSteps);
    setChoiceOrder(saved.choiceOrder);
    setPlainLanguage(saved.plainLanguage);
    setGuidanceMode(saved.guidanceMode ?? "guided");
    setCompleted(view.completed);
    setReviewing(view.reviewing);
    setStarted(true);
    setNavigationFocus((value) => value + 1);
  }

  function resumeJourney(saved: SavedJourney) {
    ensureLandingEntry();
    rememberCurrentView();
    const currentEntry = navigationEntryRef.current;
    const entry: JourneyHistoryEntry = started && currentEntry?.view === "story" && currentEntry.characterId === saved.characterId
      ? currentEntry : { version: 1, id: window.crypto.randomUUID(), view: "story", characterId: saved.characterId };
    writeNavigation(entry, entry === currentEntry ? "replace" : "push", `#character-${saved.characterId}`);
    const view: StoryView = { view: "story", saved, completed: false, reviewing: false, revealedGuidance: "" };
    navigationViewsRef.current.set(entry.id, view);
    showStory(view);
    persistJourneys({ ...savedJourneys, [saved.characterId]: recordInteraction(saved) });
  }

  function startCharacter(id: string) {
    const nextCharacter = characters.find((item) => item.id === id);
    if (!nextCharacter || !storageReady) return;
    resumeJourney(savedJourneys[id] ?? createSavedJourney(nextCharacter));
  }

  function restartJourney() {
    if (!baseCharacter || !storageReady) return;
    resumeJourney(createSavedJourney(baseCharacter));
  }

  function completeJourney() {
    if (!character || !steps.every((item, index) => checkedSteps.includes(index) && item.choices.some((option) => option.id === answers[index]))) return;
    setCompleted(true);
    setReviewing(false);
    journal.record(character.id, answers, checkedSteps);
    const remaining = { ...savedJourneys };
    delete remaining[character.id];
    persistJourneys(remaining, [...new Set([...completedCharacters, character.id])]);
  }

  function revisitDecision(index: number) {
    setRevealedGuidance("");
    setStepIndex(index);
    setCompleted(false);
    setReviewing(true);
    saveActiveJourney({ stepIndex: index });
  }

  function visitChapter(index: number) {
    const firstUnchecked = steps.findIndex((_, itemIndex) => !checkedSteps.includes(itemIndex));
    if (!steps[index] || (!checkedSteps.includes(index) && index !== firstUnchecked && index !== stepIndex)) return;
    if (completed) { revisitDecision(index); return; }
    setRevealedGuidance("");
    setStepIndex(index);
    saveActiveJourney({ stepIndex: index });
  }

  function nextStep() {
    if (!checked || !choice) return;
    setRevealedGuidance("");
    if (stepIndex === steps.length - 1) {
      if (firstUnfinishedStep >= 0) {
        setStepIndex(firstUnfinishedStep);
        saveActiveJourney({ stepIndex: firstUnfinishedStep });
      } else completeJourney();
    } else {
      setStepIndex(stepIndex + 1);
      saveActiveJourney({ stepIndex: stepIndex + 1 });
    }
  }

  function previousStep() {
    if (stepIndex === 0) return;
    setRevealedGuidance("");
    setStepIndex(stepIndex - 1);
    saveActiveJourney({ stepIndex: stepIndex - 1 });
  }

  function selectAnswer(value: string) {
    const nextAnswers = { ...answers, [stepIndex]: value };
    const nextChecked = checkedSteps.filter((index) => index !== stepIndex);
    setAnswers(nextAnswers);
    setCheckedSteps(nextChecked);
    saveActiveJourney({ answers: nextAnswers, checkedSteps: nextChecked });
  }

  function checkAnswer() {
    if (!choice) return;
    const nextChecked = [...new Set([...checkedSteps, stepIndex])];
    setCheckedSteps(nextChecked);
    saveActiveJourney({ checkedSteps: nextChecked });
  }

  function togglePlainLanguage() {
    setPlainLanguage(!plainLanguage);
    saveActiveJourney({ plainLanguage: !plainLanguage });
  }

  function changeGuidanceMode(mode: "guided" | "practice") {
    setRevealedGuidance("");
    setGuidanceMode(mode);
    saveActiveJourney({ guidanceMode: mode });
  }

  function showLanding(target: LandingTarget, view?: LandingView, focus = true) {
    const linked = characters.find((item) => item.id === linkedCharacterId(target));
    const focusTarget = view && linked && view.selectedId !== linked.id ? "#choose-character" : target;
    landingFocusRef.current = focus ? focusTarget : null;
    const nextFilter = view?.filter ?? filter;
    setFilter(!view && linked && nextFilter !== "all" && nextFilter !== linked.filter ? "all" : nextFilter);
    if (view) setGridView(view.gridView);
    setStarted(false); setCompleted(false); setReviewing(false); setStepIndex(0); setAnswers({}); setCheckedSteps([]); setChoiceOrder({});
    setSelectedId(view?.selectedId ?? linked?.id ?? "");
    if (focus) setNavigationFocus((value) => value + 1);
  }

  function resetJourney(target: LandingTarget = "#top") {
    ensureLandingEntry();
    rememberCurrentView();
    const entry: JourneyHistoryEntry = { version: 1, id: window.crypto.randomUUID(), view: "landing", target };
    const view: LandingView = { view: "landing", selectedId: "", filter, gridView };
    writeNavigation(entry, "push", target);
    navigationViewsRef.current.set(entry.id, view);
    showLanding(target, view);
  }

  function selectRoute(next: RouteFilter) {
    if (next !== filter) {
      ensureLandingEntry();
      rememberCurrentView();
      // Keep direct character links intact. Other filter changes return to the
      // results heading on Back, with layout and filter held in the existing view history.
      const target = linkedCharacterId(window.location.hash) ? landingTarget(window.location.hash) : "#choose-character";
      writeNavigation({ version: 1, id: window.crypto.randomUUID(), view: "landing", target }, "push", target);
      setFilter(next);
      if (next !== "all" && character?.filter !== next) setSelectedId("");
    }
    window.requestAnimationFrame(() => {
      characterHeadingRef.current?.focus({ preventScroll: true });
      document.querySelector("#choose-character")?.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
    });
  }

  function navigateHomeSection(target: HomeSectionTarget) {
    // The active story and landing sections share a route, but only one is
    // mounted at a time. Restore the landing screen before focusing its target.
    resetJourney(target);
  }

  const initialiseNavigation = useEffectEvent(() => {
    if (navigationInitialisedRef.current) return;
    ensureLandingEntry();
    const target = landingTarget(window.location.hash);
    const linked = characters.find((item) => item.id === linkedCharacterId(target));
    if (linked) {
      setSelectedId(linked.id);
      setFilter((current) => current === "all" || current === linked.filter ? current : "all");
      window.requestAnimationFrame(() => document.getElementById(`character-${linked.id}`)?.scrollIntoView({ block: "start", behavior: "instant" }));
    }
  });

  const restoreNavigation = useEffectEvent(() => {
    if (!storageReady) return;
    const entry = readJourneyHistory(window.history.state, window.location.hash);
    const currentEntry = navigationEntryRef.current;
    // Language changes share the same view entry. Do not reset its active control or decisions.
    if (entry && currentEntry && entry.id === currentEntry.id && (entry.view === "story"
      ? currentEntry.view === "story" && entry.characterId === currentEntry.characterId
      : currentEntry.view === "landing" && entry.target === currentEntry.target)) return;
    rememberCurrentView();
    if (entry?.view === "story") {
      const remembered = navigationViewsRef.current.get(entry.id);
      const saved = savedJourneys[entry.characterId];
      const memory = remembered?.view === "story" && remembered.saved.characterId === entry.characterId ? remembered : undefined;
      const view: StoryView | undefined = memory ?? (saved
        ? { view: "story", saved, completed: false, reviewing: false, revealedGuidance: "" } : undefined);
      if (view) {
        navigationEntryRef.current = entry;
        showStory(view);
        return;
      }
    }
    const target = entry?.view === "landing" ? entry.target : landingTarget(window.location.hash);
    const destination: JourneyHistoryEntry = entry?.view === "landing" ? entry
      : { version: 1, id: window.crypto.randomUUID(), view: "landing", target };
    const remembered = navigationViewsRef.current.get(destination.id);
    const view = remembered?.view === "landing" ? remembered : undefined;
    if (entry !== destination) writeNavigation(destination, "replace", window.location.hash);
    else navigationEntryRef.current = destination;
    showLanding(target, view);
  });

  useEffect(() => {
    if (!storageReady) return;
    const frame = window.requestAnimationFrame(initialiseNavigation);
    return () => window.cancelAnimationFrame(frame);
  }, [storageReady]);

  useEffect(() => {
    function restore() { restoreNavigation(); }
    window.addEventListener("popstate", restore);
    window.addEventListener("hashchange", restore);
    return () => {
      window.removeEventListener("popstate", restore);
      window.removeEventListener("hashchange", restore);
    };
  }, []);

  if (started && character) {
    return (
      <main className="journey-shell story-journey" ref={pageRef} lang={language} dir={dir}>
        <SkipLink language={language} targetId={completed ? "completion-title" : "decision-title"} />
        <header className="journey-topbar">
          <button className="brand-button" type="button" aria-label={`${t.siteName}: ${controls.returnHome}`} onClick={() => resetJourney()}>
            <BrandMark /><span>{t.siteName}</span>
          </button>
          <div className="journey-tools">
            <LanguageControl language={language} setLanguage={setLanguage} label={t.language} />
            <a className="quiet-button compact-button" href={languageHref("resources/", navigationLanguage)} aria-label={t.hub}><BookOpen size={17} aria-hidden="true" />{t.hub}</a>
            <a className="quiet-button compact-button" href={languageHref("search/", navigationLanguage)} aria-label={searchText[language].nav}><Search size={17} aria-hidden="true" />{searchText[language].nav}</a>
            <a className="quiet-button compact-button journal-nav-link" href="#learning-journal" aria-label={experience.journal} onClick={(event) => { event.preventDefault(); resetJourney("#learning-journal"); }}><NotebookPen size={17} aria-hidden="true" />{experience.journal}</a>
            <button className="quiet-button compact-button" type="button" aria-label={t.change} onClick={() => resetJourney("#choose-character")}><Users size={17} aria-hidden="true" /> {t.change}</button>
          </div>
        </header>

        <div className="journey-layout journey-layout-expanded">
          <JourneyCharacter character={character} steps={steps} stepIndex={stepIndex} checkedSteps={checkedSteps} completed={completed} language={language} onReview={visitChapter} />

          <section className="decision-panel" ref={decisionPanelRef} aria-labelledby={completed ? "completion-title" : "decision-title"}>
            {!completed && step ? <>
              <div className="progress-row">
                <span id="stage-progress">{stagePosition}</span>
                <span className="checked-count">{decisionsChecked}</span>
              </div>
              <Progress value={100 * checkedSteps.length / steps.length} aria-label={t.progress}
                aria-valuetext={`${stagePosition} · ${decisionsChecked}`} />
              <ChapterBanner route={character.route} index={stepIndex} stage={step.stage} language={language} />
              <div className="decision-heading">
                <div className="decision-kicker"><p className="eyebrow">{step.eyebrow}</p><span>{step.stage}</span></div>
                <h2 id="decision-title" ref={stageHeadingRef} tabIndex={-1} aria-describedby="stage-progress">{step.title}</h2><p className="scene" data-stage-copy>{step.scene}</p>
              </div>
              <details className="journey-reading-options">
                <summary><Languages size={18} aria-hidden="true" /><span>{refinements.readingOptions}</span><small>{guidanceMode === "guided" ? experience.guided : experience.practice}</small><ChevronDown size={17} aria-hidden="true" /></summary>
                <div className="journey-reading-options-content">
                  <div className="learning-tools">
                    <JourneyAudio language={language} title={step.title} scene={step.scene}
                      guidance={guidanceMode === "guided" || checked || revealedGuidance === guidanceContext ? (plainLanguage ? step.plainLaw : step.law) : ""}
                      question={step.question} choices={step.choices} feedback={checked && choice ? `${choice.feedback} ${choice.consequence}` : undefined}
                      contextKey={`${character.id}:${stepIndex}`} />
                    <button className="tool-button" type="button" onClick={togglePlainLanguage}><Languages size={17} aria-hidden="true" />{plainLanguage ? t.detailed : t.plain}</button>
                  </div>
                  <fieldset className="learning-mode"><legend>{experience.learningMode}</legend>
                    <div className="learning-mode-controls">
                      <button type="button" aria-pressed={guidanceMode === "guided"} onClick={() => changeGuidanceMode("guided")}>{experience.guided}</button>
                      <button type="button" aria-pressed={guidanceMode === "practice"} onClick={() => changeGuidanceMode("practice")}>{experience.practice}</button>
                    </div><p>{guidanceMode === "guided" ? experience.guidedHint : experience.practiceHint}</p>
                  </fieldset>
                  <JourneyGlossary language={language} />
                  <button className="quiet-button restart-button" type="button" disabled={!storageReady} onClick={restartJourney}><RotateCcw size={16} aria-hidden="true" />{controls.restart}</button>
                </div>
              </details>
              <details className="story-guidance" key={guidanceContext} open={guidanceMode === "guided"}
                onToggle={(event) => setRevealedGuidance(event.currentTarget.open ? guidanceContext : "")}>
                <summary><Scale size={19} aria-hidden="true" /><span>{t.rule}</span><ChevronDown size={17} aria-hidden="true" /></summary>
                <div className="law-card"><div><p data-stage-copy>{plainLanguage ? step.plainLaw : step.law}</p><a href={step.sourceUrl} target="_blank" rel="noreferrer">{t.source}: {step.sourceLabel}<ExternalLink size={14} aria-hidden="true" /></a>
                  <details className="story-source"><summary>{experience.sourceDetails}</summary><SourceDetails href={step.sourceUrl} language={language} /></details>
                </div></div>
              </details>
              <fieldset className="choice-fieldset">
                <legend id="decision-question">{step.question}</legend>
                <RadioGroup value={choiceId} onValueChange={selectAnswer} className="choice-list" aria-labelledby="decision-question" dir={dir}>
                  {step.choices.map((item, index) => (
                    <label className={"choice-card " + (choiceId === item.id ? "selected" : "")} key={item.id}>
                      <RadioGroupItem value={item.id} id={stepIndex + "-" + item.id} aria-labelledby={`choice-${stepIndex}-${item.id}`} />
                      <span className="choice-letter" aria-hidden="true">{String.fromCharCode(65 + index)}</span><span id={`choice-${stepIndex}-${item.id}`} className="choice-text">{item.label}</span>
                    </label>
                  ))}
                </RadioGroup>
              </fieldset>
              <div className="feedback-status" role="status" aria-atomic="true">{checked && choice ? <div className={"feedback-card " + (choice.correct ? "correct" : "consider")}>
                {choice.correct ? <CheckCircle2 size={22} aria-hidden="true" /> : <Map size={22} aria-hidden="true" />}
                <div><strong>{choice.correct ? t.safer : t.risk}</strong><span className="feedback-meaning">{experience.whatMeans}</span><p>{choice.feedback}</p><div className="consequence"><span>{t.changes}</span>{choice.consequence}</div></div>
              </div> : null}</div>
              {checked && choice ? <JourneyInsight character={character} step={step} index={stepIndex} language={language} /> : null}
              {!storageAvailable ? <p className="storage-notice" role="status">{controls.saveUnavailable}</p> : null}
              <div className="decision-actions">
                <button className="quiet-button" type="button" aria-label={t.back} onClick={previousStep} disabled={stepIndex === 0}><ArrowLeft size={17} aria-hidden="true" /> {t.back}</button>
                {!checked ? <button className="primary-button" type="button" disabled={!choiceId} onClick={checkAnswer}>{t.check} <ArrowRight size={17} aria-hidden="true" /></button>
                  : <button className="primary-button" type="button" onClick={nextStep}>{stepIndex === steps.length - 1 ? firstUnfinishedStep >= 0 ? `${experience.review}: ${steps[firstUnfinishedStep].stage}` : t.complete : t.next}<ArrowRight size={17} aria-hidden="true" /></button>}
              </div>
              {checked && choice ? <JourneyChoiceComparison key={`${character.id}:${stepIndex}:${choice.id}`} step={step} choice={choice} language={language} /> : null}
              {storageAvailable ? <p className="story-save-status"><BookmarkCheck size={14} aria-hidden="true" />{experience.saved}</p> : null}
              {reviewing ? <button className="quiet-button recap-return" type="button" onClick={completeJourney} disabled={!steps.every((item, index) => checkedSteps.includes(index) && item.choices.some((option) => option.id === answers[index]))}><BookOpen size={17} aria-hidden="true" />{learning.returnToRecap}</button> : null}
            </> : <div className="completion-card completion-card-expanded">
              <div className="completion-icon"><CheckCircle2 size={34} aria-hidden="true" /></div><p className="eyebrow">{t.done}</p>
              <h2 id="completion-title" ref={completionHeadingRef} tabIndex={-1}>{learning.recapTitle.replace("{name}", character.name)}</h2>
              <p>{learning.recapIntro}</p>
              {!journal.available ? <p className="storage-notice" role="status">{journalCopy(language).unavailable}</p> : null}
              <JourneyRecap character={character} steps={steps} answers={answers} checkedSteps={checkedSteps} language={language} navigationLanguage={navigationLanguage} onRevisit={(index) => revisitDecision(index)}>
                <JourneyJournalEntry characterId={character.id} journal={journal} language={language} showDecisions={false} />
              </JourneyRecap>
              <EditorialIllustration artwork={illustrations.hapennyBridge} className="editorial-artwork--reflection" />
              <JourneyComparison characterId={character.id} completedIds={completedCharacters} language={language} onExplore={startCharacter} />
              <div className="completion-actions"><button className="primary-button" type="button" onClick={() => resetJourney("#choose-character")}><RotateCcw size={17} aria-hidden="true" /> {t.chooseAnother}</button><a className="quiet-button" href={languageHref(`resources/?topic=${resourceTopicForRoute(character.route)}#resource-browser`, navigationLanguage)}><BookOpen size={17} aria-hidden="true" />{t.openIrelandHub}</a></div>
            </div>}
          </section>
        </div>
        <InlineBackToTop language={language} />
        <footer className="site-footer journey-footer">
          <div className="site-footer-content">
            <FooterTagline siteName={t.siteName} text={t.tagline} />
            <FooterNavigation language={language} navigationLanguage={navigationLanguage} rootPrefix="" currentPage="journeys" onHomeNavigation={navigateHomeSection} />
            <FooterCredits language={language} rootPrefix="">
              <a href="https://samobrienolinger.github.io/SamOBrienOlinger/" target="_blank" rel="noreferrer">Social Fabric Software</a>
            </FooterCredits>
          </div>
        </footer>
      </main>
    );
  }

  const tasks = protectionResources(learning);
  // Resolve positional translations before separating independent advice.
  const directories = guidanceSources.map(([label, description, href, group], index) => ({
    title: label, href, group,
    description: language === "en" ? description : officialSourceDescriptions[language][index],
  }));

  return <main ref={pageRef} lang={language} dir={dir}>
    <SkipLink language={language} targetId="home-title" />
    <section className="hero-section hero-section-expanded" id="top">
      <nav className="home-nav" aria-label={`${t.siteName}: ${t.menu}`}><a className="brand-button" href="#top" aria-label={`${t.siteName}: ${t.home}`}><BrandMark /><span>{t.siteName}</span></a><div className="nav-links"><a className="nav-link" href={languageHref("resources/", navigationLanguage)}>{t.hub}</a><a className="nav-link" href="#official-guidance">{t.official}</a><a className="nav-link" href={languageHref("fact-or-fiction/", navigationLanguage)}>{factNavLabel(language)}</a><a className="nav-link site-search-link" href={languageHref("search/", navigationLanguage)}><Search size={17} aria-hidden="true" />{searchText[language].nav}</a><a className="nav-link" href={languageHref("about/", navigationLanguage)}>{t.about}</a></div><LanguageControl language={language} setLanguage={setLanguage} label={t.language} /><MobileNavigation links={primarySiteLinks(language, "", "home", navigationLanguage)} language={language} setLanguage={setLanguage} languageLabel={t.language} menuLabel={t.menu} closeLabel={t.closeMenu} /></nav>
      <div className="hero-content hero-content-expanded">
        <p className="eyebrow">{t.heroEyebrow}</p>
        <div className="hero-heading">
          <h1 id="home-title" tabIndex={-1}>{t.heroTitle}</h1>
          <img
            className="hero-mobile-image"
            src={illustrations.hero.src}
            data-illustration-collection={illustrations.hero.collection}
            alt=""
            width={1672}
            height={941}
            decoding="async"
            fetchPriority="high"
          />
        </div>
        <div className="hero-copy"><p>{t.heroIntro}</p></div>
        {recentJourney && recentCharacter ? <div className="resume-banner">
          <div><span className="mini-label">{controls.savedJourney}</span><strong>{recentCharacter.name}</strong><span>{controls.stage} {recentJourney.stepIndex + 1} {t.of} {stepsByRoute[recentCharacter.route].length} · {localStep(stepsByRoute[recentCharacter.route][recentJourney.stepIndex], recentCharacter.route, language).stage}</span></div>
          <button className="primary-button" type="button" disabled={!storageReady} onClick={() => resumeJourney(recentJourney)}>{controls.resumeJourney.replace("{name}", recentCharacter.name.split(" ")[0])}<ArrowRight size={18} aria-hidden="true" /></button>
        </div> : null}
        <div className="hero-actions"><a className="primary-button hero-button" href="#route-finder">{t.findJourney} <ArrowRight size={18} aria-hidden="true" /></a><a className="quiet-button hero-secondary" href={languageHref("resources/", navigationLanguage)}><BookOpen size={18} aria-hidden="true" /><span>{t.exploreInfo}</span><ArrowRight className="action-arrow" size={18} aria-hidden="true" /></a></div>
        <form className="home-search" method="get" action="search/" role="search" aria-label={searchText[language].title}>
          <input type="hidden" name="lang" value={navigationLanguage} />
          <Search size={19} aria-hidden="true" /><label className="sr-only" htmlFor="home-keyword-search">{searchText[language].title}</label>
          <input id="home-keyword-search" name="q" type="search" autoComplete="off" enterKeyHint="search" placeholder={searchText[language].placeholder} />
          <button type="submit"><span>{searchText[language].submit}</span><ArrowRight size={17} aria-hidden="true" /></button>
        </form>
      </div>
    </section>

    <section className="experience-map" data-reveal="experience-map" aria-labelledby="experience-title">
      <div><p className="eyebrow">{t.howEyebrow}</p><h2 id="experience-title">{t.howTitle}</h2></div>
      <ol>
        <li className="experience-card-maroon"><span className="experience-icon" aria-hidden="true"><Users /></span><strong>{t.how1}</strong></li>
        <li className="experience-card-teal"><span className="experience-icon" aria-hidden="true"><ArrowRight /></span><strong>{t.how2}</strong></li>
        <li className="experience-card-gold"><span className="experience-icon" aria-hidden="true"><Scale /></span><strong>{t.how3}</strong></li>
        <li className="experience-card-maroon"><span className="experience-icon" aria-hidden="true"><CheckCircle2 /></span><strong>{t.how4}</strong></li>
      </ol>
    </section>

    <section className="route-finder" id="route-finder" aria-labelledby="route-finder-title">
      <div className="route-finder-copy" data-reveal="route-finder-copy"><p className="eyebrow">{t.routeEyebrow}</p><h2 id="route-finder-title" tabIndex={-1}>{t.routeTitle}</h2><p>{t.routeNote}</p></div>
      <div className="route-filter-grid" role="group" aria-label={t.routeTitle}>{routeFilters.map((item) => {
        const local = localFilter(item.id, language);
        const selected = filter === item.id;
        return <button type="button" className={"route-filter " + (selected ? "selected" : "")} aria-pressed={selected} key={item.id} onClick={() => selectRoute(item.id)}><span className="route-filter-heading"><span>{local.label}</span><span className="selection-indicator" aria-hidden="true">{selected ? <Check size={14} /> : null}</span></span><small>{local.description}</small></button>;
      })}</div>
    </section>

    <section className="character-section character-section-expanded" id="choose-character">
      <div className="section-heading" data-reveal="character-heading"><div><p className="eyebrow">{t.chooseEyebrow}</p><h2 id="character-picker-title" ref={characterHeadingRef} tabIndex={-1} aria-describedby="character-match-description">{t.chooseTitle}</h2></div><div className="learning-progress-card"><Sparkles size={20} aria-hidden="true" /><div><strong>{completedCharacters.length} {t.of} {characters.length} {t.explored}</strong><span>{storageAvailable ? t.saved : controls.saveUnavailable}</span></div></div></div>
      <div className="character-view-tools">
        <div className="character-match-feedback">
          <p id="character-result-count" role="status" aria-atomic="true">
            {refinements.journeysShown.replace("{count}", String(visibleCharacters.length))}
            <span> · {localFilter(filter, language).label}</span>
          </p>
          <p id="character-match-description">{localFilter(filter, language).description}</p>
          <div className="route-actions">
            <a href="#route-finder" onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
              event.preventDefault();
              resetJourney("#route-finder");
            }}>{selection.changeRoute}</a>
            {filter !== "all" && <button type="button" onClick={() => selectRoute("all")}>
              {selection.showAll.replace("{count}", String(characters.length))}
            </button>}
          </div>
        </div>
        <div className="journey-layout-switch" role="group" aria-label={selection.layout}>
          <button type="button" aria-pressed={!gridView} onClick={() => setGridView(false)}>
            <GalleryHorizontal size={17} aria-hidden="true" />{selection.carousel}
          </button>
          <button type="button" aria-pressed={gridView} onClick={() => setGridView(true)}>
            <LayoutGrid size={17} aria-hidden="true" />{selection.grid}
          </button>
        </div>
      </div>
      {!storageReady ? <p id="character-loading-status" role="status">{loadingSavedJourneysText[language]}</p> : null}
      <CharacterCarousel
        itemIds={visibleCharacters.map((item) => item.id)}
        selectedId={selectedId}
        direction={dir}
        label={t.choose}
        copy={characterCarouselCopy(language)}
        expanded={gridView}
      >
        <div className="character-grid character-carousel-track" dir={dir}>
          {visibleCharacters.map((item) => {
            const Icon = routeIcons[item.route];
            const finished = completedCharacters.includes(item.id);
            const savedJourney = savedJourneys[item.id];
            return (
              <article id={`character-${item.id}`} data-reveal={`character-${item.id}`} className="character-card" key={item.id} aria-labelledby={`character-name-${item.id}`}>
                <div className="card-topline">
                  <CharacterPortrait character={item} />
                  <span className="route-tag"><Icon size={14} aria-hidden="true" />{localRoute(item.route, language).short}</span>
                </div>
                {finished ? <span className="completed-badge"><Check size={13} aria-hidden="true" />{t.exploredBadge}</span> : null}
                <h3 id={`character-name-${item.id}`}>{item.name}</h3>
                <p className="character-meta">{item.pronouns} · {item.origin}</p>
                <p className="character-role">{item.role}</p>
                <p className="character-summary" id={`character-summary-${item.id}`}>{item.summary}</p>
                {savedJourney ? <p className="character-saved-stage"><BookmarkCheck size={14} aria-hidden="true" />{controls.stage} {savedJourney.stepIndex + 1} {t.of} {stepsByRoute[item.route].length}</p> : null}
                <a className="card-action" id={`start-${item.id}`} aria-describedby={`character-summary-${item.id}${storageReady ? "" : " character-loading-status"}`} aria-disabled={!storageReady} href={`#character-${item.id}`} onClick={(event) => {
                  if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0) {
                    event.preventDefault();
                    startCharacter(item.id);
                  }
                }}>
                  {savedJourney ? controls.resumeJourney.replace("{name}", item.name.split(" ")[0]) : `${t.walkWith} ${item.name.split(" ")[0]}`} <ArrowRight size={16} aria-hidden="true" />
                </a>
              </article>
            );
          })}
        </div>
      </CharacterCarousel>
    </section>

    <InlineBackToTop language={language} />
    <JourneyJournalLibrary journal={journal} language={language} onExplore={startCharacter} />

    <section className="fact-home-teaser" aria-labelledby="fact-home-teaser-title">
      <div><p className="eyebrow">{factUi[language].eyebrow}</p><h2 id="fact-home-teaser-title">{factNavLabel(language)}</h2><p>{factUi[language].intro}</p></div>
      <a className="primary-button" href={languageHref("fact-or-fiction/", navigationLanguage)}>{factNavLabel(language)} <ArrowRight size={18} aria-hidden="true" /></a>
    </section>

    <section className="hub-preview" id="information-hub-topics" aria-labelledby="hub-title"><div data-reveal="hub-introduction"><p className="eyebrow">{t.afterStory}</p><h2 id="hub-title">{t.practicalTitle}</h2><p>{t.practicalText}</p><a className="primary-button" href={languageHref("resources/", navigationLanguage)}>{t.openHub} <ArrowRight size={18} aria-hidden="true" /></a></div><nav className="hub-topic-grid" data-reveal="hub-topics" aria-label={t.hub}><a href={languageHref("resources/?topic=work#resource-browser", navigationLanguage)}><BriefcaseBusiness aria-hidden="true" /><span>{t.workPermits}</span><ArrowRight className="hub-topic-arrow" size={18} aria-hidden="true" /></a><a href={languageHref("resources/?topic=protection#resource-browser", navigationLanguage)}><ShieldCheck aria-hidden="true" /><span>{t.protectionSafety}</span><ArrowRight className="hub-topic-arrow" size={18} aria-hidden="true" /></a><a href={languageHref("resources/?topic=study#resource-browser", navigationLanguage)}><GraduationCap aria-hidden="true" /><span>{t.studyEducation}</span><ArrowRight className="hub-topic-arrow" size={18} aria-hidden="true" /></a><a href={languageHref("resources/?topic=family#resource-browser", navigationLanguage)}><HeartHandshake aria-hidden="true" /><span>{t.familyCommunity}</span><ArrowRight className="hub-topic-arrow" size={18} aria-hidden="true" /></a><a href={languageHref("resources/?topic=arrival#resource-browser", navigationLanguage)}><MapPin aria-hidden="true" /><span>{t.arrivalRegistration}</span><ArrowRight className="hub-topic-arrow" size={18} aria-hidden="true" /></a><a href={languageHref("resources/?topic=rights#resource-browser", navigationLanguage)}><Scale aria-hidden="true" /><span>{t.rightsAdvice}</span><ArrowRight className="hub-topic-arrow" size={18} aria-hidden="true" /></a></nav>
    </section>

    <InlineBackToTop language={language} />
    <section className="guidance-section" id="official-guidance">
      <div>
        <div className="guidance-intro" data-reveal="guidance-introduction">
          <p className="eyebrow">{t.checkEyebrow}</p>
          <h2 id="official-guidance-title" tabIndex={-1}>{t.checkTitle}</h2>
          <p>{t.checkText}</p>
          <a className="source-method-link" href={languageHref("about/#source-method", navigationLanguage)}>{learning.sourceMethodLink}</a>
        </div>
        <h3 className="guidance-publisher"><bdi>{isdPublisher} (ISD)</bdi></h3>
        <div className="source-list source-list-detailed protection-links">
          <GuidanceLinks links={tasks.filter(item => item.organisation === isdPublisher)} />
        </div>
      </div>
      <div>
        <h3 className="guidance-publisher">{learning.authorityHeading}</h3>
        <div className="source-list source-list-detailed">
          <GuidanceLinks links={tasks.filter(item => item.organisation !== isdPublisher)
            .map(({ title, href, organisation }) => ({ title, href, description: organisation }))} />
          <GuidanceLinks links={directories.filter(item => !item.group)} />
        </div>
        <h3 className="guidance-publisher">{learning.independentHeading}</h3>
        <div className="source-list source-list-detailed">
          <GuidanceLinks links={directories.filter(item => item.group === "independent")} />
        </div>
      </div>
    </section>
    <footer className="site-footer">
      <div className="site-footer-content">
        <FooterTagline siteName={t.siteName} text={t.tagline} />
        <FooterNavigation language={language} navigationLanguage={navigationLanguage} rootPrefix="" currentPage="home" />
        <FooterCredits language={language} rootPrefix="">
          <a href="https://samobrienolinger.github.io/SamOBrienOlinger/" target="_blank" rel="noreferrer">Social Fabric Software</a>
        </FooterCredits>
      </div>
    </footer>
  </main>;
}
