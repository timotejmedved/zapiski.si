"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Eye,
  FileText,
  Link2,
  PenLine,
  Send,
  Type,
} from "lucide-react";
import { useForum } from "@/components/providers/forum-provider";
import { useZapiski } from "@/components/providers/zapiski-provider";
import { MarkdownPreview } from "@/components/notes/markdown-preview";
import { FORUM_FLAIR_LABELS } from "@/lib/forum-constants";
import type { ForumFlair, ForumPostType } from "@/lib/types";
import { CommunityIcon } from "./community-icon";
import { ForumShell } from "./forum-shell";

const FLAIR_KEYS = Object.keys(FORUM_FLAIR_LABELS) as ForumFlair[];

export function CreatePostView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { communities, createPost } = useForum();
  const { notes, institutions } = useZapiski();

  const initialCommunityParam = searchParams.get("z") ?? "";

  const [selectedCommunitySlug, setSelectedCommunitySlug] = useState(
    initialCommunityParam
  );
  const [postType, setPostType] = useState<ForumPostType>("text");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [flair, setFlair] = useState<ForumFlair>("vprasanje");
  const [linkUrl, setLinkUrl] = useState("");
  const [linkedNoteSlug, setLinkedNoteSlug] = useState("");
  const [institutionSlug, setInstitutionSlug] = useState("");
  const [previewMode, setPreviewMode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const effectiveCommunitySlug = useMemo(() => {
    if (
      selectedCommunitySlug &&
      communities.some((c) => c.slug === selectedCommunitySlug)
    ) {
      return selectedCommunitySlug;
    }
    return communities[0]?.slug ?? "";
  }, [selectedCommunitySlug, communities]);

  const activeCommunity = useMemo(
    () => communities.find((c) => c.slug === effectiveCommunitySlug),
    [communities, effectiveCommunitySlug]
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!effectiveCommunitySlug) {
      setError("Izberi skupnost za objavo.");
      return;
    }
    if (title.trim().length < 4) {
      setError("Naslov objave mora imeti vsaj 4 znake.");
      return;
    }
    if (postType === "link" && !linkUrl.trim()) {
      setError("Vnesi URL povezavo.");
      return;
    }
    if (postType === "note" && !linkedNoteSlug) {
      setError("Izberi zapisek iz knjižnice Zapiski.si.");
      return;
    }

    const selectedNote = notes.find((n) => n.slug === linkedNoteSlug);
    const selectedInst = institutions.find((i) => i.slug === institutionSlug);

    let normalizedUrl: string | undefined;
    if (postType === "link" && linkUrl.trim()) {
      const raw = linkUrl.trim();
      normalizedUrl =
        raw.startsWith("http://") || raw.startsWith("https://")
          ? raw
          : `https://${raw}`;
    }

    setSubmitting(true);
    try {
      const res = await createPost({
        communitySlug: effectiveCommunitySlug,
        title: title.trim(),
        body: body.trim(),
        postType,
        flair,
        linkUrl: normalizedUrl,
        linkedNoteSlug:
          postType === "note" && selectedNote ? selectedNote.slug : undefined,
        linkedNoteTitle:
          postType === "note" && selectedNote ? selectedNote.title : undefined,
        institutionSlug: selectedInst?.slug,
        institutionShortName: selectedInst?.shortName,
      });
      router.push(`/forum/objava/${res.slug}`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Objava ni uspela. Poskusi znova."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ForumShell
      activeMode={activeCommunity ? "community" : "home"}
      activeCommunity={activeCommunity}
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Link
            href={
              activeCommunity ? `/forum/z/${activeCommunity.slug}` : "/forum"
            }
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-stone-500 hover:bg-stone-200/60 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Nazaj na forum
          </Link>
        </div>

        <div className="rounded-2xl border border-stone-200/90 bg-white p-5 shadow-2xs sm:p-6">
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            Ustvari novo objavo
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Izberi skupnost, postavi vprašanje ali deli koristen zapisek z
            ostalimi dijaki in študenti.
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-5">
            {/* Community Selector */}
            <div>
              <label
                htmlFor="forum-community-select"
                className="block text-xs font-bold uppercase tracking-wider text-stone-500"
              >
                Skupnost
              </label>
              <div className="mt-1.5 flex items-center gap-2.5">
                {activeCommunity && (
                  <CommunityIcon
                    icon={activeCommunity.icon}
                    accentColor={activeCommunity.accentColor}
                    size="sm"
                  />
                )}
                <select
                  id="forum-community-select"
                  value={effectiveCommunitySlug}
                  onChange={(e) => setSelectedCommunitySlug(e.target.value)}
                  className="w-full max-w-sm rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
                >
                  {communities.map((c) => (
                    <option key={c.id} value={c.slug}>
                      z/{c.slug} — {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Reddit-style Post Type Tabs */}
            <div className="grid grid-cols-3 overflow-hidden rounded-xl border border-stone-200 bg-stone-50 p-1">
              {(
                [
                  { id: "text", label: "Besedilo", icon: Type },
                  { id: "note", label: "Zapisek", icon: FileText },
                  { id: "link", label: "Povezava", icon: Link2 },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = postType === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPostType(tab.id)}
                    className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors sm:text-sm ${
                      active
                        ? "bg-white text-slate-900 shadow-2xs"
                        : "text-stone-600 hover:text-slate-900"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Title */}
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="forum-post-title"
                  className="text-xs font-bold uppercase tracking-wider text-stone-500"
                >
                  Naslov objave *
                </label>
                <span className="font-mono text-[11px] text-stone-400">
                  {title.length}/200
                </span>
              </div>
              <input
                id="forum-post-title"
                type="text"
                maxLength={200}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Jasno opiši svoje vprašanje ali temo razprave..."
                className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
              />
            </div>

            {/* Flair Picker */}
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-stone-500">
                Oznaka (Flair)
              </span>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {FLAIR_KEYS.map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFlair(key)}
                    className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                      flair === key
                        ? "border-blue-700 bg-blue-700 text-white"
                        : "border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
                    }`}
                  >
                    {FORUM_FLAIR_LABELS[key]}
                  </button>
                ))}
              </div>
            </div>

            {/* Conditional Note Attachment */}
            {postType === "note" && (
              <div>
                <label
                  htmlFor="forum-linked-note"
                  className="block text-xs font-bold uppercase tracking-wider text-stone-500"
                >
                  Poveži zapisek iz knjižnice Zapiski.si *
                </label>
                <select
                  id="forum-linked-note"
                  value={linkedNoteSlug}
                  onChange={(e) => setLinkedNoteSlug(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
                >
                  <option value="">Izberi zapisek...</option>
                  {notes.map((n) => (
                    <option key={n.id} value={n.slug}>
                      [{n.institutionShortName}] {n.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Conditional Link URL */}
            {postType === "link" && (
              <div>
                <label
                  htmlFor="forum-link-url"
                  className="block text-xs font-bold uppercase tracking-wider text-stone-500"
                >
                  URL povezava *
                </label>
                <input
                  id="forum-link-url"
                  type="url"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://..."
                  className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
                />
              </div>
            )}

            {/* Optional Institution Tag */}
            <div>
              <label
                htmlFor="forum-inst-select"
                className="block text-xs font-bold uppercase tracking-wider text-stone-500"
              >
                Šola ali fakulteta (opcijsko)
              </label>
              <select
                id="forum-inst-select"
                value={institutionSlug}
                onChange={(e) => setInstitutionSlug(e.target.value)}
                className="mt-1.5 w-full max-w-sm rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
              >
                <option value="">Brez oznake ustanove</option>
                {institutions.map((inst) => (
                  <option key={inst.id} value={inst.slug}>
                    {inst.shortName} — {inst.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Markdown Body with Write / Preview Toggle */}
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="forum-post-body"
                  className="text-xs font-bold uppercase tracking-wider text-stone-500"
                >
                  Besedilo (podpira Markdown)
                </label>
                <div className="inline-flex rounded-lg border border-stone-200 bg-stone-50 p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setPreviewMode(false)}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 font-semibold ${
                      !previewMode
                        ? "bg-white text-slate-900 shadow-2xs"
                        : "text-stone-500"
                    }`}
                  >
                    <PenLine className="h-3 w-3" />
                    Pisanje
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode(true)}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 font-semibold ${
                      previewMode
                        ? "bg-white text-slate-900 shadow-2xs"
                        : "text-stone-500"
                    }`}
                  >
                    <Eye className="h-3 w-3" />
                    Predogled
                  </button>
                </div>
              </div>

              {previewMode ? (
                <div className="mt-1.5 min-h-[160px] rounded-xl border border-stone-200 bg-stone-50/50 p-4">
                  {body.trim() ? (
                    <MarkdownPreview content={body} />
                  ) : (
                    <p className="text-sm italic text-stone-400">
                      Za predogled najprej napiši besedilo...
                    </p>
                  )}
                </div>
              ) : (
                <textarea
                  id="forum-post-body"
                  rows={7}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Podrobneje opiši vprašanje, dodaj sezname (- alineja), **krepko besedilo** ali `kodo/formulo`..."
                  className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
                />
              )}
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <div className="flex flex-col-reverse gap-2.5 border-t border-stone-100 pt-4 sm:flex-row sm:items-center sm:justify-end">
              <Link
                href={
                  activeCommunity
                    ? `/forum/z/${activeCommunity.slug}`
                    : "/forum"
                }
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-stone-200 px-4 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50 sm:min-h-0"
              >
                Prekliči
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-800 disabled:opacity-60 sm:min-h-0"
              >
                <Send className="h-4 w-4" />
                {submitting ? "Objavljam..." : "Objavi na forumu"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </ForumShell>
  );
}
