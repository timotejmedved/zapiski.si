"use client";

import { useId, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  Mail,
  Sparkles,
} from "lucide-react";
import { useZapiski } from "@/components/providers/zapiski-provider";
import type { EducationLevel } from "@/lib/types";

interface NewsletterFormProps {
  variant?: "footer" | "banner";
  source?: string;
}

type SubmitFeedback =
  | { kind: "subscribed"; email: string }
  | { kind: "already_subscribed"; email: string }
  | { kind: "resubscribed"; email: string }
  | { kind: "unsubscribed"; email: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const LEVEL_OPTIONS: ReadonlyArray<{
  id: EducationLevel | "all";
  label: string;
}> = [
  { id: "all", label: "Vse novice" },
  { id: "high_school", label: "Srednja šola & Matura" },
  { id: "university", label: "Fakulteta" },
];

export function NewsletterForm({
  variant = "footer",
  source = variant,
}: NewsletterFormProps) {
  const inputId = useId();
  const errorId = useId();
  const { user, subscribeNewsletter, unsubscribeNewsletter } = useZapiski();

  const [emailInput, setEmailInput] = useState<string | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<EducationLevel | "all">(
    "all"
  );
  const [submitting, setSubmitting] = useState(false);
  const [unsubscribing, setUnsubscribing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<SubmitFeedback | null>(null);

  const emailValue = emailInput ?? user?.email ?? "";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const normalized = emailValue.trim().toLowerCase();
    if (!normalized || !EMAIL_PATTERN.test(normalized)) {
      setError("Vnesi veljaven e-poštni naslov.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await subscribeNewsletter({
        email: normalized,
        level: selectedLevel === "all" ? undefined : selectedLevel,
        source,
      });
      setFeedback({ kind: result.status, email: result.email });
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : "Prijava na novice trenutno ni uspela. Poskusi znova."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleUnsubscribe(email: string) {
    setError(null);
    setUnsubscribing(true);
    try {
      await unsubscribeNewsletter(email);
      setFeedback({ kind: "unsubscribed", email });
    } catch {
      setError("Odjava trenutno ni uspela. Poskusi znova.");
    } finally {
      setUnsubscribing(false);
    }
  }

  const successMessage =
    feedback?.kind === "already_subscribed"
      ? `Naslov ${feedback.email} je že prijavljen na e-novice.`
      : feedback?.kind === "resubscribed"
        ? `Dobrodošel/a nazaj! Naslov ${feedback.email} je ponovno prijavljen.`
        : feedback?.kind === "subscribed"
          ? `Hvala za prijavo! Novice bomo pošiljali na ${feedback.email}.`
          : null;

  if (variant === "banner") {
    return (
      <div className="rounded-3xl border border-blue-200/80 bg-gradient-to-br from-blue-50/75 via-white to-stone-50/90 p-5 sm:p-10">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-blue-800">
              <Sparkles className="h-3 w-3" />
              E-novice Zapiski.si
            </div>
            <h2 className="mt-2.5 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
              Najboljši zapiski in izpitni nasveti v tvoj nabiralnik
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              Občasno ti pošljemo izbor najbolje ocenjenih zapiskov, opomnike
              pred maturo in izpitnimi roki ter nove interaktivne lekcije. Brez
              spama.
            </p>
          </div>

          <div className="lg:col-span-6">
            {feedback && feedback.kind !== "unsubscribed" ? (
              <div
                role="status"
                aria-live="polite"
                className="rounded-2xl border border-emerald-200 bg-emerald-50/90 p-4 text-sm text-emerald-900"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{successMessage}</p>
                    <p className="mt-1 text-xs text-emerald-800/90">
                      Odjaviš se lahko kadar koli z enim klikom.
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setFeedback(null);
                          setEmailInput("");
                        }}
                        className="cursor-pointer font-semibold text-emerald-800 underline underline-offset-2 hover:text-emerald-950"
                      >
                        Prijavi drug e-naslov
                      </button>
                      <button
                        type="button"
                        disabled={unsubscribing}
                        onClick={() => void handleUnsubscribe(feedback.email)}
                        className="cursor-pointer text-emerald-700/90 hover:text-emerald-950 hover:underline disabled:opacity-50"
                      >
                        {unsubscribing ? "Odjavljam..." : "Odjavi ta naslov"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-3">
                {feedback?.kind === "unsubscribed" && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-xs text-stone-700"
                  >
                    Naslov <strong>{feedback.email}</strong> je bil uspešno
                    odjavljen z e-novic.
                  </div>
                )}

                <div
                  className="flex flex-wrap items-center gap-1.5"
                  role="group"
                  aria-label="Zanima me vsebina za"
                >
                  {LEVEL_OPTIONS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setSelectedLevel(option.id)}
                      className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                        selectedLevel === option.id
                          ? "border-slate-900 bg-slate-900 text-white"
                          : "border-stone-200 bg-white text-stone-600 hover:border-stone-300 hover:text-slate-900"
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <div className="relative flex-1">
                    <label htmlFor={inputId} className="sr-only">
                      E-poštni naslov za e-novice
                    </label>
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                    <input
                      id={inputId}
                      type="email"
                      name="email"
                      autoComplete="email"
                      inputMode="email"
                      required
                      value={emailValue}
                      onChange={(e) => {
                        setEmailInput(e.target.value);
                        if (error) setError(null);
                      }}
                      aria-invalid={error ? true : undefined}
                      aria-describedby={error ? errorId : undefined}
                      placeholder="tvoj.naslov@primer.si"
                      className="h-11 w-full rounded-xl border border-stone-300 bg-white pl-10 pr-3.5 text-base text-slate-900 shadow-2xs outline-none transition-all placeholder:text-stone-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-100 sm:text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Prijavljam...
                      </>
                    ) : (
                      <>
                        Prijavi se
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>

                {error && (
                  <p
                    id={errorId}
                    role="alert"
                    className="text-xs font-medium text-rose-600"
                  >
                    {error}
                  </p>
                )}

                <p className="text-xs leading-relaxed text-stone-500">
                  S prijavo soglašaš z
                  obdelavo e-naslova skladno s{" "}
                  <Link
                    href="/zasebnost"
                    className="font-medium text-stone-700 underline underline-offset-2 hover:text-blue-700"
                  >
                    politiko zasebnosti
                  </Link>
                  .
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-5 max-w-md">
      <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
        Prijava na e-novice
      </p>
      <p className="mt-1 text-xs leading-relaxed text-stone-500">
        Občasni izbor najboljših zapiskov, izpitnih nasvetov in novih lekcij.
      </p>

      {feedback && feedback.kind !== "unsubscribed" ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-2.5 rounded-xl border border-emerald-200 bg-emerald-50/90 px-3.5 py-2.5 text-xs text-emerald-900"
        >
          <div className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{successMessage}</p>
              <button
                type="button"
                disabled={unsubscribing}
                onClick={() => void handleUnsubscribe(feedback.email)}
                className="mt-1 cursor-pointer text-[11px] text-emerald-700 underline underline-offset-2 hover:text-emerald-950 disabled:opacity-50"
              >
                {unsubscribing ? "Odjavljam..." : "Odjavi ta naslov"}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-2.5 space-y-2">
          {feedback?.kind === "unsubscribed" && (
            <p
              role="status"
              aria-live="polite"
              className="text-xs text-stone-600"
            >
              Naslov <strong>{feedback.email}</strong> je bil odjavljen.
            </p>
          )}
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <label htmlFor={inputId} className="sr-only">
                E-poštni naslov za e-novice
              </label>
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                id={inputId}
                type="email"
                name="email"
                autoComplete="email"
                inputMode="email"
                required
                value={emailValue}
                onChange={(e) => {
                  setEmailInput(e.target.value);
                  if (error) setError(null);
                }}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? errorId : undefined}
                placeholder="tvoj.naslov@primer.si"
                className="h-10 w-full rounded-xl border border-stone-200 bg-[#FAF9F6] pl-9 pr-3 text-base text-slate-900 outline-none transition-all placeholder:text-stone-400 focus:border-blue-600 focus:bg-white focus:ring-3 focus:ring-blue-100 sm:text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Prijavljam...
                </>
              ) : (
                "Prijavi se"
              )}
            </button>
          </div>
          {error && (
            <p
              id={errorId}
              role="alert"
              className="text-xs font-medium text-rose-600"
            >
              {error}
            </p>
          )}
          <p className="text-[11px] leading-relaxed text-stone-400">
            Odjava je možna kadar koli.{" "}
            <Link
              href="/zasebnost"
              className="underline underline-offset-2 hover:text-stone-600"
            >
              Politika zasebnosti
            </Link>
            .
          </p>
        </form>
      )}
    </div>
  );
}
