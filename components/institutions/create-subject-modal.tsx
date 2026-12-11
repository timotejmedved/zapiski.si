"use client";

import { useMemo, useState } from "react";
import { BookPlus, CheckCircle2, Plus, X } from "lucide-react";
import { useZapiski } from "@/components/providers/zapiski-provider";
import type { EducationLevel, Program } from "@/lib/types";

const HIGH_SCHOOL_CATEGORIES = [
  "Splošni predmeti",
  "Tuji jeziki",
  "Naravoslovje",
  "Družboslovje",
  "Računalništvo in informatika",
  "Elektrotehnika in mehatronika",
  "Strojništvo",
  "Ekonomija in poslovanje",
  "Zdravstvo in farmacija",
  "Gradbeništvo in okolje",
  "Biotehnika in lesarstvo",
  "Gostinstvo in turizem",
  "Mediji in oblikovanje",
  "Vzgoja in izobraževanje",
  "Pomorstvo in promet",
  "Dodani predmeti",
];

const UNIVERSITY_CATEGORIES = [
  "Računalništvo in informatika",
  "Matematika in fizika",
  "Elektrotehnika",
  "Strojništvo in energetika",
  "Kemija in materiali",
  "Gradbeništvo in arhitektura",
  "Ekonomija in management",
  "Pravo in uprava",
  "Medicina in zdravstvo",
  "Biotehnika in naravoslovje",
  "Humanistika in družboslovje",
  "Pedagogika in šport",
  "Umetnost in oblikovanje",
  "Promet in pomorstvo",
  "Dodani predmeti",
];

interface CreateSubjectModalProps {
  open: boolean;
  onClose: () => void;
  level: EducationLevel;
  institutionSlug?: string;
  institutionName?: string;
  programs?: Program[];
  defaultProgramSlug?: string | null;
  onCreated?: (subject: {
    slug: string;
    name: string;
    alreadyExisted: boolean;
  }) => void;
}

export function CreateSubjectModal({
  open,
  onClose,
  level,
  institutionSlug,
  institutionName,
  programs = [],
  defaultProgramSlug,
  onCreated,
}: CreateSubjectModalProps) {
  const { subjects, createSubject, user, requireAuth } = useZapiski();
  const [name, setName] = useState("");
  const [programSlug, setProgramSlug] = useState(defaultProgramSlug ?? "");
  const [category, setCategory] = useState("Dodani predmeti");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const categories =
    level === "high_school" ? HIGH_SCHOOL_CATEGORIES : UNIVERSITY_CATEGORIES;

  const matchingExisting = useMemo(() => {
    const q = name.trim().toLowerCase();
    if (q.length < 2) return [];
    return subjects
      .filter(
        (s) =>
          s.level === level &&
          (!s.institutionSlug || s.institutionSlug === institutionSlug) &&
          s.name.toLowerCase().includes(q)
      )
      .slice(0, 4);
  }, [name, subjects, level, institutionSlug]);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!user) {
      requireAuth();
      return;
    }

    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError("Vnesi ime predmeta (vsaj 2 znaka).");
      return;
    }

    setSubmitting(true);
    try {
      const res = await createSubject({
        name: trimmed,
        level,
        institutionSlug:
          institutionSlug && institutionSlug !== "__custom__"
            ? institutionSlug
            : undefined,
        programSlug: programSlug || undefined,
        category,
      });

      onCreated?.(res);
      setSuccessMsg(
        res.alreadyExisted
          ? `Predmet »${res.name}« že obstaja in je bil povezan.`
          : `Predmet »${res.name}« je bil uspešno dodan v bazo.`
      );
      setName("");
      setTimeout(() => {
        setSuccessMsg(null);
        onClose();
      }, 650);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Dodajanje predmeta ni uspelo."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-subject-title"
    >
      <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-stone-200 bg-white p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] shadow-xl sm:rounded-2xl sm:p-6 sm:pb-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <BookPlus className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="create-subject-title"
                className="text-lg font-extrabold text-slate-900"
              >
                Dodaj nov predmet
              </h2>
              <p className="text-xs text-stone-500">
                {institutionName
                  ? `${institutionName} · ${level === "university" ? "Fakulteta" : "Srednja šola"}`
                  : level === "university"
                    ? "Fakultetni predmet"
                    : "Srednješolski predmet"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-slate-700"
            aria-label="Zapri"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Ime predmeta *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError(null);
              }}
              placeholder={
                level === "university"
                  ? "npr. Operacijski sistemi, Statistika 2, Biokemija..."
                  : "npr. Španščina, Programiranje C#, Podjetništvo..."
              }
              maxLength={120}
              autoFocus
              className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
            />
            {matchingExisting.length > 0 && (
              <div className="mt-2 rounded-xl border border-amber-200/80 bg-amber-50/70 px-3 py-2 text-xs text-amber-900">
                <span className="font-semibold">Podobni obstoječi predmeti: </span>
                {matchingExisting.map((s) => s.name).join(", ")}
              </div>
            )}
          </div>

          {programs.length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Poveži s programom (opcijsko)
              </label>
              <select
                value={programSlug}
                onChange={(e) => setProgramSlug(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-stone-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-blue-600"
              >
                <option value="">Splošno na ustanovi (brez omejitve programa)</option>
                {programs.map((p) => (
                  <option key={p.id} value={p.slug}>
                    {p.name}
                    {p.degreeType ? ` — ${p.degreeType}` : ""}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-[11px] text-stone-500">
                Če izbereš program, se bo predmet takoj prikazal v seznamu predmetov tega programa.
              </p>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Področje / kategorija
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-xl border border-stone-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-blue-600"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-stone-200 px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
            >
              Prekliči
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              {submitting ? "Shranjujem..." : "Dodaj predmet"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
