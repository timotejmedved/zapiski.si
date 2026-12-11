"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Compass,
  Layers,
  Lock,
  Play,
  Sparkles,
  Zap,
} from "lucide-react";
import {
  AVAILABLE_LESSONS,
  LEARNING_LESSONS,
  loadLearningProgress,
  type LearningCategory,
  type LearningLessonMeta,
  type LearningProgressMap,
} from "@/lib/learning";

const emptySubscribe = () => () => {};

function LessonIllustration({ slug }: { slug: string }) {
  if (slug === "pitagorov-izrek") {
    return (
      <svg
        viewBox="0 0 180 124"
        className="h-full w-full"
        aria-hidden="true"
      >
        <rect width="180" height="124" fill="#EFF6FF" />
        <rect
          x="36"
          y="40"
          width="36"
          height="36"
          fill="#FEF3C7"
          stroke="#D97706"
          strokeWidth="1.5"
        />
        <rect
          x="72"
          y="76"
          width="48"
          height="42"
          fill="#DBEAFE"
          stroke="#1D4ED8"
          strokeWidth="1.5"
        />
        <polygon
          points="72,40 120,76 156,28 108,-8"
          fill="#D1FAE5"
          stroke="#059669"
          strokeWidth="1.5"
        />
        <polygon
          points="72,76 120,76 72,40"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M 80 76 L 80 68 L 72 68"
          fill="none"
          stroke="#0F172A"
          strokeWidth="1.2"
        />
        <text
          x="54"
          y="62"
          textAnchor="middle"
          className="fill-amber-900 font-mono text-[11px] font-bold"
        >
          b²
        </text>
        <text
          x="96"
          y="101"
          textAnchor="middle"
          className="fill-blue-900 font-mono text-[11px] font-bold"
        >
          a²
        </text>
        <text
          x="114"
          y="39"
          textAnchor="middle"
          className="fill-emerald-900 font-mono text-[12px] font-bold"
        >
          c²
        </text>
      </svg>
    );
  }

  if (slug === "vennovi-diagrami") {
    return (
      <svg
        viewBox="0 0 180 124"
        className="h-full w-full"
        aria-hidden="true"
      >
        <rect width="180" height="124" fill="#F5F3FF" />
        <rect
          x="16"
          y="14"
          width="148"
          height="96"
          rx="10"
          fill="#FFFFFF"
          stroke="#DDD6FE"
          strokeWidth="1.5"
        />
        <circle
          cx="72"
          cy="62"
          r="34"
          fill="#3B82F6"
          fillOpacity="0.22"
          stroke="#1D4ED8"
          strokeWidth="2"
        />
        <circle
          cx="108"
          cy="62"
          r="34"
          fill="#7C3AED"
          fillOpacity="0.24"
          stroke="#7C3AED"
          strokeWidth="2"
        />
        <text
          x="56"
          y="66"
          textAnchor="middle"
          className="fill-blue-900 font-mono text-[12px] font-bold"
        >
          A
        </text>
        <text
          x="90"
          y="66"
          textAnchor="middle"
          className="fill-violet-950 font-mono text-[11px] font-extrabold"
        >
          ∩
        </text>
        <text
          x="124"
          y="66"
          textAnchor="middle"
          className="fill-violet-900 font-mono text-[12px] font-bold"
        >
          B
        </text>
      </svg>
    );
  }

  if (slug === "kvadratna-funkcija") {
    return (
      <svg
        viewBox="0 0 180 124"
        className="h-full w-full"
        aria-hidden="true"
      >
        <rect width="180" height="124" fill="#ECFDF5" />
        <line x1="20" y1="92" x2="160" y2="92" stroke="#CBD5E1" strokeWidth="1.5" />
        <line x1="90" y1="16" x2="90" y2="112" stroke="#CBD5E1" strokeWidth="1.5" />
        <path
          d="M 38 24 Q 90 132 142 24"
          fill="none"
          stroke="#059669"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <circle cx="90" cy="78" r="4.5" fill="#059669" />
      </svg>
    );
  }

  if (slug === "trigonometricni-krog") {
    return (
      <svg
        viewBox="0 0 180 124"
        className="h-full w-full"
        aria-hidden="true"
      >
        <rect width="180" height="124" fill="#EFF6FF" />
        <line x1="16" y1="62" x2="96" y2="62" stroke="#CBD5E1" strokeWidth="1.2" />
        <line x1="56" y1="22" x2="56" y2="102" stroke="#CBD5E1" strokeWidth="1.2" />
        <circle cx="56" cy="62" r="30" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.6" />
        <line x1="56" y1="62" x2="77" y2="41" stroke="#0F172A" strokeWidth="1.8" />
        <line x1="56" y1="62" x2="77" y2="62" stroke="#1D4ED8" strokeWidth="2.5" />
        <line x1="77" y1="62" x2="77" y2="41" stroke="#D97706" strokeWidth="2.5" />
        <circle cx="77" cy="41" r="3.5" fill="#0F172A" />
        <line x1="104" y1="62" x2="168" y2="62" stroke="#CBD5E1" strokeWidth="1.2" />
        <path
          d="M 104 62 Q 120 26 136 62 T 168 62"
          fill="none"
          stroke="#D97706"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (slug === "binarna-stevila") {
    return (
      <svg
        viewBox="0 0 180 124"
        className="h-full w-full"
        aria-hidden="true"
      >
        <rect width="180" height="124" fill="#FFF1F2" />
        <line x1="20" y1="44" x2="66" y2="44" stroke="#E11D48" strokeWidth="2.6" />
        <line x1="20" y1="80" x2="66" y2="80" stroke="#94A3B8" strokeWidth="2.2" />
        <rect x="66" y="32" width="48" height="60" rx="10" fill="#0F172A" />
        <text
          x="90"
          y="67"
          textAnchor="middle"
          className="fill-white font-mono text-[12px] font-extrabold"
        >
          XOR
        </text>
        <line x1="114" y1="62" x2="142" y2="62" stroke="#059669" strokeWidth="2.8" />
        <circle cx="152" cy="62" r="12" fill="#D1FAE5" stroke="#059669" strokeWidth="2" />
        <text
          x="152"
          y="66"
          textAnchor="middle"
          className="fill-emerald-900 font-mono text-[11px] font-extrabold"
        >
          1
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 180 124"
      className="h-full w-full"
      aria-hidden="true"
    >
      <rect width="180" height="124" fill="#FFFBEB" />
      <line x1="34" y1="62" x2="86" y2="34" stroke="#D97706" strokeWidth="2" />
      <line x1="34" y1="62" x2="86" y2="90" stroke="#D97706" strokeWidth="2" />
      <line x1="86" y1="34" x2="142" y2="22" stroke="#F59E0B" strokeWidth="1.8" />
      <line x1="86" y1="34" x2="142" y2="48" stroke="#F59E0B" strokeWidth="1.8" />
      <line x1="86" y1="90" x2="142" y2="76" stroke="#F59E0B" strokeWidth="1.8" />
      <line x1="86" y1="90" x2="142" y2="102" stroke="#F59E0B" strokeWidth="1.8" />
      <circle cx="34" cy="62" r="5" fill="#B45309" />
      <circle cx="86" cy="34" r="4.5" fill="#D97706" />
      <circle cx="86" cy="90" r="4.5" fill="#D97706" />
      <circle cx="142" cy="22" r="4" fill="#F59E0B" />
      <circle cx="142" cy="48" r="4" fill="#F59E0B" />
      <circle cx="142" cy="76" r="4" fill="#F59E0B" />
      <circle cx="142" cy="102" r="4" fill="#F59E0B" />
    </svg>
  );
}

const CATEGORIES: Array<{ id: LearningCategory | "all"; label: string }> = [
  { id: "all", label: "Vse teme" },
  { id: "geometrija", label: "Geometrija" },
  { id: "logika", label: "Logika in množice" },
  { id: "algebra", label: "Algebra" },
  { id: "verjetnost", label: "Verjetnost" },
  { id: "racunalnistvo", label: "Računalništvo" },
];

export function LearningHubView() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const progressMap: LearningProgressMap = useMemo(
    () => (isClient ? loadLearningProgress() : {}),
    [isClient]
  );

  const [activeCategory, setActiveCategory] = useState<
    LearningCategory | "all"
  >("all");

  const filteredLessons = useMemo(() => {
    if (activeCategory === "all") return LEARNING_LESSONS;
    return LEARNING_LESSONS.filter((l) => l.category === activeCategory);
  }, [activeCategory]);

  const totalPossibleXp = AVAILABLE_LESSONS.reduce(
    (sum, l) => sum + l.xpReward,
    0
  );
  const totalPossibleSteps = AVAILABLE_LESSONS.reduce(
    (sum, l) => sum + l.stepsCount,
    0
  );

  const totalEarnedXp = AVAILABLE_LESSONS.reduce(
    (sum, l) => sum + (progressMap[l.slug]?.xpEarned ?? 0),
    0
  );
  const completedLessonsCount = AVAILABLE_LESSONS.filter(
    (l) => progressMap[l.slug]?.completed
  ).length;
  const completedStepsCount = AVAILABLE_LESSONS.reduce(
    (sum, l) => sum + (progressMap[l.slug]?.completedSteps.length ?? 0),
    0
  );

  const recommendedLesson: LearningLessonMeta =
    AVAILABLE_LESSONS.find((l) => !progressMap[l.slug]?.completed) ??
    AVAILABLE_LESSONS[0];

  const overallPercent =
    totalPossibleSteps > 0
      ? Math.round((completedStepsCount / totalPossibleSteps) * 100)
      : 0;

  return (
    <div>
      {/* Hero Banner */}
      <section className="bg-paper-grid border-b border-stone-200/80">
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-8 sm:px-6 sm:pb-16 sm:pt-14">
          <div className="grid grid-cols-1 items-center gap-6 sm:gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-3.5 py-1.5 text-xs font-bold text-blue-800 shadow-2xs">
                <Sparkles className="h-3.5 w-3.5 text-blue-600" />
                Interaktivno učenje · {AVAILABLE_LESSONS.length} vizualnih lekcij
              </div>
              <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.08]">
                Razumi snov z reševanjem.{" "}
                <span className="text-blue-700">Ne uči se na pamet.</span>
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-stone-600 sm:mt-4 sm:text-base">
                Kratke, vodene lekcije z interaktivnimi vizualizacijami v slogu
                Brilliant.org. Premikaj geometrijske like, barvaj množice,
                simuliraj verjetnost in sam/a odkrij, zakaj formule zares delujejo.
              </p>

              <div className="mt-5 flex flex-col items-stretch gap-2.5 sm:mt-6 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
                <Link
                  href={`/ucenje/${recommendedLesson.slug}`}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white shadow-xs transition-colors hover:bg-blue-800 sm:min-h-0"
                >
                  <Play className="h-4 w-4 shrink-0 fill-current" />
                  <span className="truncate">
                    {progressMap[recommendedLesson.slug]?.completedSteps.length
                      ? `Nadaljuj: ${recommendedLesson.title}`
                      : `Začni: ${recommendedLesson.title}`}
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </Link>
                <span className="text-center text-xs font-medium text-stone-500 sm:text-left">
                  Brez prijave · Napredek se shrani samodejno
                </span>
              </div>
            </div>

            {/* Personal Progress Summary Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-stone-200/90 bg-white p-6 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
                    Tvoj napredek
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 font-mono text-xs font-bold text-amber-800">
                    <Zap className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                    {totalEarnedXp} / {totalPossibleXp} XP
                  </span>
                </div>

                <div className="mt-4">
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="font-semibold text-slate-700">
                      Opravljenih korakov
                    </span>
                    <span className="font-mono font-bold text-slate-900">
                      {completedStepsCount} / {totalPossibleSteps} ({overallPercent} %)
                    </span>
                  </div>
                  <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-stone-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-600 to-emerald-500 transition-all duration-500"
                      style={{ width: `${overallPercent}%` }}
                    />
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-stone-100 bg-stone-50/80 p-3.5">
                    <div className="font-mono text-xl font-extrabold text-slate-900">
                      {completedLessonsCount}/{AVAILABLE_LESSONS.length}
                    </div>
                    <div className="mt-0.5 text-xs text-stone-500">
                      Zaključenih lekcij
                    </div>
                  </div>
                  <div className="rounded-2xl border border-stone-100 bg-stone-50/80 p-3.5">
                    <div className="font-mono text-xl font-extrabold text-blue-700">
                      {totalPossibleSteps}
                    </div>
                    <div className="mt-0.5 text-xs text-stone-500">
                      Interaktivnih izzivov
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Learning Path Section */}
      <section className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 sm:pt-12">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
              Učna pot
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              Izberi temo in jo osvoji skozi kratke vizualne izzive.
            </p>
          </div>

          {/* Category Filter Pills (horizontal scroll on mobile) */}
          <div className="-mx-4 flex flex-nowrap gap-1.5 overflow-x-auto px-4 pb-1 no-scrollbar sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`shrink-0 cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-slate-900 text-white"
                      : "border border-stone-200 bg-white text-stone-600 hover:bg-stone-50 hover:text-slate-900"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Lesson Cards Grid */}
        <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredLessons.map((lesson) => {
            const globalIndex = LEARNING_LESSONS.findIndex(
              (l) => l.slug === lesson.slug
            );
            const record = progressMap[lesson.slug];
            const stepsDone = record?.completedSteps.length ?? 0;
            const isCompleted = Boolean(record?.completed);
            const pct = Math.round((stepsDone / lesson.stepsCount) * 100);

            const accentPill =
              lesson.accent === "violet"
                ? "bg-violet-50 text-violet-800 border-violet-200"
                : lesson.accent === "emerald"
                  ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                  : lesson.accent === "amber"
                    ? "bg-amber-50 text-amber-800 border-amber-200"
                    : lesson.accent === "rose"
                      ? "bg-rose-50 text-rose-800 border-rose-200"
                      : "bg-blue-50 text-blue-800 border-blue-200";

            const cardContent = (
              <div
                className={`group flex h-full flex-col overflow-hidden rounded-3xl border bg-white transition-all ${
                  lesson.available
                    ? "border-stone-200/90 shadow-2xs hover:border-blue-300 hover:shadow-md"
                    : "border-stone-200/70 opacity-75"
                }`}
              >
                {/* Top Preview Strip */}
                <div className="relative h-36 overflow-hidden border-b border-stone-100">
                  <LessonIllustration slug={lesson.slug} />
                  <div className="absolute left-3.5 top-3 flex items-center gap-1.5">
                    <span className="rounded-full bg-white/95 px-2.5 py-0.5 font-mono text-[11px] font-bold text-slate-800 shadow-2xs ring-1 ring-stone-200/80">
                      #{globalIndex + 1}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${accentPill}`}
                    >
                      {lesson.categoryLabel}
                    </span>
                  </div>

                  {isCompleted && (
                    <div className="absolute right-3.5 top-3 inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-xs">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Zaključeno
                    </div>
                  )}

                  {!lesson.available && (
                    <div className="absolute right-3.5 top-3 inline-flex items-center gap-1 rounded-full bg-slate-900/85 px-2.5 py-0.5 text-[11px] font-bold text-white">
                      <Lock className="h-3 w-3" />
                      Kmalu
                    </div>
                  )}
                </div>

                {/* Body */}
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex flex-wrap items-center gap-2.5 text-xs text-stone-500">
                    <span className="inline-flex items-center gap-1">
                      <Layers className="h-3.5 w-3.5" />
                      {lesson.stepsCount} korakov
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      ~{lesson.estimatedMinutes} min
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono font-semibold text-amber-700">
                      <Zap className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                      +{lesson.xpReward} XP
                    </span>
                  </div>

                  <h3 className="mt-2.5 text-lg font-extrabold tracking-tight text-slate-900 group-hover:text-blue-700">
                    {lesson.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-stone-600 sm:text-sm">
                    {lesson.description}
                  </p>

                  {/* Tags */}
                  <div className="mt-3.5 flex flex-wrap gap-1.5">
                    {lesson.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-lg bg-stone-100 px-2 py-0.5 text-[11px] font-semibold text-stone-600"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Progress & CTA */}
                  <div className="mt-auto pt-4">
                    {lesson.available ? (
                      <>
                        <div className="mb-3">
                          <div className="flex items-center justify-between text-[11px] font-semibold text-stone-500">
                            <span>
                              {isCompleted
                                ? "Vsi koraki opravljeni"
                                : stepsDone > 0
                                  ? `${stepsDone}/${lesson.stepsCount} korakov`
                                  : "Pripravljeno za začetek"}
                            </span>
                            <span className="font-mono">{pct} %</span>
                          </div>
                          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-stone-100">
                            <div
                              className={`h-full rounded-full transition-all ${
                                isCompleted ? "bg-emerald-500" : "bg-blue-600"
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>

                        <div className="flex items-center justify-between rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white transition-colors group-hover:bg-blue-700 sm:text-sm">
                          <span>
                            {isCompleted
                              ? "Ponovi lekcijo"
                              : stepsDone > 0
                                ? "Nadaljuj lekcijo"
                                : "Začni lekcijo"}
                          </span>
                          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                        </div>
                      </>
                    ) : (
                      <div className="flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-xs font-semibold text-stone-500">
                        <span className="inline-flex items-center gap-1.5">
                          <Compass className="h-3.5 w-3.5" />
                          V pripravi
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );

            return lesson.available ? (
              <Link
                key={lesson.slug}
                href={`/ucenje/${lesson.slug}`}
                className="block h-full"
              >
                {cardContent}
              </Link>
            ) : (
              <div key={lesson.slug} className="h-full">
                {cardContent}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
