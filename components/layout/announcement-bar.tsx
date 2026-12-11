"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  ArrowRight,
  BookOpen,
  Bug,
  CheckCircle2,
  Lightbulb,
  Loader2,
  MessageSquare,
  Send,
  Sparkles,
  Upload,
  Users,
  X,
} from "lucide-react";
import {
  useZapiski,
  type FeedbackCategory,
} from "@/components/providers/zapiski-provider";

const DISMISS_STORAGE_KEY = "zapiski_beta_announcement_dismissed_v1";

const dismissListeners = new Set<() => void>();

function subscribeDismissed(callback: () => void) {
  dismissListeners.add(callback);
  const onStorage = (e: StorageEvent) => {
    if (e.key === DISMISS_STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    dismissListeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getDismissedSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(DISMISS_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function persistDismissed() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DISMISS_STORAGE_KEY, "1");
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
  dismissListeners.forEach((cb) => cb());
}

const FEEDBACK_CATEGORIES: Array<{
  id: FeedbackCategory;
  label: string;
  placeholder: string;
  icon: typeof Lightbulb;
}> = [
  {
    id: "idea",
    label: "Predlog / ideja",
    placeholder:
      "Kaj bi izboljšal/a ali katero novo funkcionalnost si želiš na Zapiski.si?",
    icon: Lightbulb,
  },
  {
    id: "collaboration",
    label: "Želim sodelovati",
    placeholder:
      "Povej nam, kako bi rad/a sodeloval/a (npr. zbiranje zapiskov na šoli ali faksu, moderiranje skupnosti, ideje, razvoj)...",
    icon: Users,
  },
  {
    id: "content",
    label: "Manjkajoča šola / predmet",
    placeholder:
      "Katera šola, fakulteta, študijski program ali predmet manjka v katalogu?",
    icon: BookOpen,
  },
  {
    id: "bug",
    label: "Prijava napake",
    placeholder:
      "Opiši, kaj ne deluje po pričakovanjih in na kateri strani si opazil/a težavo...",
    icon: Bug,
  },
];

export function AnnouncementBar() {
  const { user, submitFeedback } = useZapiski();
  const isDismissed = useSyncExternalStore(
    subscribeDismissed,
    getDismissedSnapshot,
    () => false
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [category, setCategory] = useState<FeedbackCategory>("idea");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!modalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [modalOpen]);

  function openModal() {
    setError(null);
    setSubmitted(false);
    if (!email && user?.email) {
      setEmail(user.email);
    }
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const trimmed = message.trim();
    if (trimmed.length < 5) {
      setError("Prosimo, napiši vsaj kratek predlog (najmanj 5 znakov).");
      return;
    }

    setSubmitting(true);
    try {
      await submitFeedback({
        category,
        message: trimmed,
        email: email.trim() || undefined,
        name: user?.displayName,
        pagePath:
          typeof window !== "undefined" ? window.location.pathname : undefined,
      });
      setMessage("");
      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Pri pošiljanju je prišlo do napake. Poskusi znova."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const activeCategory =
    FEEDBACK_CATEGORIES.find((c) => c.id === category) ??
    FEEDBACK_CATEGORIES[0];

  if (isDismissed && !modalOpen) {
    return null;
  }

  return (
    <>
      {!isDismissed && (
        <div
          role="region"
          aria-label="Obvestilo o platformi v razvoju"
          className="pt-safe relative border-b border-white/10 bg-gradient-to-r from-slate-900 via-[#152a54] to-slate-900 text-white"
        >
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2 sm:gap-4 sm:px-6">
            <div className="flex min-w-0 flex-1 flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 text-center sm:flex-nowrap sm:text-left">
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-blue-500/20 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-blue-200 ring-1 ring-inset ring-blue-400/30">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                Nova platforma · V razvoju
              </span>

              <p className="text-xs leading-snug text-stone-200 sm:text-[13px]">
                <span className="hidden sm:inline">
                  Predstavljamo novi{" "}
                  <strong className="font-semibold text-white">
                    Zapiski.si
                  </strong>{" "}
                  — še smo v aktivnem razvoju! Vabljeni k oddaji predlogov in
                  aktivnemu sodelovanju.
                </span>
                <span className="sm:hidden">
                  Zapiski.si je še v razvoju — vabljeni k predlogom in
                  sodelovanju!
                </span>
              </p>

              <button
                type="button"
                onClick={openModal}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-white/12 px-3 py-1 text-xs font-semibold text-white ring-1 ring-inset ring-white/20 transition-colors hover:bg-white/22 active:bg-white/25"
              >
                Oddaj predlog
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>

            <button
              type="button"
              onClick={persistDismissed}
              aria-label="Zapri obvestilo"
              className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-stone-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="beta-feedback-modal-title"
        >
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={closeModal}
          />
          <div className="relative z-10 max-h-[92vh] w-full overflow-y-auto rounded-t-2xl border border-stone-200/90 bg-white p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] shadow-2xl sm:max-w-lg sm:rounded-2xl sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 ring-1 ring-blue-100">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Platforma v razvoju
                  </span>
                  <h2
                    id="beta-feedback-modal-title"
                    className="mt-1.5 text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl"
                  >
                    Pomagaj sooblikovati Zapiski.si
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Zapri okno"
                className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-500 transition-colors hover:bg-stone-50 hover:text-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-stone-600">
              Predstavljamo novo slovensko platformo za zapiske, učenje in
              študentsko skupnost. Ker jo še aktivno razvijamo, je vsak predlog,
              opomba ali želja po sodelovanju izjemno dobrodošla.
            </p>

            {submitted ? (
              <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <div className="text-sm text-emerald-900">
                    <p className="font-semibold">Hvala za tvoj prispevek!</p>
                    <p className="mt-1 text-emerald-800">
                      Predlog smo prejeli. Vsako sporočilo preberemo in
                      upoštevamo pri nadaljnjem razvoju platforme Zapiski.si.
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="cursor-pointer rounded-lg border border-emerald-300 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-50"
                  >
                    Oddaj še en predlog
                  </button>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="cursor-pointer rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800"
                  >
                    Zapri
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700">
                    Tema sporočila
                  </label>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {FEEDBACK_CATEGORIES.map((item) => {
                      const Icon = item.icon;
                      const active = category === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setCategory(item.id)}
                          className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors ${
                            active
                              ? "border-blue-600 bg-blue-50 text-blue-800"
                              : "border-stone-200 bg-[#FAF9F6] text-stone-700 hover:border-stone-300 hover:bg-stone-100/70"
                          }`}
                        >
                          <Icon
                            className={`h-3.5 w-3.5 shrink-0 ${
                              active ? "text-blue-700" : "text-stone-400"
                            }`}
                          />
                          <span className="truncate">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="beta-feedback-message"
                    className="block text-xs font-semibold text-stone-700"
                  >
                    Tvoj predlog ali sporočilo *
                  </label>
                  <textarea
                    id="beta-feedback-message"
                    required
                    rows={4}
                    maxLength={2000}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={activeCategory.placeholder}
                    className="mt-1.5 w-full rounded-xl border border-stone-200 bg-white p-3 text-sm text-slate-900 placeholder:text-stone-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="beta-feedback-email"
                    className="block text-xs font-semibold text-stone-700"
                  >
                    E-poštni naslov{" "}
                    <span className="font-normal text-stone-400">
                      (neobvezno, če želiš odgovor ali sodelovanje)
                    </span>
                  </label>
                  <input
                    id="beta-feedback-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ime@primer.si"
                    className="mt-1.5 h-10 w-full rounded-xl border border-stone-200 bg-white px-3 text-sm text-slate-900 placeholder:text-stone-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                  />
                </div>

                {error && (
                  <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Pošiljanje...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Pošlji predlog
                    </>
                  )}
                </button>
              </form>
            )}

            <div className="mt-5 border-t border-stone-200/80 pt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                Sodeluj aktivno že danes
              </p>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <Link
                  href="/nalozi"
                  onClick={closeModal}
                  className="flex items-center gap-2.5 rounded-xl border border-stone-200 bg-[#FAF9F6] px-3.5 py-2.5 text-left transition-colors hover:border-blue-300 hover:bg-blue-50/50"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                    <Upload className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900">
                      Naloži zapiske
                    </div>
                    <div className="truncate text-[11px] text-stone-500">
                      Pomagaj zgraditi knjižnico
                    </div>
                  </div>
                </Link>
                <Link
                  href="/forum"
                  onClick={closeModal}
                  className="flex items-center gap-2.5 rounded-xl border border-stone-200 bg-[#FAF9F6] px-3.5 py-2.5 text-left transition-colors hover:border-blue-300 hover:bg-blue-50/50"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                    <MessageSquare className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900">
                      Pridruži se forumu
                    </div>
                    <div className="truncate text-[11px] text-stone-500">
                      Deli ideje in pomagaj drugim
                    </div>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
