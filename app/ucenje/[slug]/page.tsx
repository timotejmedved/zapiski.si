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
    return { title: "Lekcija ni najdena" };
  }
  return {
    title: `${lesson.title} — Interaktivno učenje`,
    description: lesson.description,
  };
}

async function LessonContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  switch (slug) {
    case "pitagorov-izrek":
      return <PythagoreanLesson />;
    case "vennovi-diagrami":
      return <VennLesson />;
    case "kvadratna-funkcija":
      return <QuadraticLesson />;
    case "verjetnost-in-drevesa":
      return <ProbabilityLesson />;
    case "trigonometricni-krog":
      return <TrigLesson />;
    case "binarna-stevila":
      return <BinaryLesson />;
    default:
      notFound();
  }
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
