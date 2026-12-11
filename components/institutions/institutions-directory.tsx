"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  GraduationCap,
  MapPin,
  School,
  Search,
  Upload,
  X,
} from "lucide-react";
import { useZapiski } from "@/components/providers/zapiski-provider";
import { SloveniaMap } from "./slovenia-map";
import type { EducationLevel } from "@/lib/types";

const INITIAL_VISIBLE_COUNT = 24;

export function InstitutionsDirectory() {
  const { institutions } = useZapiski();
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<EducationLevel | "all">("all");
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  // Institutions filtered by text search (passed to map so map reacts to search!)
  const searchFiltered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return institutions;
    return institutions.filter(
      (inst) =>
        inst.name.toLowerCase().includes(q) ||
        inst.shortName.toLowerCase().includes(q) ||
        inst.city.toLowerCase().includes(q) ||
        (inst.region?.toLowerCase().includes(q) ?? false) ||
        (inst.parentName?.toLowerCase().includes(q) ?? false)
    );
  }, [institutions, search]);

  const filtered = useMemo(() => {
    return searchFiltered.filter((inst) => {
      if (tab !== "all" && inst.type !== tab) return false;
      if (selectedRegion && inst.region !== selectedRegion) return false;
      if (selectedCity && inst.city !== selectedCity) return false;
      return true;
    });
  }, [searchFiltered, tab, selectedRegion, selectedCity]);

  const highSchoolsCount = useMemo(
    () =>
      searchFiltered.filter(
        (i) =>
          i.type === "high_school" &&
          (!selectedRegion || i.region === selectedRegion) &&
          (!selectedCity || i.city === selectedCity)
      ).length,
    [searchFiltered, selectedRegion, selectedCity]
  );

  const facultiesCount = useMemo(
    () =>
      searchFiltered.filter(
        (i) =>
          i.type === "university" &&
          (!selectedRegion || i.region === selectedRegion) &&
          (!selectedCity || i.city === selectedCity)
      ).length,
    [searchFiltered, selectedRegion, selectedCity]
  );

  const visibleList = showAll
    ? filtered
    : filtered.slice(0, INITIAL_VISIBLE_COUNT);

  const hasActiveFilters =
    Boolean(search.trim()) ||
    tab !== "all" ||
    selectedRegion !== null ||
    selectedCity !== null;

  function clearAllFilters() {
    setSearch("");
    setTab("all");
    setSelectedRegion(null);
    setSelectedCity(null);
    setShowAll(false);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Šole in fakultete
          </h1>
          <p className="mt-1.5 text-sm text-stone-600">
            Razišči vseh {institutions.length} slovenskih srednjih šol, gimnazij
            in fakultet na zemljevidu ali v imeniku. Manjka tvoja šola? Dodaj jo
            ob nalaganju gradiva.
          </p>
        </div>
        <Link
          href="/nalozi"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:border-blue-300 hover:text-blue-700 sm:w-auto"
        >
          <Upload className="h-4 w-4" />
          Dodaj gradivo za svojo šolo
        </Link>
      </div>

      {/* Interactive Slovenia Map */}
      <div className="mt-7">
        <SloveniaMap
          institutions={searchFiltered}
          selectedType={tab}
          selectedRegion={selectedRegion}
          selectedCity={selectedCity}
          onSelectRegion={(region) => {
            setSelectedRegion(region);
            setShowAll(false);
          }}
          onSelectCity={(city) => {
            setSelectedCity(city);
            setShowAll(false);
          }}
        />
      </div>

      {/* Controls */}
      <div className="mt-6 flex flex-col gap-3 sm:mt-7 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid w-full grid-cols-3 rounded-xl border border-stone-200 bg-white p-1 sm:inline-flex sm:w-auto">
          <button
            type="button"
            onClick={() => {
              setTab("all");
              setShowAll(false);
            }}
            className={`min-h-[38px] rounded-lg px-2 py-1.5 text-[11px] font-semibold sm:min-h-0 sm:px-3.5 sm:text-sm ${
              tab === "all"
                ? "bg-slate-900 text-white"
                : "text-stone-600 hover:text-slate-900"
            }`}
          >
            Vse ({highSchoolsCount + facultiesCount})
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("high_school");
              setShowAll(false);
            }}
            className={`min-h-[38px] rounded-lg px-2 py-1.5 text-[11px] font-semibold sm:min-h-0 sm:px-3.5 sm:text-sm ${
              tab === "high_school"
                ? "bg-slate-900 text-white"
                : "text-stone-600 hover:text-slate-900"
            }`}
          >
            <span className="sm:hidden">Srednje ({highSchoolsCount})</span>
            <span className="hidden sm:inline">
              Srednje šole ({highSchoolsCount})
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("university");
              setShowAll(false);
            }}
            className={`min-h-[38px] rounded-lg px-2 py-1.5 text-[11px] font-semibold sm:min-h-0 sm:px-3.5 sm:text-sm ${
              tab === "university"
                ? "bg-slate-900 text-white"
                : "text-stone-600 hover:text-slate-900"
            }`}
          >
            Fakultete ({facultiesCount})
          </button>
        </div>

        <div className="flex flex-1 items-center justify-end gap-2 sm:flex-initial">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 text-xs font-semibold text-stone-600 hover:border-stone-300 hover:text-slate-900 sm:h-10"
            >
              <X className="h-3.5 w-3.5" />
              Počisti
            </button>
          )}
          <div className="relative w-full sm:w-80">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="search"
              enterKeyHint="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setShowAll(false);
              }}
              placeholder="Išči šolo, fakulteto, kraj ali regijo..."
              className="h-11 w-full rounded-xl border border-stone-200 bg-white pl-10 pr-3 text-sm text-slate-900 outline-none focus:border-blue-600 sm:h-10"
            />
          </div>
        </div>
      </div>

      {/* Active Region / City Summary Bar */}
      {(selectedRegion || selectedCity) && (
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-medium text-stone-500">Aktivni filter:</span>
          {selectedRegion && (
            <button
              type="button"
              onClick={() => {
                setSelectedRegion(null);
                setSelectedCity(null);
              }}
              className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 font-semibold text-blue-800 hover:bg-blue-100"
            >
              Regija: {selectedRegion}
              <X className="h-3 w-3" />
            </button>
          )}
          {selectedCity && (
            <button
              type="button"
              onClick={() => setSelectedCity(null)}
              className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-3 py-1 font-semibold text-white hover:bg-slate-800"
            >
              Kraj: {selectedCity}
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
      )}

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center">
          <p className="text-base font-bold text-slate-900">
            Nobena ustanova ne ustreza izbranim filtrom
          </p>
          <p className="mt-1 text-sm text-stone-600">
            Poskusi z drugim iskalnim nizom ali ponastavi filter regije/kraja.
          </p>
          <button
            type="button"
            onClick={clearAllFilters}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Prikaži vse ustanove
          </button>
        </div>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleList.map((inst) => (
              <Link
                key={inst.id}
                href={`/ustanove/${inst.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-5 transition-all hover:border-blue-300 hover:shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${
                        inst.type === "university"
                          ? "bg-blue-50 text-blue-700 group-hover:bg-blue-100"
                          : "bg-emerald-50 text-emerald-700 group-hover:bg-emerald-100"
                      }`}
                    >
                      {inst.type === "university" ? (
                        <GraduationCap className="h-5 w-5" />
                      ) : (
                        <School className="h-5 w-5" />
                      )}
                    </span>
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 font-mono text-xs font-semibold text-blue-700">
                      {inst.notesCount ?? 0} gradiv
                    </span>
                  </div>

                  <h2 className="mt-4 text-base font-bold text-slate-900 group-hover:text-blue-700">
                    {inst.name}
                  </h2>
                  {inst.parentName && (
                    <p className="mt-1 text-xs font-medium text-stone-500">
                      {inst.parentName}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-stone-100 pt-3 text-xs text-stone-500">
                  <span className="inline-flex min-w-0 items-center gap-1 truncate">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">
                      {inst.city}
                      {inst.region ? ` · ${inst.region}` : ""}
                    </span>
                  </span>
                  <span className="shrink-0 font-mono text-[11px] uppercase tracking-wide text-stone-400">
                    {inst.type === "university" ? "Fakulteta" : "Srednja šola"}
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {!showAll && filtered.length > INITIAL_VISIBLE_COUNT && (
            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => setShowAll(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 shadow-2xs transition-colors hover:border-blue-300 hover:text-blue-700"
              >
                <ChevronDown className="h-4 w-4" />
                Prikaži vseh {filtered.length} ustanov (še{" "}
                {filtered.length - INITIAL_VISIBLE_COUNT})
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
