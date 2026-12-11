"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "convex/react";
import {
  ArrowLeft,
  BookOpen,
  Clock,
  GraduationCap,
  Layers,
  MapPin,
  Plus,
  School,
  Search,
  Upload,
} from "lucide-react";
import { api } from "@/convex/_generated/api";
import { useZapiski } from "@/components/providers/zapiski-provider";
import { NoteCard } from "@/components/notes/note-card";
import { CreateSubjectModal } from "./create-subject-modal";
import type { Program, Subject } from "@/lib/types";

function InstitutionProgramsLoader({
  slug,
  children,
}: {
  slug: string;
  children: (programs: Program[], isLoading: boolean) => React.ReactNode;
}) {
  const rawPrograms = useQuery(api.programs.listByInstitution, {
    institutionSlug: slug,
  });

  const programs: Program[] = useMemo(
    () =>
      (rawPrograms ?? []).map((p) => ({
        id: String(p._id),
        slug: p.slug,
        name: p.name,
        level: p.level,
        institutionSlug: p.institutionSlug,
        degreeType: p.degreeType,
        durationYears: p.durationYears,
        subjectSlugs: p.subjectSlugs,
      })),
    [rawPrograms]
  );

  return <>{children(programs, rawPrograms === undefined)}</>;
}

export function InstitutionDetailView({ slug }: { slug: string }) {
  const { institutions, notes, subjects, isConvexLive, user, requireAuth } =
    useZapiski();
  const [selectedProgramSlug, setSelectedProgramSlug] = useState<string | null>(
    null
  );
  const [degreeFilter, setDegreeFilter] = useState<string>("all");
  const [programSearch, setProgramSearch] = useState("");
  const [subjectModalOpen, setSubjectModalOpen] = useState(false);

  const institution = useMemo(
    () => institutions.find((i) => i.slug === slug),
    [institutions, slug]
  );

  const institutionNotes = useMemo(
    () =>
      notes
        .filter((n) => n.institutionSlug === slug)
        .sort((a, b) => b.upvotesCount - a.upvotesCount),
    [notes, slug]
  );

  const subjectBySlug = useMemo(() => {
    const map = new Map<string, Subject>();
    for (const s of subjects) {
      map.set(s.slug, s);
    }
    return map;
  }, [subjects]);

  const noteCountBySubject = useMemo(() => {
    const map = new Map<string, number>();
    for (const n of institutionNotes) {
      map.set(n.subjectSlug, (map.get(n.subjectSlug) ?? 0) + 1);
    }
    return map;
  }, [institutionNotes]);

  const uniqueNoteSubjects = useMemo(() => {
    const map = new Map<string, { slug: string; name: string; count: number }>();
    for (const n of institutionNotes) {
      const prev = map.get(n.subjectSlug);
      map.set(n.subjectSlug, {
        slug: n.subjectSlug,
        name: n.subjectName,
        count: (prev?.count ?? 0) + 1,
      });
    }
    return Array.from(map.values());
  }, [institutionNotes]);

  if (!institution) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6">
        <h1 className="text-2xl font-bold text-slate-900">
          Ustanova ni bila najdena
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Preveri povezavo ali izberi šolo iz imenika ustanov.
        </p>
        <Link
          href="/ustanove"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Nazaj na šole in fakultete
        </Link>
      </div>
    );
  }

  function renderProgramsSection(programs: Program[], isLoadingPrograms: boolean) {
    const degreeTypes = Array.from(
      new Set(programs.map((p) => p.degreeType).filter(Boolean) as string[])
    );

    const q = programSearch.trim().toLowerCase();
    const filteredPrograms = programs.filter((p) => {
      if (degreeFilter !== "all" && p.degreeType !== degreeFilter) return false;
      if (q && !p.name.toLowerCase().includes(q)) return false;
      return true;
    });

    const activeProgram =
      filteredPrograms.find((p) => p.slug === selectedProgramSlug) ??
      programs.find((p) => p.slug === selectedProgramSlug) ??
      null;

    // Resolve subjects for the active program (or union of all program subjects + custom institution subjects)
    const institutionCustomSlugs = subjects
      .filter((s) => s.institutionSlug === institution!.slug)
      .map((s) => s.slug);

    const relevantSubjectSlugs = activeProgram
      ? activeProgram.subjectSlugs ?? []
      : Array.from(
          new Set([
            ...programs.flatMap((p) => p.subjectSlugs ?? []),
            ...institutionCustomSlugs,
          ])
        );

    const resolvedSubjects = relevantSubjectSlugs
      .map((sSlug) => subjectBySlug.get(sSlug))
      .filter((s): s is Subject => Boolean(s))
      .sort(
        (a, b) =>
          (noteCountBySubject.get(b.slug) ?? 0) -
            (noteCountBySubject.get(a.slug) ?? 0) ||
          a.name.localeCompare(b.name, "sl")
      );

    function handleOpenAddSubject() {
      if (!user) {
        requireAuth();
        return;
      }
      setSubjectModalOpen(true);
    }

    return (
      <section className="mt-8 rounded-2xl border border-stone-200/90 bg-white p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-700">
              <Layers className="h-3.5 w-3.5" />
              {institution!.type === "university"
                ? "Akreditirani študijski programi"
                : "Izobraževalni programi"}
            </div>
            <h2 className="mt-1 text-lg font-bold text-slate-900">
              Programi in predmeti ({programs.length})
            </h2>
            <p className="mt-0.5 text-xs text-stone-500">
              Klikni program za prikaz pripadajočih predmetov ali ročno dodaj
              manjkajoč predmet.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
            {programs.length > 6 && (
              <div className="relative w-full sm:w-56">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
                <input
                  type="search"
                  value={programSearch}
                  onChange={(e) => setProgramSearch(e.target.value)}
                  placeholder="Išči program..."
                  className="h-10 w-full rounded-lg border border-stone-200 bg-[#FAF9F6] pl-8 pr-3 text-xs text-slate-900 outline-none focus:border-blue-600 focus:bg-white sm:h-9"
                />
              </div>
            )}
            <button
              type="button"
              onClick={handleOpenAddSubject}
              className="inline-flex h-10 w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 text-xs font-semibold text-blue-800 transition-colors hover:border-blue-300 hover:bg-blue-100 sm:h-9 sm:w-auto"
            >
              <Plus className="h-3.5 w-3.5" />
              {activeProgram ? "Dodaj predmet v program" : "Dodaj predmet"}
            </button>
          </div>
        </div>

        {/* Degree Type Filter Chips */}
        {degreeTypes.length > 1 && (
          <div className="-mx-5 mt-4 flex flex-nowrap gap-1.5 overflow-x-auto px-5 pb-1 no-scrollbar sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
            <button
              type="button"
              onClick={() => setDegreeFilter("all")}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors sm:py-1 ${
                degreeFilter === "all"
                  ? "bg-slate-900 text-white"
                  : "border border-stone-200 bg-[#FAF9F6] text-stone-600 hover:text-slate-900"
              }`}
            >
              Vsi ({programs.length})
            </button>
            {degreeTypes.map((dt) => {
              const count = programs.filter((p) => p.degreeType === dt).length;
              return (
                <button
                  key={dt}
                  type="button"
                  onClick={() => setDegreeFilter(dt)}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors sm:py-1 ${
                    degreeFilter === dt
                      ? "bg-slate-900 text-white"
                      : "border border-stone-200 bg-[#FAF9F6] text-stone-600 hover:text-slate-900"
                  }`}
                >
                  {dt} ({count})
                </button>
              );
            })}
          </div>
        )}

        {/* Programs List */}
        {isLoadingPrograms ? (
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-18 animate-pulse rounded-xl border border-stone-100 bg-stone-50"
              />
            ))}
          </div>
        ) : filteredPrograms.length === 0 ? (
          <p className="mt-4 text-xs text-stone-500">
            Za ta filter ni najdenih programov.
          </p>
        ) : (
          <div className="mt-4 grid max-h-72 grid-cols-1 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPrograms.map((prog) => {
              const isSelected = activeProgram?.slug === prog.slug;
              return (
                <button
                  key={prog.id}
                  type="button"
                  onClick={() =>
                    setSelectedProgramSlug(isSelected ? null : prog.slug)
                  }
                  className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition-all ${
                    isSelected
                      ? "border-blue-600 bg-blue-50/70 shadow-2xs"
                      : "border-stone-200/90 bg-[#FAF9F6]/60 hover:border-blue-300 hover:bg-white"
                  }`}
                >
                  <div className="text-sm font-bold leading-snug text-slate-900">
                    {prog.name}
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] font-medium text-stone-500">
                    {prog.degreeType && (
                      <span
                        className={`rounded-md px-2 py-0.5 ${
                          isSelected
                            ? "bg-blue-100 text-blue-800"
                            : "bg-white text-stone-600"
                        }`}
                      >
                        {prog.degreeType}
                      </span>
                    )}
                    {prog.durationYears && (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {prog.durationYears}{" "}
                        {prog.durationYears === 1
                          ? "leto"
                          : prog.durationYears === 2
                            ? "leti"
                            : prog.durationYears <= 4
                              ? "leta"
                              : "let"}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Subjects for Selected Program (or all programs) */}
        {resolvedSubjects.length > 0 && (
          <div className="mt-5 border-t border-stone-100 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-blue-700" />
                <h3 className="text-sm font-bold text-slate-900">
                  {activeProgram
                    ? `Predmeti programa ${activeProgram.name} (${resolvedSubjects.length})`
                    : `Predmeti na ustanovi (${resolvedSubjects.length})`}
                </h3>
              </div>
              {activeProgram && (
                <button
                  type="button"
                  onClick={() => setSelectedProgramSlug(null)}
                  className="text-xs font-semibold text-blue-700 hover:underline"
                >
                  Prikaži predmete vseh programov
                </button>
              )}
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {resolvedSubjects.map((sub) => {
                const count = noteCountBySubject.get(sub.slug) ?? 0;
                return (
                  <Link
                    key={sub.slug}
                    href={
                      count > 0
                        ? `/gradiva?institution=${institution!.slug}&subject=${sub.slug}`
                        : `/nalozi?institution=${institution!.slug}&level=${institution!.type}&subject=${sub.slug}`
                    }
                    title={
                      count > 0
                        ? `Poglej ${count} gradiv za ${sub.name}`
                        : `Naloži prvi zapisek za ${sub.name}`
                    }
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                      count > 0
                        ? "border-blue-200 bg-blue-50/70 text-blue-800 hover:border-blue-400 hover:bg-blue-100"
                        : "border-stone-200 bg-white text-slate-700 hover:border-blue-300 hover:text-blue-700"
                    }`}
                  >
                    <span>{sub.name}</span>
                    {count > 0 && (
                      <span className="rounded-full bg-blue-700 px-1.5 py-0.2 font-mono text-[10px] font-bold text-white">
                        {count}
                      </span>
                    )}
                  </Link>
                );
              })}
              <button
                type="button"
                onClick={handleOpenAddSubject}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-dashed border-stone-300 bg-[#FAF9F6] px-3 py-1 text-xs font-semibold text-stone-600 transition-colors hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700"
              >
                <Plus className="h-3 w-3" />
                Manjka predmet? Dodaj ga
              </button>
            </div>
          </div>
        )}

        <CreateSubjectModal
          key={`${institution!.slug}-${activeProgram?.slug ?? "all"}-${subjectModalOpen ? "open" : "closed"}`}
          open={subjectModalOpen}
          onClose={() => setSubjectModalOpen(false)}
          level={institution!.type}
          institutionSlug={institution!.slug}
          institutionName={institution!.name}
          programs={programs}
          defaultProgramSlug={activeProgram?.slug ?? null}
        />
      </section>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-10">
      <Link
        href="/ustanove"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-blue-700"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Vse šole in fakultete
      </Link>

      <div className="mt-4 flex flex-col justify-between gap-5 rounded-2xl border border-stone-200/90 bg-white p-5 sm:flex-row sm:items-center sm:gap-6 sm:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
            {institution.type === "university" ? (
              <GraduationCap className="h-6 w-6" />
            ) : (
              <School className="h-6 w-6" />
            )}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-stone-500">
              <span>
                {institution.type === "university"
                  ? "Fakulteta"
                  : "Srednja šola"}
              </span>
              {institution.parentName && (
                <>
                  <span>·</span>
                  <span>{institution.parentName}</span>
                </>
              )}
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {institution.city}
                {institution.region ? ` (${institution.region})` : ""}
              </span>
            </div>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              {institution.name}
            </h1>
            {institution.address && (
              <p className="mt-1 text-xs text-stone-500">
                {institution.address}
              </p>
            )}
          </div>
        </div>

        <Link
          href={`/nalozi?institution=${institution.slug}&level=${institution.type}`}
          className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-blue-800 sm:min-h-0 sm:w-auto"
        >
          <Upload className="h-4 w-4" />
          Naloži zapisek za {institution.shortName}
        </Link>
      </div>

      {/* Programs & Subjects Section */}
      {isConvexLive ? (
        <InstitutionProgramsLoader slug={institution.slug}>
          {(programs, isLoadingPrograms) =>
            renderProgramsSection(programs, isLoadingPrograms)
          }
        </InstitutionProgramsLoader>
      ) : null}

      {uniqueNoteSubjects.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-stone-500">
            Predmeti z objavljenimi gradivi:
          </span>
          {uniqueNoteSubjects.map((s) => (
            <Link
              key={s.slug}
              href={`/gradiva?institution=${institution.slug}&subject=${s.slug}`}
              className="rounded-full border border-stone-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:border-blue-300 hover:text-blue-700"
            >
              {s.name} ({s.count})
            </Link>
          ))}
        </div>
      )}

      <section className="mt-8">
        <h2 className="text-lg font-bold text-slate-900">
          Objavljena gradiva ({institutionNotes.length})
        </h2>

        {institutionNotes.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center">
            <p className="text-base font-bold text-slate-900">
              Za {institution.shortName} še ni naloženih zapiskov
            </p>
            <p className="mt-1 text-sm text-stone-600">
              Bodi prvi in pomagaj sošolcem ali študentom na tej ustanovi.
            </p>
            <Link
              href={`/nalozi?institution=${institution.slug}&level=${institution.type}`}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
            >
              <Upload className="h-4 w-4" />
              Naloži prvi zapisek
            </Link>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {institutionNotes.map((note) => (
              <NoteCard key={note.id} note={note} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
