"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "convex/react";
import {
  CheckCircle2,
  FileUp,
  GraduationCap,
  Plus,
  School,
  Trash2,
} from "lucide-react";
import { api } from "@/convex/_generated/api";
import { useZapiski } from "@/components/providers/zapiski-provider";
import { CreateSubjectModal } from "@/components/institutions/create-subject-modal";
import {
  ACADEMIC_YEARS,
  CATEGORY_LABELS,
  YEAR_LEVEL_OPTIONS,
  formatFileSize,
} from "@/lib/constants";
import type { EducationLevel, NoteCategory, Program } from "@/lib/types";

function LiveProgramsSelector({
  institutionSlug,
  programSlug,
  onChange,
  onProgramsLoaded,
}: {
  institutionSlug: string;
  programSlug: string;
  onChange: (slug: string) => void;
  onProgramsLoaded: (programs: Program[]) => void;
}) {
  const raw = useQuery(
    api.programs.listByInstitution,
    institutionSlug && institutionSlug !== "__custom__"
      ? { institutionSlug }
      : "skip"
  );

  const programs: Program[] = useMemo(
    () =>
      (raw ?? []).map((p) => ({
        id: String(p._id),
        slug: p.slug,
        name: p.name,
        level: p.level,
        institutionSlug: p.institutionSlug,
        degreeType: p.degreeType,
        durationYears: p.durationYears,
        subjectSlugs: p.subjectSlugs,
      })),
    [raw]
  );

  useEffect(() => {
    onProgramsLoaded(programs);
  }, [programs, onProgramsLoaded]);

  if (programs.length === 0) return null;

  return (
    <div>
      <label className="block text-xs font-semibold text-stone-700">
        Program / smer (opcijsko — zoži predmete)
      </label>
      <select
        value={programSlug}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 h-10 w-full rounded-lg border border-stone-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-blue-600"
      >
        <option value="">Vsi programi ustanove ({programs.length})</option>
        {programs.map((p) => (
          <option key={p.id} value={p.slug}>
            {p.name}
            {p.degreeType ? ` — ${p.degreeType}` : ""}
          </option>
        ))}
      </select>
    </div>
  );
}

