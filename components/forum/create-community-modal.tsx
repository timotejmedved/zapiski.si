"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";
import { useForum } from "@/components/providers/forum-provider";
import { slugify } from "@/lib/constants";
import {
  COMMUNITY_COLOR_OPTIONS,
  COMMUNITY_ICON_OPTIONS,
  CommunityIcon,
} from "./community-icon";

interface CreateCommunityModalProps {
  open: boolean;
  onClose: () => void;
}

export function CreateCommunityModal({
  open,
  onClose,
}: CreateCommunityModalProps) {
  const router = useRouter();
  const { createCommunity } = useForum();

  const [name, setName] = useState("");
  const [slugInput, setSlugInput] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState<string>("message");
  const [accentColor, setAccentColor] = useState<string>("blue");
  const [rulesText, setRulesText] = useState(
    "Ostani spoštljiv in pomagaj skupnosti.\nDrži se teme skupnosti."
  );
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const computedSlug = slugify(slugInput || name).slice(0, 32);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError("Vnesi ime skupnosti (vsaj 2 znaka).");
      return;
    }
    if (description.trim().length < 10) {
      setError("Dodaj kratek opis skupnosti (vsaj 10 znakov).");
      return;
    }

    setSubmitting(true);
    try {
      const rules = rulesText
        .split("\n")
        .map((r) => r.trim())
        .filter(Boolean);
      const res = await createCommunity({
        slug: computedSlug,
        name: name.trim(),
        description: description.trim(),
        icon,
        accentColor,
        rules,
      });
      setName("");
      setSlugInput("");
      setDescription("");
      onClose();
      router.push(`/forum/z/${res.slug}`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Ustvarjanje skupnosti ni uspelo."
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
      aria-labelledby="create-community-title"
    >
      <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-stone-200 bg-white p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] shadow-xl sm:rounded-2xl sm:p-6 sm:pb-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <CommunityIcon icon={icon} accentColor={accentColor} size="md" />
            <div>
              <h2
                id="create-community-title"
                className="text-lg font-extrabold text-slate-900"
              >
                Ustvari novo skupnost
              </h2>
              <p className="font-mono text-xs text-stone-500">
                z/{computedSlug || "ime-skupnosti"}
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
              Ime skupnosti
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="npr. Kemija & Biokemija ali UL MF"
              maxLength={60}
              className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              URL oznaka (opcijsko)
            </label>
            <div className="mt-1.5 flex items-center rounded-xl border border-stone-300 bg-stone-50 px-3 focus-within:border-blue-600 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-100">
              <span className="font-mono text-sm font-semibold text-stone-500">
                z/
              </span>
              <input
                type="text"
                value={slugInput}
                onChange={(e) => setSlugInput(e.target.value)}
                placeholder={computedSlug || "kemija"}
                maxLength={32}
                className="w-full bg-transparent py-2.5 pl-1 font-mono text-sm text-slate-900 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Opis skupnosti
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="O čem tečejo razprave v tej skupnosti?"
              maxLength={400}
              className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Ikona
              </label>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {COMMUNITY_ICON_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setIcon(opt.id)}
                    title={opt.label}
                    className={`cursor-pointer rounded-lg p-1 transition-all ${
                      icon === opt.id
                        ? "ring-2 ring-blue-600 ring-offset-1"
                        : "opacity-70 hover:opacity-100"
                    }`}
                  >
                    <CommunityIcon
                      icon={opt.id}
                      accentColor={accentColor}
                      size="sm"
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Barva poudarka
              </label>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {COMMUNITY_COLOR_OPTIONS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setAccentColor(c.id)}
                    className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                      accentColor === c.id
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Pravila skupnosti (eno pravilo na vrstico)
            </label>
            <textarea
              rows={3}
              value={rulesText}
              onChange={(e) => setRulesText(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error}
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
              {submitting ? "Ustvarjam..." : "Ustvari skupnost"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
