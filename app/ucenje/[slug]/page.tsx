import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AVAILABLE_LESSONS, getLessonBySlug } from "@/lib/learning";
import { PythagoreanLesson } from "@/components/learning/pythagorean-lesson";
import { VennLesson } from "@/components/learning/venn-lesson";
import { QuadraticLesson } from "@/components/learning/quadratic-lesson";
import { ProbabilityLesson } from "@/components/learning/probability-lesson";
import { TrigLesson } from "@/components/learning/trig-lesson";
import { BinaryLesson } from "@/components/learning/binary-lesson";
import { JsonLd } from "@/components/seo/json-ld";
import {
  buildBreadcrumbJsonLd,
  buildLessonJsonLd,
  buildPageMetadata,
} from "@/lib/seo";

export function generateStaticParams() {
  return AVAILABLE_LESSONS.map((lesson) => ({ slug: lesson.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const lesson = getLessonBySlug(slug);
  if (!lesson || !lesson.available) {
    return buildPageMetadata({
      title: "Lekcija ni najdena",
      description:
        "Iskana interaktivna lekcija ne obstaja. Oglej si vse brezplačne lekcije na Zapiski.si.",
      path: `/ucenje/${slug}`,
      noIndex: true,
      hasOwnOgImage: true,
    });
  }
  return buildPageMetadata({
    title: `${lesson.title} — Interaktivno učenje`,
    description: `${lesson.description} (${lesson.categoryLabel}, ${lesson.difficultyLabel}, ~${lesson.estimatedMinutes} min).`,
    path: `/ucenje/${lesson.slug}`,
    keywords: [
      lesson.title,
      lesson.categoryLabel,
      "interaktivno učenje",
      "matura",
      ...lesson.tags,
    ],
    hasOwnOgImage: true,
  });
}

async function LessonContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const lesson = getLessonBySlug(slug);

  let view: React.ReactNode;
  switch (slug) {
    case "pitagorov-izrek":
      view = <PythagoreanLesson />;
      break;
    case "vennovi-diagrami":
      view = <VennLesson />;
      break;
    case "kvadratna-funkcija":
      view = <QuadraticLesson />;
      break;
    case "verjetnost-in-drevesa":
      view = <ProbabilityLesson />;
      break;
    case "trigonometricni-krog":
      view = <TrigLesson />;
      break;
    case "binarna-stevila":
      view = <BinaryLesson />;
      break;
    default:
      notFound();
  }

  return (
    <>
      {lesson ? (
        <JsonLd
          data={[
            buildLessonJsonLd(lesson),
            buildBreadcrumbJsonLd([
              { name: "Domov", path: "/" },
              { name: "Interaktivno učenje", path: "/ucenje" },
              { name: lesson.title, path: `/ucenje/${lesson.slug}` },
            ]),
          ]}
        />
      ) : null}
      {view}
    </>
  );
}

export default function LessonPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="bg-paper-grid min-h-[calc(100vh-4rem)] py-10">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <div className="h-[520px] animate-pulse rounded-3xl border border-stone-200 bg-white" />
          </div>
        </div>
      }
    >
      <LessonContent params={params} />
    </Suspense>
  );
}