export function UploadView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { institutions, subjects, createNote, isConvexLive, user, requireAuth } =
    useZapiski();

  const initialLevel =
    (searchParams.get("level") as EducationLevel | null) ?? "high_school";
  const initialInst = searchParams.get("institution") ?? "";
  const initialSubject = searchParams.get("subject") ?? "";

  const [level, setLevel] = useState<EducationLevel>(initialLevel);
  const [institutionSlug, setInstitutionSlug] = useState(initialInst);
  const [programSlug, setProgramSlug] = useState("");
  const [loadedPrograms, setLoadedPrograms] = useState<Program[]>([]);
  const [customInstitutionName, setCustomInstitutionName] = useState("");
  const [customInstitutionCity, setCustomInstitutionCity] = useState("");

  const [subjectSlug, setSubjectSlug] = useState(initialSubject);
  const [customSubjectName, setCustomSubjectName] = useState("");
  const [subjectModalOpen, setSubjectModalOpen] = useState(false);
  const [yearLevel, setYearLevel] = useState(
    YEAR_LEVEL_OPTIONS[initialLevel][0]
  );
  const [academicYear, setAcademicYear] = useState(ACADEMIC_YEARS[0]);
  const [category, setCategory] = useState<NoteCategory>("notes");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [previewMarkdown, setPreviewMarkdown] = useState("");
  const [pageCount, setPageCount] = useState(5);
  const [file, setFile] = useState<File | null>(null);
  const [agreed, setAgreed] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filteredInstitutions = useMemo(
    () => institutions.filter((i) => i.type === level),
    [institutions, level]
  );

  const selectedProgramSubjectSet = useMemo(() => {
    if (!programSlug) return null;
    const prog = loadedPrograms.find((p) => p.slug === programSlug);
    if (!prog?.subjectSlugs?.length) return null;
    return new Set(prog.subjectSlugs);
  }, [programSlug, loadedPrograms]);

  const filteredSubjects = useMemo(
    () =>
      subjects.filter((s) => {
        if (s.level !== level) return false;
        if (
          institutionSlug &&
          institutionSlug !== "__custom__" &&
          s.institutionSlug &&
          s.institutionSlug !== institutionSlug
        ) {
          return false;
        }
        return true;
      }),
    [subjects, level, institutionSlug]
  );

  const programSubjects = useMemo(() => {
    if (!selectedProgramSubjectSet) return [];
    return filteredSubjects.filter((s) => selectedProgramSubjectSet.has(s.slug));
  }, [filteredSubjects, selectedProgramSubjectSet]);

  const otherSubjects = useMemo(() => {
    if (!selectedProgramSubjectSet) return filteredSubjects;
    return filteredSubjects.filter((s) => !selectedProgramSubjectSet.has(s.slug));
  }, [filteredSubjects, selectedProgramSubjectSet]);

  function handleLevelChange(next: EducationLevel) {
    setLevel(next);
    setInstitutionSlug("");
    setProgramSlug("");
    setLoadedPrograms([]);
    setSubjectSlug("");
    setYearLevel(YEAR_LEVEL_OPTIONS[next][0]);
  }

  function handleFileChange(nextFile: File | null) {
    if (!nextFile) {
      setFile(null);
      return;
    }
    if (nextFile.size > 25 * 1024 * 1024) {
      setError("Datoteka je prevelika (največ 25 MB).");
      return;
    }
    setError(null);
    setFile(nextFile);
    if (!title) {
      setTitle(nextFile.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!title.trim() || !description.trim()) {
      setError("Prosim vnesi naslov in kratek opis gradiva.");
      return;
    }
    if (!institutionSlug) {
      setError("Izberi šolo ali fakulteto (ali dodaj novo).");
      return;
    }
    if (institutionSlug === "__custom__" && !customInstitutionName.trim()) {
      setError("Vnesi ime svoje šole ali fakultete.");
      return;
    }
    if (!subjectSlug) {
      setError("Izberi predmet (ali dodaj novega).");
      return;
    }
    if (subjectSlug === "__custom__" && !customSubjectName.trim()) {
      setError("Vnesi ime predmeta.");
      return;
    }
    if (!file && previewMarkdown.trim().length < 20) {
      setError("Naloži datoteko (PDF/slika) ali vpiši vsebino zapiskov.");
      return;
    }
    if (!agreed) {
      setError("Potrdi, da imaš pravico deliti to gradivo.");
      return;
    }

    setSubmitting(true);
    try {
      const { slug } = await createNote({
        title,
        description,
        level,
        category,
        institutionSlug,
        programSlug: programSlug || undefined,
        customInstitutionName,
        customInstitutionCity,
        subjectSlug,
        customSubjectName,
        yearLevel,
        academicYear,
        file,
        previewMarkdown,
        pageCount,
      });
      router.push(`/gradiva/${slug}`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Objava zapiska ni uspela."
      );
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-7 sm:px-6 sm:py-10">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Naloži zapiske
        </h1>
        <p className="mt-1.5 text-sm text-stone-600">
          Deli svoje zapiske, povzetek ali rešene naloge z dijaki in študenti po
          Sloveniji.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-5 space-y-6 rounded-2xl border border-stone-200/90 bg-white p-4 shadow-2xs sm:mt-7 sm:p-8"
      >
        {/* Step 1: File Dropzone */}
        <div>
          <label className="block text-sm font-bold text-slate-900">
            1. Datoteka gradiva (PDF, slika ali Markdown)
          </label>
          <p className="mt-0.5 text-xs text-stone-500">
            {isConvexLive
              ? "Datoteka se varno shrani v Convex File Storage (do 25 MB)."
              : "Podprti formati: PDF, PNG, JPG, MD do 25 MB. Lahko pa vpišeš tudi samo povzetek spodaj."}
          </p>

          {file ? (
            <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-3 sm:px-4">
              <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {file.name}
                  </p>
                  <p className="font-mono text-xs text-stone-500">
                    {formatFileSize(file.size)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleFileChange(null)}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Odstrani
              </button>
            </div>
          ) : (
            <label className="mt-3 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-stone-300 bg-[#FAF9F6] px-6 py-8 text-center transition-colors hover:border-blue-400 hover:bg-blue-50/30">
              <FileUp className="h-8 w-8 text-blue-700" />
              <span className="mt-2 text-sm font-semibold text-slate-900">
                Izberi datoteko ali jo povleci sem
              </span>
              <span className="mt-1 text-xs text-stone-500">
                PDF, PNG, JPG ali MD · največ 25 MB
              </span>
              <input
                type="file"
                accept=".pdf,.md,.txt,image/*"
                className="hidden"
                onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
              />
            </label>
          )}
        </div>

        {/* Step 2: Categorization */}
        <div className="space-y-4 border-t border-stone-100 pt-6">
          <h2 className="text-sm font-bold text-slate-900">
            2. Podatki o šoli, predmetu in gradivu
          </h2>

          {/* Level Toggle */}
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => handleLevelChange("high_school")}
              className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2.5 text-center text-xs font-semibold transition-colors sm:gap-2 sm:py-3 sm:text-sm ${
                level === "high_school"
                  ? "border-blue-600 bg-blue-50 text-blue-800"
                  : "border-stone-200 bg-white text-stone-600 hover:bg-stone-50"
              }`}
            >
              <School className="h-4 w-4 shrink-0" />
              <span>Srednja šola</span>
            </button>
            <button
              type="button"
              onClick={() => handleLevelChange("university")}
              className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2.5 text-center text-xs font-semibold transition-colors sm:gap-2 sm:py-3 sm:text-sm ${
                level === "university"
                  ? "border-blue-600 bg-blue-50 text-blue-800"
                  : "border-stone-200 bg-white text-stone-600 hover:bg-stone-50"
              }`}
            >
              <GraduationCap className="h-4 w-4 shrink-0" />
              <span>Fakulteta</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Šola / Fakulteta *
              </label>
              <select
                required
                value={institutionSlug}
                onChange={(e) => {
                  setInstitutionSlug(e.target.value);
                  setProgramSlug("");
                  setLoadedPrograms([]);
                }}
                className="mt-1 h-10 w-full rounded-lg border border-stone-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-blue-600"
              >
                <option value="">Izberi ustanovo...</option>
                {filteredInstitutions.map((inst) => (
                  <option key={inst.id} value={inst.slug}>
                    {inst.name}
                  </option>
                ))}
                <option value="__custom__">+ Dodaj drugo šolo/fakulteto</option>
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <label className="block text-xs font-semibold text-stone-700">
                  Predmet *
                </label>
                <button
                  type="button"
                  onClick={() => {
                    if (!user) {
                      requireAuth();
                      return;
                    }
                    setSubjectModalOpen(true);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-blue-700 hover:text-blue-800 hover:underline"
                >
                  <Plus className="h-3 w-3" />
                  Dodaj nov predmet
                </button>
              </div>
              <select
                required
                value={subjectSlug}
                onChange={(e) => setSubjectSlug(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-stone-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-blue-600"
              >
                <option value="">Izberi predmet...</option>
                {programSubjects.length > 0 ? (
                  <>
                    <optgroup label="Predmeti izbranega programa">
                      {programSubjects.map((sub) => (
                        <option key={sub.id} value={sub.slug}>
                          {sub.name}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Ostali predmeti">
                      {otherSubjects.map((sub) => (
                        <option key={sub.id} value={sub.slug}>
                          {sub.name}
                        </option>
                      ))}
                    </optgroup>
                  </>
                ) : (
                  filteredSubjects.map((sub) => (
                    <option key={sub.id} value={sub.slug}>
                      {sub.name}
                    </option>
                  ))
                )}
                <option value="__custom__">+ Dodaj nov predmet</option>
              </select>
            </div>
          </div>

          {isConvexLive &&
            institutionSlug &&
            institutionSlug !== "__custom__" && (
              <LiveProgramsSelector
                institutionSlug={institutionSlug}
                programSlug={programSlug}
                onChange={setProgramSlug}
                onProgramsLoaded={setLoadedPrograms}
              />
            )}

          {institutionSlug === "__custom__" && (
            <div className="grid grid-cols-1 gap-3 rounded-xl border border-blue-100 bg-blue-50/40 p-3.5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-stone-700">
                  Ime nove šole / fakultete *
                </label>
                <input
                  type="text"
                  value={customInstitutionName}
                  onChange={(e) => setCustomInstitutionName(e.target.value)}
                  placeholder="npr. Gimnazija Šentvid"
                  className="mt-1 h-9 w-full rounded-lg border border-stone-200 bg-white px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700">
                  Kraj
                </label>
                <input
                  type="text"
                  value={customInstitutionCity}
                  onChange={(e) => setCustomInstitutionCity(e.target.value)}
                  placeholder="npr. Ljubljana"
                  className="mt-1 h-9 w-full rounded-lg border border-stone-200 bg-white px-3 text-sm"
                />
              </div>
            </div>
          )}

          {subjectSlug === "__custom__" && (
            <div className="rounded-xl border border-blue-100 bg-blue-50/40 p-3.5">
              <label className="block text-xs font-semibold text-stone-700">
                Ime novega predmeta *
              </label>
              <input
                type="text"
                value={customSubjectName}
                onChange={(e) => setCustomSubjectName(e.target.value)}
                placeholder="npr. Operacijski sistemi"
                className="mt-1 h-9 w-full rounded-lg border border-stone-200 bg-white px-3 text-sm"
              />
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Vrsta gradiva
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as NoteCategory)}
                className="mt-1 h-10 w-full rounded-lg border border-stone-200 bg-white px-3 text-sm"
              >
                {(Object.keys(CATEGORY_LABELS) as NoteCategory[]).map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Letnik
              </label>
              <select
                value={yearLevel}
                onChange={(e) => setYearLevel(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-stone-200 bg-white px-3 text-sm"
              >
                {YEAR_LEVEL_OPTIONS[level].map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Šolsko / študijsko leto
              </label>
              <select
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-stone-200 bg-white px-3 text-sm"
              >
                {ACADEMIC_YEARS.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Naslov gradiva *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="npr. Odvodi in integrali — povzetek za splošno maturo"
              className="mt-1 h-10 w-full rounded-lg border border-stone-200 px-3 text-sm outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Kratek opis *
            </label>
            <textarea
              required
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Katera poglavja pokrivajo zapiski, pri katerem profesorju ali za kateri kolokvij/maturo?"
              className="mt-1 w-full rounded-lg border border-stone-200 p-3 text-sm outline-none focus:border-blue-600"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-stone-700">
                Ključne točke / besedilni predogled (Markdown, opcijsko ob PDF)
              </label>
              <textarea
                rows={5}
                value={previewMarkdown}
                onChange={(e) => setPreviewMarkdown(e.target.value)}
                placeholder={"## Glavna poglavja\n- Ključni pojmi in formule...\n- Pomembni primeri za izpit..."}
                className="mt-1 w-full rounded-lg border border-stone-200 p-3 font-mono text-xs outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Število strani
              </label>
              <input
                type="number"
                min={1}
                max={500}
                value={pageCount}
                onChange={(e) => setPageCount(Number(e.target.value) || 1)}
                className="mt-1 h-10 w-full rounded-lg border border-stone-200 px-3 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Copyright confirmation */}
        <label className="flex items-start gap-3 rounded-xl border border-stone-200 bg-[#FAF9F6] p-3.5 text-xs text-stone-700">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-stone-300 text-blue-700"
          />
          <span>
            Potrjujem, da sem avtor gradiva ali da imam dovoljenje za njegovo
            deljenje v izobraževalne namene ter da ne kršim avtorskih pravic
            tretjih oseb.
          </span>
        </label>

        {error && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-800 disabled:opacity-50"
        >
          {submitting ? "Objavljam gradivo..." : "Objavi zapisek"}
        </button>
      </form>

      <CreateSubjectModal
        key={`upload-${level}-${institutionSlug}-${programSlug}-${subjectModalOpen ? "open" : "closed"}`}
        open={subjectModalOpen}
        onClose={() => setSubjectModalOpen(false)}
        level={level}
        institutionSlug={
          institutionSlug && institutionSlug !== "__custom__"
            ? institutionSlug
            : undefined
        }
        institutionName={
          institutions.find((i) => i.slug === institutionSlug)?.name
        }
        programs={loadedPrograms}
        defaultProgramSlug={programSlug || null}
        onCreated={(created) => {
          setSubjectSlug(created.slug);
          setCustomSubjectName("");
        }}
      />
    </div>
  );
}
