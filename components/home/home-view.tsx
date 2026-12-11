"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  Download,
  Flame,
  Gamepad2,
  GraduationCap,
  MapPin,
  MessageSquare,
  School,
  Search,
  Sparkles,
  Trophy,
  Upload,
} from "lucide-react";
import { useZapiski } from "@/components/providers/zapiski-provider";
import { useForum } from "@/components/providers/forum-provider";
import { NoteCard } from "@/components/notes/note-card";
import { NewsletterForm } from "@/components/newsletter/newsletter-form";
import { SloveniaMap } from "@/components/institutions/slovenia-map";
import { FORUM_FLAIR_LABELS, FORUM_FLAIR_STYLES } from "@/lib/forum-constants";
import type { EducationLevel } from "@/lib/types";

const QUICK_SEARCHES = [
  { label: "Matura matematika", query: "matura matematika" },
  { label: "UL FRI · APS 1", query: "APS 1" },
  { label: "Biologija", query: "biologija" },
  { label: "Mikroekonomija", query: "mikroekonomija" },
  { label: "Slovenščina esej", query: "slovenscina esej" },
  { label: "Rimsko pravo", query: "rimsko pravo" },
];

export function HomeView() {
  const router = useRouter();
  const { notes, institutions, isLoading } = useZapiski();
  const { posts: forumPosts, communities: forumCommunities } = useForum();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLevel, setSelectedLevel] = useState<EducationLevel | "all">(
    "all"
  );
  const [mapRegion, setMapRegion] = useState<string | null>(null);
  const [mapCity, setMapCity] = useState<string | null>(null);

  const hotForumPosts = useMemo(
    () => [...forumPosts].sort((a, b) => b.score - a.score).slice(0, 4),
    [forumPosts]
  );

  const filteredTopNotes = useMemo(() => {
    const base =
      selectedLevel === "all"
        ? notes
        : notes.filter((n) => n.level === selectedLevel);
    return [...base]
      .sort((a, b) => b.upvotesCount - a.upvotesCount)
      .slice(0, 6);
  }, [notes, selectedLevel]);

  const featuredInstitutions = useMemo(() => {
    const base = institutions.filter((i) => {
      if (selectedLevel !== "all" && i.type !== selectedLevel) return false;
      if (mapRegion && i.region !== mapRegion) return false;
      if (mapCity && i.city !== mapCity) return false;
      return true;
    });
    return base.slice(0, 8);
  }, [institutions, selectedLevel, mapRegion, mapCity]);

  const totalDownloads = useMemo(
    () => notes.reduce((sum, n) => sum + n.downloadsCount, 0),
    [notes]
  );

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    if (selectedLevel !== "all") params.set("level", selectedLevel);
    const qs = params.toString();
    router.push(qs ? `/gradiva?${qs}` : "/gradiva");
  }

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-paper-grid border-b border-stone-200/80">
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-8 sm:px-6 sm:pb-20 sm:pt-20">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex max-w-full items-center justify-center gap-2 rounded-2xl border border-stone-200 bg-white px-3 py-1.5 text-[11px] font-semibold leading-snug text-stone-700 shadow-2xs sm:rounded-full sm:px-3.5 sm:text-xs">
              <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
              <span>
                100 % brezplačno · Za srednje šole in fakultete
              </span>
            </div>

            <h1 className="mt-5 text-[28px] font-extrabold leading-[1.14] tracking-tight text-slate-900 sm:mt-6 sm:text-5xl sm:leading-[1.1]">
              Dobri zapiski na enem mestu.{" "}
              <span className="text-blue-700">Najdi jih v sekundah.</span>
            </h1>

            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-stone-600 sm:mt-4 sm:text-lg">
              Preverjeni zapiski, povzetki za maturo in rešeni stari izpiti, ki
              jih delijo slovenski dijaki in študenti.
            </p>

            {/* Level Switcher */}
            <div className="mx-auto mt-6 flex w-full max-w-md rounded-xl border border-stone-200 bg-white p-1 shadow-2xs sm:mt-8 sm:inline-flex sm:w-auto sm:max-w-none">
              {(
                [
                  { id: "all", label: "Vse stopnje", shortLabel: "Vse" },
                  {
                    id: "high_school",
                    label: "Srednja šola & Matura",
                    shortLabel: "Srednja šola",
                  },
                  { id: "university", label: "Fakulteta", shortLabel: "Fakulteta" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedLevel(tab.id)}
                  className={`flex-1 rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors sm:flex-initial sm:px-3.5 sm:py-1.5 sm:text-sm ${
                    selectedLevel === tab.id
                      ? "bg-slate-900 text-white"
                      : "text-stone-600 hover:text-slate-900"
                  }`}
                >
                  <span className="sm:hidden">{tab.shortLabel}</span>
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Instant Search Bar */}
            <form
              onSubmit={handleSearchSubmit}
              className="mx-auto mt-3.5 flex max-w-2xl flex-col gap-2 sm:mt-4 sm:flex-row"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400 sm:left-4" />
                <input
                  type="search"
                  enterKeyHint="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Išči predmet, šolo ali temo (npr. Matura, UL FRI...)"
                  className="h-12 w-full rounded-xl border border-stone-300 bg-white pl-10 pr-4 text-base text-slate-900 shadow-xs outline-none transition-all placeholder:text-stone-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-100 sm:h-13 sm:pl-11 sm:text-sm"
                />
              </div>
              <button
                type="submit"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-800 sm:h-13"
              >
                Išči gradiva
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Quick Search Chips (horizontal scroll on mobile, centered wrap on desktop) */}
            <div className="-mx-4 mt-4 flex flex-nowrap items-center justify-start gap-2 overflow-x-auto px-4 pb-1 no-scrollbar sm:mx-0 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0 sm:pb-0">
              <span className="shrink-0 text-xs font-medium text-stone-500">
                Priljubljeno:
              </span>
              {QUICK_SEARCHES.map((chip) => (
                <Link
                  key={chip.label}
                  href={`/gradiva?q=${encodeURIComponent(chip.query)}`}
                  className="shrink-0 rounded-full border border-stone-200/90 bg-white/90 px-3 py-1.5 text-xs font-medium text-stone-700 transition-colors hover:border-blue-300 hover:text-blue-700 sm:py-1"
                >
                  {chip.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Stats Strip */}
          <div className="mx-auto mt-8 grid max-w-3xl grid-cols-3 divide-x divide-stone-200 rounded-2xl border border-stone-200/90 bg-white/95 py-3.5 text-center shadow-2xs sm:mt-12 sm:py-4">
            <div className="px-2 sm:px-3">
              <div className="font-mono text-lg font-bold text-slate-900 sm:text-2xl">
                {notes.length}
              </div>
              <div className="mt-0.5 text-[11px] leading-tight text-stone-500 sm:text-xs">
                objavljenih gradiv
              </div>
            </div>
            <div className="px-2 sm:px-3">
              <div className="font-mono text-lg font-bold text-slate-900 sm:text-2xl">
                {institutions.length}
              </div>
              <div className="mt-0.5 text-[11px] leading-tight text-stone-500 sm:text-xs">
                šol in fakultet
              </div>
            </div>
            <div className="px-2 sm:px-3">
              <div className="font-mono text-lg font-bold text-slate-900 sm:text-2xl">
                {totalDownloads.toLocaleString("sl-SI")}
              </div>
              <div className="mt-0.5 text-[11px] leading-tight text-stone-500 sm:text-xs">
                prenosov skupnosti
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Top Notes Grid */}
      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Najbolje ocenjeni zapiski
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              {selectedLevel === "high_school"
                ? "Najbolj uporabna gradiva za srednje šole in maturo."
                : selectedLevel === "university"
                  ? "Najbolje ocenjeni zapiski in izpiti slovenskih fakultet."
                  : "Gradiva, ki so drugim dijakom in študentom najbolj pomagala."}
            </p>
          </div>
          <Link
            href={
              selectedLevel === "all"
                ? "/gradiva"
                : `/gradiva?level=${selectedLevel}`
            }
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800"
          >
            Poglej vsa gradiva
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-56 animate-pulse rounded-2xl border border-stone-200 bg-white p-5"
              />
            ))}
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredTopNotes.map((note) => (
              <NoteCard key={note.id} note={note} />
            ))}
          </div>
        )}
      </section>

      {/* Institutions Directory Preview */}
      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Brskaj po šolah in fakultetah
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              Izberi svojo gimnazijo, srednjo šolo ali fakulteto za pregled vseh
              predmetov.
            </p>
          </div>
          <Link
            href="/ustanove"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800"
          >
            Vse ustanove ({institutions.length})
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6">
          <SloveniaMap
            institutions={institutions}
            selectedType={selectedLevel}
            selectedRegion={mapRegion}
            selectedCity={mapCity}
            onSelectRegion={setMapRegion}
            onSelectCity={setMapCity}
            compact
          />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {featuredInstitutions.map((inst) => (
            <Link
              key={inst.id}
              href={`/ustanove/${inst.slug}`}
              className="group flex flex-col justify-between rounded-xl border border-stone-200/90 bg-white p-4 transition-all hover:border-blue-300 hover:shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-stone-100 text-stone-600 group-hover:bg-blue-50 group-hover:text-blue-700">
                    {inst.type === "university" ? (
                      <GraduationCap className="h-4 w-4" />
                    ) : (
                      <School className="h-4 w-4" />
                    )}
                  </span>
                  <span className="rounded-md bg-stone-100 px-2 py-0.5 font-mono text-xs font-medium text-stone-600">
                    {inst.notesCount ?? 0} gradiv
                  </span>
                </div>
                <h3 className="mt-3 line-clamp-2 text-sm font-bold text-slate-900 group-hover:text-blue-700">
                  {inst.name}
                </h3>
              </div>
              <p className="mt-2 text-xs text-stone-500">
                {inst.parentName ? `${inst.parentName} · ` : ""}
                {inst.city}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Forum Highlights */}
      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-semibold text-orange-700">
              <Flame className="h-3.5 w-3.5" />
              Forum skupnosti
            </div>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
              Vroče razprave dijakov in študentov
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              Postavi vprašanje, glasuj za odgovore ali poišči manjkajoče
              zapiske v {forumCommunities.length} skupnostih.
            </p>
          </div>
          <Link
            href="/forum"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800"
          >
            Odpri forum
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2">
          {hotForumPosts.map((post) => (
            <Link
              key={post.id}
              href={`/forum/objava/${post.slug}`}
              className="group flex items-start justify-between gap-4 rounded-2xl border border-stone-200/90 bg-white p-4 transition-all hover:border-blue-300 hover:shadow-xs"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="font-bold text-slate-800">
                    z/{post.communitySlug}
                  </span>
                  <span className="text-stone-300">•</span>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                      FORUM_FLAIR_STYLES[post.flair]
                    }`}
                  >
                    {FORUM_FLAIR_LABELS[post.flair]}
                  </span>
                </div>
                <h3 className="mt-2 line-clamp-2 text-sm font-bold leading-snug text-slate-900 group-hover:text-blue-700">
                  {post.title}
                </h3>
                <div className="mt-2.5 flex items-center gap-3 text-xs text-stone-500">
                  <span>u/{post.authorUsername}</span>
                  <span className="inline-flex items-center gap-1">
                    <MessageSquare className="h-3.5 w-3.5" />
                    {post.commentsCount} komentarjev
                  </span>
                </div>
              </div>
              <div className="flex shrink-0 flex-col items-center rounded-xl border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-center">
                <span className="font-mono text-sm font-extrabold text-orange-600">
                  +{post.score}
                </span>
                <span className="text-[10px] font-medium text-stone-500">
                  glasov
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Interactive Learning + Geography Game Promos */}
      <section className="mx-auto max-w-6xl space-y-4 px-4 pt-12 sm:space-y-5 sm:px-6 sm:pt-16">
        <Link
          href="/ucenje"
          className="group flex flex-col items-stretch justify-between gap-4 rounded-3xl border border-violet-200/80 bg-gradient-to-br from-violet-50/80 via-white to-blue-50/60 p-5 transition-all hover:border-violet-300 hover:shadow-sm sm:flex-row sm:items-center sm:gap-5 sm:p-8"
        >
          <div className="flex items-start gap-3.5 sm:gap-4">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-violet-700 text-white shadow-xs sm:h-12 sm:w-12">
              <Brain className="h-5 w-5 sm:h-6 sm:w-6" />
            </span>
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-violet-800">
                <Sparkles className="h-3 w-3" />
                Novo · Interaktivno učenje
              </div>
              <h2 className="mt-2 text-lg font-extrabold tracking-tight text-slate-900 group-hover:text-violet-700 sm:text-2xl">
                Uči se vizualno: Pitagorov izrek, Vennovi diagrami in več
              </h2>
              <p className="mt-1 max-w-xl text-sm text-stone-600">
                Premikaj trikotnike, barvaj množice in reši interaktivne izzive
                korak za korakom — brez suhoparnega učenja na pamet.
              </p>
            </div>
          </div>

          <span className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition-colors group-hover:bg-violet-700 sm:w-auto">
            <Sparkles className="h-4 w-4 text-amber-300" />
            Začni učenje
            <ArrowRight className="h-4 w-4" />
          </span>
        </Link>

        <Link
          href="/igre"
          className="group flex flex-col items-stretch justify-between gap-4 rounded-3xl border border-blue-200/80 bg-gradient-to-br from-blue-50/80 via-white to-emerald-50/50 p-5 transition-all hover:border-blue-300 hover:shadow-sm sm:flex-row sm:items-center sm:gap-5 sm:p-8"
        >
          <div className="flex items-start gap-3.5 sm:gap-4">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-700 text-white shadow-xs sm:h-12 sm:w-12">
              <Gamepad2 className="h-5 w-5 sm:h-6 sm:w-6" />
            </span>
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-blue-800">
                <MapPin className="h-3 w-3" />
                Nova igra · Zemljevid Slovenije
              </div>
              <h2 className="mt-2 text-lg font-extrabold tracking-tight text-slate-900 group-hover:text-blue-700 sm:text-2xl">
                Kje je ta kraj? Preizkusi svoje znanje Slovenije
              </h2>
              <p className="mt-1 max-w-xl text-sm text-stone-600">
                Pokažemo ti ime slovenskega kraja, ti pa klikneš na zemljevid.
                Pomeri se v klasičnem ali dnevnem izzivu in osvoji vrh lestvice!
              </p>
            </div>
          </div>

          <span className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition-colors group-hover:bg-blue-700 sm:w-auto">
            <Trophy className="h-4 w-4 text-amber-300" />
            Igraj zdaj
            <ArrowRight className="h-4 w-4" />
          </span>
        </Link>
      </section>

      {/* How it works + Community CTA */}
      <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-6 sm:pt-16">
        <div className="rounded-3xl border border-stone-200/90 bg-white p-5 sm:p-10">
          <div className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-3">
            <div className="flex gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">
                  1. Preglej brez prijave
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-stone-600">
                  Vse zapiske lahko takoj pregledaš in preneseš brez plačljivih
                  zidov ali nadležnih oglasov.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">
                  2. Glasuj za kakovost
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-stone-600">
                  Najboljši povzetki in rešeni izpiti se samodejno povzpnejo na
                  vrh pred naslednjim rokom.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                <Download className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">
                  3. Deli svoje zapiske
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-stone-600">
                  Imaš urejen PDF ali povzetek za maturo ali kolokvij? Naloži ga
                  v 30 sekundah in pomagaj generaciji za tabo.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-stone-100 pt-7 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-blue-700 text-white">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-bold text-slate-900">
                  Imaš dobre zapiske na računalniku?
                </p>
                <p className="text-xs text-stone-500">
                  Podpiramo PDF, slike in Markdown povzetke.
                </p>
              </div>
            </div>
            <Link
              href="/nalozi"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800 sm:w-auto sm:py-2.5"
            >
              <Upload className="h-4 w-4" />
              Naloži prvi zapisek
            </Link>
          </div>
        </div>
      </section>

      {/* Newsletter Subscription */}
      <section
        id="novice"
        className="mx-auto max-w-6xl px-4 pt-12 sm:px-6 sm:pt-16"
      >
        <NewsletterForm variant="banner" source="home" />
      </section>
    </div>
  );
}
