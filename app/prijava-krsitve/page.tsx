"use client";

import { useState } from "react";
import { CheckCircle2, ShieldAlert } from "lucide-react";
import { useZapiski } from "@/components/providers/zapiski-provider";
import { REPORT_REASON_LABELS } from "@/lib/constants";
import type { ReportReason } from "@/lib/types";

export default function PrijavaKrsitvePage() {
  const { submitReport } = useZapiski();
  const [noteSlug, setNoteSlug] = useState("");
  const [reason, setReason] = useState<ReportReason>("copyright");
  const [email, setEmail] = useState("");
  const [details, setDetails] = useState("");
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!details.trim()) return;
    await submitReport({
      noteSlug: noteSlug.trim() || undefined,
      reporterEmail: email.trim() || undefined,
      reason,
      details: details.trim(),
    });
    setSubmitted(true);
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-stone-200/90 bg-white p-6 sm:p-8">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
          <ShieldAlert className="h-5 w-5" />
        </div>
        <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
          Prijava kršitve avtorskih pravic ali neprimerne vsebine
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">
          Spoštujemo avtorske pravice profesorjev, učiteljev, založb in študentov.
          Če opaziš gradivo, ki ne bi smelo biti javno objavljeno, nam sporoči
          povezavo in ga bomo po pregledu nemudoma odstranili.
        </p>

        {submitted ? (
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <div>
              <p className="font-semibold">Prijava je bila uspešno poslana.</p>
              <p className="mt-1 text-emerald-700">
                Zahtevek bomo pregledali v najkrajšem možnem času in te po
                potrebi obvestili po e-pošti.
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Povezava ali naslov spornega gradiva *
              </label>
              <input
                type="text"
                required
                value={noteSlug}
                onChange={(e) => setNoteSlug(e.target.value)}
                placeholder="https://zapiski.si/gradiva/..."
                className="mt-1 h-10 w-full rounded-lg border border-stone-200 px-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Vrsta prijave
              </label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value as ReportReason)}
                className="mt-1 h-10 w-full rounded-lg border border-stone-200 bg-white px-3 text-sm"
              >
                {(Object.keys(REPORT_REASON_LABELS) as ReportReason[]).map(
                  (r) => (
                    <option key={r} value={r}>
                      {REPORT_REASON_LABELS[r]}
                    </option>
                  )
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Kontaktni e-naslov *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ime@ustanova.si"
                className="mt-1 h-10 w-full rounded-lg border border-stone-200 px-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Podrobnosti zahtevka *
              </label>
              <textarea
                required
                rows={4}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Opiši kršitev in navedi, ali si avtor ali pooblaščeni predstavnik..."
                className="mt-1 w-full rounded-lg border border-stone-200 p-3 text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-rose-600 py-2.5 text-sm font-semibold text-white hover:bg-rose-700"
            >
              Pošlji zahtevek za pregled
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
