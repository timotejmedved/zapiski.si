"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Lightbulb,
  RotateCcw,
  Sparkles,
  XCircle,
  Zap,
} from "lucide-react";
import {
  getNextAvailableLesson,
  loadLearningProgress,
  markLessonStepCompleted,
  resetLessonProgress,
  type LearningLessonMeta,
} from "@/lib/learning";

export interface StepCheckResult {
  correct: boolean;
  feedbackTitle?: string;
  feedbackBody: string;
}

export interface InteractiveLessonStep {
  id: string;
  badge: string;
  title: string;
  prompt: string;
  hint: string;
  /** Optional custom label for the check button */
  checkLabel?: string;
  /** Render the interactive widget + controls. Receives solved state. */
  render: (ctx: {
    solved: boolean;
    attemptCount: number;
  }) => React.ReactNode;
  /** Whether the user has provided an answer / interaction ready to check */
  canCheck: () => boolean;
  /** Validate the current step state */
  check: () => StepCheckResult;
  /** Reset the step's local interaction state when lesson is restarted */
  reset?: () => void;
}

const emptySubscribe = () => () => {};

export function LessonPlayer({
  lesson,
  steps,
  onRestartAll,
}: {
  lesson: LearningLessonMeta;
  steps: InteractiveLessonStep[];
  onRestartAll: () => void;
}) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const savedProgress = isClient ? loadLearningProgress()[lesson.slug] : undefined;

  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [solvedMap, setSolvedMap] = useState<Record<number, StepCheckResult>>({});
  const [errorMap, setErrorMap] = useState<Record<number, StepCheckResult | null>>({});
  const [attemptsMap, setAttemptsMap] = useState<Record<number, number>>({});
  const [hintOpenMap, setHintOpenMap] = useState<Record<number, boolean>>({});
  const [showSummary, setShowSummary] = useState(false);

  const step = steps[currentStepIdx];
  const solvedResult = solvedMap[currentStepIdx];
  const isSolved = Boolean(solvedResult);
  const errorResult = errorMap[currentStepIdx];
  const attempts = attemptsMap[currentStepIdx] ?? 0;
  const hintOpen = Boolean(hintOpenMap[currentStepIdx]);

  const completedCount = Object.keys(solvedMap).length;
  const firstTryCount = Object.entries(solvedMap).filter(
    ([idx]) => (attemptsMap[Number(idx)] ?? 1) === 1
  ).length;
  const earnedXp = showSummary
    ? lesson.xpReward
    : Math.max(
        savedProgress?.xpEarned ?? 0,
        Math.round((completedCount / steps.length) * lesson.xpReward)
      );

  const nextLesson = getNextAvailableLesson(lesson.slug);

  function handleCheck() {
    if (!step || isSolved) return;
    const nextAttempts = attempts + 1;
    setAttemptsMap((prev) => ({ ...prev, [currentStepIdx]: nextAttempts }));

    const result = step.check();
    if (result.correct) {
      setSolvedMap((prev) => ({ ...prev, [currentStepIdx]: result }));
      setErrorMap((prev) => ({ ...prev, [currentStepIdx]: null }));
      markLessonStepCompleted(
        lesson.slug,
        currentStepIdx,
        steps.length,
        lesson.xpReward
      );
    } else {
      setErrorMap((prev) => ({ ...prev, [currentStepIdx]: result }));
    }
  }

  function handleContinue() {
    if (currentStepIdx < steps.length - 1) {
      setCurrentStepIdx((i) => i + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setShowSummary(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function handleRestart() {
    resetLessonProgress(lesson.slug);
    onRestartAll();
    setSolvedMap({});
    setErrorMap({});
    setAttemptsMap({});
    setHintOpenMap({});
    setCurrentStepIdx(0);
    setShowSummary(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const accentBadge =
    lesson.accent === "violet"
      ? "border-violet-200 bg-violet-50 text-violet-800"
      : lesson.accent === "emerald"
        ? "border-emerald-200 bg-emerald-50 text-emerald-800"
        : lesson.accent === "amber"
          ? "border-amber-200 bg-amber-50 text-amber-800"
          : lesson.accent === "rose"
            ? "border-rose-200 bg-rose-50 text-rose-800"
            : "border-blue-200 bg-blue-50 text-blue-800";

  const accentBar =
    lesson.accent === "violet"
      ? "bg-violet-600"
      : lesson.accent === "emerald"
        ? "bg-emerald-600"
        : lesson.accent === "amber"
          ? "bg-amber-600"
          : lesson.accent === "rose"
            ? "bg-rose-600"
            : "bg-blue-700";

  if (showSummary) {
    return (
      <div className="bg-paper-grid min-h-[calc(100vh-4rem)] py-10 sm:py-14">
        <div className="mx-auto max-w-2xl px-4 sm:px-6">
          <div className="overflow-hidden rounded-3xl border border-stone-200/90 bg-white shadow-sm">
            <div className="border-b border-stone-100 bg-gradient-to-br from-emerald-50/90 via-white to-blue-50/70 px-6 py-10 text-center sm:px-10">
              <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-sm">
                <Award className="h-8 w-8" />
              </div>
              <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
                <Sparkles className="h-3.5 w-3.5" />
                Lekcija zaključena!
              </div>
              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
                Odlično opravljeno: {lesson.title}
              </h1>
              <p className="mt-2 text-sm text-stone-600">
                Uspešno si rešil/a vseh {steps.length} interaktivnih korakov in
                utrdil/a razumevanje z vizualnimi dokazi.
              </p>

              <div className="mt-6 grid grid-cols-3 gap-2 sm:mt-7 sm:gap-3">
                <div className="rounded-2xl border border-stone-200/80 bg-white p-3 sm:p-4">
                  <div className="flex items-center justify-center gap-0.5 font-mono text-base font-extrabold text-amber-600 sm:gap-1 sm:text-xl">
                    <Zap className="h-3.5 w-3.5 fill-amber-500 text-amber-500 sm:h-4 sm:w-4" />+
                    {lesson.xpReward}
                  </div>
                  <div className="mt-1 text-[11px] font-medium text-stone-500 sm:text-xs">
                    Osvojeni XP
                  </div>
                </div>
                <div className="rounded-2xl border border-stone-200/80 bg-white p-3 sm:p-4">
                  <div className="font-mono text-base font-extrabold text-emerald-700 sm:text-xl">
                    {steps.length}/{steps.length}
                  </div>
                  <div className="mt-1 text-[11px] font-medium text-stone-500 sm:text-xs">
                    Korakov
                  </div>
                </div>
                <div className="rounded-2xl border border-stone-200/80 bg-white p-3 sm:p-4">
                  <div className="font-mono text-base font-extrabold text-blue-700 sm:text-xl">
                    {firstTryCount}/{steps.length}
                  </div>
                  <div className="mt-1 text-[11px] font-medium text-stone-500 sm:text-xs">
                    V 1. poskusu
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-8">
              <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                Ključni poudarki, ki si jih osvojil/a
              </h2>
              <ul className="mt-4 space-y-3">
                {lesson.takeaways.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-3 rounded-xl border border-stone-100 bg-stone-50/70 p-3.5 text-sm leading-relaxed text-slate-700"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              {nextLesson && nextLesson.slug !== lesson.slug && (
                <Link
                  href={`/ucenje/${nextLesson.slug}`}
                  className="group mt-7 flex items-center justify-between gap-4 rounded-2xl border border-blue-200 bg-blue-50/70 p-4 transition-all hover:border-blue-300 hover:bg-blue-50"
                >
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-blue-700">
                      Naslednja interaktivna lekcija
                    </div>
                    <div className="mt-0.5 text-base font-extrabold text-slate-900 group-hover:text-blue-800">
                      {nextLesson.title}
                    </div>
                    <div className="text-xs text-stone-600">
                      {nextLesson.subtitle}
                    </div>
                  </div>
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-700 text-white transition-transform group-hover:translate-x-0.5">
                    <ArrowRight className="h-5 w-5" />
                  </span>
                </Link>
              )}

              <div className="mt-6 flex flex-col-reverse gap-2.5 border-t border-stone-100 pt-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-stone-50 sm:min-h-0"
                >
                  <RotateCcw className="h-4 w-4" />
                  Ponovi lekcijo
                </button>
                <Link
                  href="/ucenje"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 sm:min-h-0"
                >
                  Nazaj na vse lekcije
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-paper-grid min-h-[calc(100vh-4rem)] pb-14 pt-6 sm:pt-8">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        {/* Top Lesson Progress Header */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/ucenje"
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-600 transition-colors hover:border-stone-300 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Vse lekcije
          </Link>

          <div className="flex items-center gap-2.5">
            <span
              className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${accentBadge}`}
            >
              {lesson.categoryLabel}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 font-mono text-xs font-bold text-amber-800">
              <Zap className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
              {earnedXp} XP
            </span>
          </div>
        </div>

        {/* Segmented Progress Bar */}
        <div className="mb-6 rounded-2xl border border-stone-200/90 bg-white px-4 py-3.5 shadow-2xs">
          <div className="mb-2.5 flex items-center justify-between gap-2 text-xs">
            <span className="font-bold text-slate-900">{lesson.title}</span>
            <span className="font-mono font-semibold text-stone-500">
              Korak {currentStepIdx + 1} / {steps.length}
            </span>
          </div>
          <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
            {steps.map((s, idx) => {
              const stepDone = Boolean(solvedMap[idx]);
              const isCurrent = idx === currentStepIdx;
              const canJump =
                stepDone ||
                idx <= currentStepIdx ||
                Boolean(solvedMap[idx - 1]);
              return (
                <button
                  key={s.id}
                  type="button"
                  disabled={!canJump}
                  onClick={() => canJump && setCurrentStepIdx(idx)}
                  title={`${idx + 1}. ${s.title}`}
                  className={`group relative h-2.5 rounded-full transition-all ${
                    stepDone
                      ? "cursor-pointer bg-emerald-500 hover:bg-emerald-600"
                      : isCurrent
                        ? `${accentBar} cursor-pointer`
                        : canJump
                          ? "cursor-pointer bg-stone-300 hover:bg-stone-400"
                          : "cursor-not-allowed bg-stone-200"
                  }`}
                >
                  <span className="sr-only">
                    Korak {idx + 1}: {s.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Interactive Step Card */}
        <article className="overflow-hidden rounded-3xl border border-stone-200/90 bg-white shadow-xs">
          <div className="border-b border-stone-100 px-4 pb-4 pt-5 sm:px-8 sm:pb-5 sm:pt-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wide text-stone-600">
                {step.badge}
              </span>
              {isSolved && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                  <Check className="h-3.5 w-3.5" />
                  Rešeno
                </span>
              )}
            </div>
            <h1 className="mt-3 text-xl font-extrabold tracking-tight text-slate-900 sm:text-[26px]">
              {step.title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 sm:text-[15px]">
              {step.prompt}
            </p>
          </div>

          {/* Interactive Playground + Answer Controls */}
          <div className="px-4 py-5 sm:px-8 sm:py-6">
            {step.render({ solved: isSolved, attemptCount: attempts })}

            {/* Hint Toggle */}
            {!isSolved && (
              <div className="mt-5">
                {!hintOpen ? (
                  <button
                    type="button"
                    onClick={() =>
                      setHintOpenMap((prev) => ({
                        ...prev,
                        [currentStepIdx]: true,
                      }))
                    }
                    className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-stone-500 transition-colors hover:text-amber-700"
                  >
                    <Lightbulb className="h-3.5 w-3.5" />
                    Potrebuješ namig?
                  </button>
                ) : (
                  <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200/80 bg-amber-50/70 p-3.5 text-xs leading-relaxed text-amber-950">
                    <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <div>
                      <span className="font-bold">Namig: </span>
                      {step.hint}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Incorrect Feedback Banner */}
            {errorResult && !isSolved && (
              <div className="mt-5 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50/80 p-4 text-sm text-rose-950">
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                <div>
                  <div className="font-bold">
                    {errorResult.feedbackTitle ?? "Še čisto malo — poskusi znova!"}
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-rose-900/90 sm:text-sm">
                    {errorResult.feedbackBody}
                  </p>
                </div>
              </div>
            )}

            {/* Correct Feedback Banner */}
            {solvedResult && (
              <div className="mt-5 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 text-sm text-emerald-950">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <div>
                  <div className="font-bold">
                    {solvedResult.feedbackTitle ?? "Odlično! Točno tako."}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-emerald-900/90 sm:text-sm">
                    {solvedResult.feedbackBody}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Sticky-Feel Footer Actions */}
          <div className="flex items-center justify-between gap-2.5 border-t border-stone-100 bg-stone-50/70 px-4 py-3.5 sm:gap-3 sm:px-8 sm:py-4">
            <button
              type="button"
              disabled={currentStepIdx === 0}
              onClick={() => setCurrentStepIdx((i) => Math.max(0, i - 1))}
              className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-stone-600 transition-colors hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40 sm:min-h-0 sm:px-4"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Prejšnji</span>
            </button>

            {!isSolved ? (
              <button
                type="button"
                disabled={!step.canCheck()}
                onClick={handleCheck}
                className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-bold text-white shadow-xs transition-all hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-500 sm:min-h-0 sm:flex-initial sm:px-6"
              >
                {step.checkLabel ?? "Preveri odgovor"}
                <Check className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleContinue}
                className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-xs transition-all hover:bg-emerald-700 sm:min-h-0 sm:flex-initial sm:px-6"
              >
                {currentStepIdx < steps.length - 1
                  ? "Naslednji korak"
                  : "Zaključi lekcijo"}
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}
