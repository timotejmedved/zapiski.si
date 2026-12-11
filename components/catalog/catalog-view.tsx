"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronDown,
  Filter,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Upload,
} from "lucide-react";
import { useZapiski } from "@/components/providers/zapiski-provider";
import { NoteCard } from "@/components/notes/note-card";
import { CATEGORY_LABELS, YEAR_LEVEL_OPTIONS } from "@/lib/constants";
import type { EducationLevel, NoteCategory } from "@/lib/types";

export function CatalogView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { notes, institutions, subjects, isLoading } = useZapiski();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const query = searchParams.get("q") ?? "";
  const level = (searchParams.get("level") as EducationLevel | "all") ?? "all";
  const institutionSlug = searchParams.get("institution") ?? "";
  const subjectSlug = searchParams.get("subject") ?? "";
  const category = (searchParams.get("category") as NoteCategory | "all") ?? "all";
  const yearLevel = searchParams.get("year") ?? "";
  const sort =
    (searchParams.get("sort") as "popular" | "newest" | "downloads") ?? "popular";

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (!value || value === "all") {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    // Reset dependent filters when switching level
    if (key === "level") {
      params.delete("institution");
      params.delete("subject");
      params.delete("year");
    }
    const qs = params.toString();
    router.replace(qs ? `/gradiva?${qs}` : "/gradiva", { scroll: false });
  }

  function resetFilters() {
    router.replace("/gradiva", { scroll: false });
  }

  const availableInstitutions = useMemo(() => {
    if (level === "all") return institutions;
    return institutions.filter((i) => i.type === level);
  }, [institutions, level]);

  const availableSubjects = useMemo(() => {
    return subjects.filter((s) => {
      if (level !== "all" && s.level !== level) return false;
      if (
        institutionSlug &&
        s.institutionSlug &&
        s.institutionSlug !== institutionSlug
      ) {
        return false;
      }
      return true;
    });
  }, [subjects, level, institutionSlug]);

  const availableYears = useMemo(() => {
    if (level === "high_school") return YEAR_LEVEL_OPTIONS.high_school;
    if (level === "university") return YEAR_LEVEL_OPTIONS.university;
    return Array.from(
      new Set([...YEAR_LEVEL_OPTIONS.high_school, ...YEAR_LEVEL_OPTIONS.university])
    );
  }, [level]);

  const filteredNotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = notes.filter((n) => {
      if (level !== "all" && n.level !== level) return false;
      if (institutionSlug && n.institutionSlug !== institutionSlug) return false;
      if (subjectSlug && n.subjectSlug !== subjectSlug) return false;
      if (category !== "all" && n.category !== category) return false;
      if (yearLevel && n.yearLevel !== yearLevel) return false;
      if (q) {
        const haystack = [
          n.title,
          n.description,
          n.institutionName,
          n.institutionShortName,
          n.subjectName,
          n.yearLevel,
          n.extractedText,
        ]
          .join(" ")
          .toLowerCase();
        return q.split(/\s+/).every((token) => haystack.includes(token));
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sort === "newest") return b.createdAt - a.createdAt;
      if (sort === "downloads") return b.downloadsCount - a.downloadsCount;
      return b.upvotesCount - a.upvotesCount;
    });
  }, [notes, query, level, institutionSlug, subjectSlug, category, yearLevel, sort]);

  const secondaryFilterCount =
    (institutionSlug ? 1 : 0) +
    (subjectSlug ? 1 : 0) +
    (category !== "all" ? 1 : 0) +
    (yearLevel ? 1 : 0);

  const hasActiveFilters = Boolean(
    query || level !== "all" || secondaryFilterCount > 0
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Knjižnica gradiv
          </h1>
          <p className="mt-1.5 text-sm text-stone-600">
            Brskaj po zapiskih, povzetkih, starih izpitih in maturitetnih
            gradivih slovenskih šol in fakultet.
          </p>
        </div>
        <Link
          href="/nalozi"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-800 sm:w-auto"
        >
          <Upload className="h-4 w-4" />
          Naloži zapiske
        </Link>
      </div>

      {/* Filter Panel */}
      <div className="mt-5 rounded-2xl border border-stone-200/90 bg-white p-3.5 shadow-2xs sm:mt-7 sm:p-5">
        <div className="grid grid-cols-1 gap-2.5 sm:gap-3 md:grid-cols-12">
          {/* Search Input */}
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="search"
              enterKeyHint="search"
              value={query}
              onChange={(e) => updateParam("q", e.target.value)}
              placeholder="Išči naslov, predmet, vsebino..."
              className="h-11 w-full rounded-xl border border-stone-200 bg-[#FAF9F6] pl-10 pr-3 text-sm text-slate-900 outline-none transition-colors focus:border-blue-600 focus:bg-white sm:h-10 sm:rounded-lg"
            />
          </div>

          {/* Level Tabs */}
          <div className="flex rounded-xl border border-stone-200 bg-[#FAF9F6] p-0.5 sm:rounded-lg md:col-span-4">
            {(
              [
                { id: "all", label: "Vse" },
                { id: "high_school", label: "Srednja šola" },
                { id: "university", label: "Fakulteta" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => updateParam("level", opt.id)}
                className={`min-h-[38px] flex-1 rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors sm:min-h-0 sm:rounded-md sm:px-2.5 ${
                  level === opt.id
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-stone-600 hover:text-slate-900"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Sort + Mobile Filter Toggle */}
          <div className="grid grid-cols-2 gap-2 md:col-span-3 md:block">
            <div className="relative">
              <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <select
                value={sort}
                onChange={(e) => updateParam("sort", e.target.value)}
                aria-label="Razvrsti gradiva"
                className="h-11 w-full appearance-none rounded-xl border border-stone-200 bg-[#FAF9F6] pl-9 pr-3 text-sm font-medium text-slate-800 outline-none focus:border-blue-600 focus:bg-white sm:h-10 sm:rounded-lg"
              >
                <option value="popular">Najbolje ocenjeno</option>
                <option value="newest">Najnovejše</option>
                <option value="downloads">Največ prenosov</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => setMobileFiltersOpen((v) => !v)}
              aria-expanded={mobileFiltersOpen}
              className={`inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors md:hidden ${
                mobileFiltersOpen || secondaryFilterCount > 0
                  ? "border-blue-200 bg-blue-50 text-blue-800"
                  : "border-stone-200 bg-[#FAF9F6] text-slate-800"
              }`}
            >
              <Filter className="h-3.5 w-3.5" />
              <span>Filtri</span>
              {secondaryFilterCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-700 px-1.5 font-mono text-[11px] font-bold text-white">
                  {secondaryFilterCount}
                </span>
              )}
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  mobileFiltersOpen ? "rotate-180" : ""
                }`}
              />
            </button>
          </div>
        </div>

        {/* Secondary Dropdowns (collapsible on mobile, always visible on desktop) */}
        <div
          className={`mt-3 grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-4 ${
            mobileFiltersOpen ? "grid" : "hidden md:grid"
          }`}
        >
          <select
            value={institutionSlug}
            onChange={(e) => updateParam("institution", e.target.value)}
            aria-label="Izberi ustanovo"
            className="h-11 rounded-xl border border-stone-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-blue-600 sm:h-10 sm:rounded-lg"
          >
            <option value="">Vse šole in fakultete</option>
            {availableInstitutions.map((inst) => (
              <option key={inst.id} value={inst.slug}>
                {inst.shortName} — {inst.city}
              </option>
            ))}
          </select>

          <select
            value={subjectSlug}
            onChange={(e) => updateParam("subject", e.target.value)}
            aria-label="Izberi predmet"
            className="h-11 rounded-xl border border-stone-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-blue-600 sm:h-10 sm:rounded-lg"
          >
            <option value="">Vsi predmeti</option>
            {availableSubjects.map((sub) => (
              <option key={sub.id} value={sub.slug}>
                {sub.name}
              </option>
            ))}
          </select>

          <select
            value={category}
            onChange={(e) => updateParam("category", e.target.value)}
            aria-label="Izberi vrsto gradiva"
            className="h-11 rounded-xl border border-stone-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-blue-600 sm:h-10 sm:rounded-lg"
          >
            <option value="all">Vse vrste gradiv</option>
            {(Object.keys(CATEGORY_LABELS) as NoteCategory[]).map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORY_LABELS[cat]}
              </option>
            ))}
          </select>

          <select
            value={yearLevel}
            onChange={(e) => updateParam("year", e.target.value)}
            aria-label="Izberi letnik"
            className="h-11 rounded-xl border border-stone-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-blue-600 sm:h-10 sm:rounded-lg"
          >
            <option value="">Vsi letniki</option>
            {availableYears.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-3 text-xs text-stone-500">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Filter className="h-3.5 w-3.5" />
            Prikazanih {filteredNotes.length} od {notes.length} gradiv
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:text-blue-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Počisti filtre
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      {isLoading ? (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-56 animate-pulse rounded-2xl border border-stone-200 bg-white p-5"
            />
          ))}
        </div>
      ) : filteredNotes.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center">
          <h2 className="text-lg font-bold text-slate-900">
            Za izbrane filtre še ni gradiv
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-stone-600">
            Poskusi razširiti iskanje ali pa bodi prvi, ki naloži zapiske za ta
            predmet in pomaga sošolcem.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-stone-50"
              >
                Pokaži vsa gradiva
              </button>
            )}
            <Link
              href="/nalozi"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
            >
              <Upload className="h-4 w-4" />
              Naloži prvi zapisek
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredNotes.map((note) => (
            <NoteCard key={note.id} note={note} />
          ))}
        </div>
      )}
    </div>
  );
}
