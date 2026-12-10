"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  GraduationCap,
  MapPin,
  School,
  Upload,
} from "lucide-react";
import { useZapiski } from "@/components/providers/zapiski-provider";
import { NoteCard } from "@/components/notes/note-card";

export function InstitutionDetailView({ slug }: { slug: string }) {
  const { institutions, notes } = useZapiski();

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

  const uniqueSubjects = useMemo(() => {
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

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link
        href="/ustanove"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-blue-700"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Vse šole in fakultete
      </Link>

      <div className="mt-4 flex flex-col justify-between gap-6 rounded-2xl border border-stone-200/90 bg-white p-6 sm:flex-row sm:items-center sm:p-8">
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
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-blue-800"
        >
          <Upload className="h-4 w-4" />
          Naloži zapisek za {institution.shortName}
        </Link>
      </div>

      {uniqueSubjects.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-stone-500">
            Predmeti z gradivi:
          </span>
          {uniqueSubjects.map((s) => (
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
