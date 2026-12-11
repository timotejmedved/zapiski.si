import { Suspense } from "react";
import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { NoteDetailView } from "@/components/notes/note-detail-view";
import { JsonLd } from "@/components/seo/json-ld";
import { CATEGORY_LABELS, LEVEL_LABELS } from "@/lib/constants";
import {
  buildBreadcrumbJsonLd,
  buildNoteJsonLd,
  buildPageMetadata,
} from "@/lib/seo";
import { getNoteForSeo } from "@/lib/seo-data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const note = await getNoteForSeo(slug);

  if (!note) {
    return buildPageMetadata({
      title: "Gradivo ni najdeno",
      description:
        "Iskano gradivo ne obstaja ali je bilo odstranjeno. Prebrskaj knjižnico brezplačnih zapiskov na Zapiski.si.",
      path: `/gradiva/${slug}`,
      noIndex: true,
      hasOwnOgImage: true,
    });
  }

  const categoryLabel = CATEGORY_LABELS[note.category];
  const levelLabel = LEVEL_LABELS[note.level];

  return buildPageMetadata({
    title: `${note.title} — ${note.subjectName} (${note.institutionShortName})`,
    description: `${note.description} ${categoryLabel} · ${note.institutionName} · ${note.subjectName} (${note.yearLevel}, ${note.academicYear}).`,
    path: `/gradiva/${note.slug}`,
    type: "article",
    publishedTime: new Date(note.createdAt).toISOString(),
    authors: [note.authorName],
    section: note.subjectName,
    tags: [
      categoryLabel,
      levelLabel,
      note.subjectName,
      note.institutionName,
      note.institutionShortName,
      note.yearLevel,
    ],
    keywords: [
      note.title,
      note.subjectName,
      note.institutionName,
      note.institutionShortName,
      categoryLabel,
      levelLabel,
      note.yearLevel,
      "zapiski",
    ],
    hasOwnOgImage: true,
  });
}

async function NoteDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await auth.protect();
  const { slug } = await params;
  const note = await getNoteForSeo(slug);

  return (
    <>
      {note ? (
        <JsonLd
          data={[
            buildNoteJsonLd(note),
            buildBreadcrumbJsonLd([
              { name: "Domov", path: "/" },
              { name: "Gradiva", path: "/gradiva" },
              {
                name: note.institutionShortName || note.institutionName,
                path: `/ustanove/${note.institutionSlug}`,
              },
              { name: note.title, path: `/gradiva/${note.slug}` },
            ]),
          ]}
        />
      ) : null}
      <NoteDetailView slug={slug} />
    </>
  );
}

export default function NoteDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="h-96 animate-pulse rounded-2xl bg-white" />
        </div>
      }
    >
      <NoteDetailContent params={params} />
    </Suspense>
  );
}
