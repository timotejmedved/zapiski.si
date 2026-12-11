"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUp,
  Bookmark,
  Check,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  Flag,
  GraduationCap,
  Lock,
  MessageSquare,
  School,
  Share2,
  X,
} from "lucide-react";
import { SignInButton, SignUpButton } from "@clerk/nextjs";
import {
  useNoteComments,
  useNoteDetail,
  useZapiski,
} from "@/components/providers/zapiski-provider";
import {
  CATEGORY_BADGE_STYLES,
  CATEGORY_LABELS,
  LEVEL_LABELS,
  REPORT_REASON_LABELS,
  formatFileSize,
  formatRelativeDate,
} from "@/lib/constants";
import type { ReportReason } from "@/lib/types";
import { MarkdownPreview } from "./markdown-preview";
import { NoteCard } from "./note-card";

export function NoteDetailView({ slug }: { slug: string }) {
  const {
    notes,
    votedNoteIds,
    bookmarkedNoteIds,
    toggleVote,
    toggleBookmark,
    incrementDownload,
    addComment,
    submitReport,
    user,
    isAuthLoaded,
    requireAuth,
  } = useZapiski();

  const { note, isLoading: noteLoading } = useNoteDetail(slug);
  const comments = useNoteComments(note?.id);

  const relatedNotes = useMemo(() => {
    if (!note) return [];
    return notes
      .filter(
        (n) =>
          n.id !== note.id &&
          (n.subjectSlug === note.subjectSlug ||
            n.institutionSlug === note.institutionSlug)
      )
      .slice(0, 3);
  }, [note, notes]);

  const [commentBody, setCommentBody] = useState("");
  const [commentSending, setCommentSending] = useState(false);
  const [copied, setCopied] = useState(false);

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState<ReportReason>("inaccurate");
  const [reportDetails, setReportDetails] = useState("");
  const [reportEmail, setReportEmail] = useState(user?.email ?? "");
  const [reportSubmitted, setReportSubmitted] = useState(false);

  if (!isAuthLoaded || noteLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="h-96 animate-pulse rounded-2xl bg-white" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-stone-200/90 bg-white p-6 text-center shadow-2xs sm:p-8">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900">
            Za ogled in prenos zapiskov se prijavi
          </h1>
          <p className="mt-2 text-sm text-stone-600">
            Ustvari brezplačen račun ali se prijavi za ogled celotne vsebine,
            prenos PDF datotek ter komentiranje gradiv.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <SignInButton>
              <button
                type="button"
                className="flex-1 cursor-pointer rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
              >
                Prijava
              </button>
            </SignInButton>
            <SignUpButton>
              <button
                type="button"
                className="flex-1 cursor-pointer rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-stone-50"
              >
                Registracija
              </button>
            </SignUpButton>
          </div>
        </div>
      </div>
    );
  }

  if (!note) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6">
        <h1 className="text-2xl font-bold text-slate-900">
          Zapisek ni bil najden
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Morda je bil odstranjen ali pa je povezava napačna.
        </p>
        <Link
          href="/gradiva"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Nazaj na gradiva
        </Link>
      </div>
    );
  }

  const isVoted = votedNoteIds.has(note.id);
  const isBookmarked = bookmarkedNoteIds.has(note.id);

  async function handleDownload() {
    if (!note || !requireAuth()) return;
    await incrementDownload(note.id);
    if (note.fileUrl) {
      const a = document.createElement("a");
      a.href = note.fileUrl;
      a.download = note.fileName;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.click();
      return;
    }

    const fallbackContent = `# ${note.title}\n\nUstanova: ${note.institutionName}\nPredmet: ${note.subjectName} (${note.yearLevel})\nŠolsko leto: ${note.academicYear}\nAvtor: ${note.authorName}\n\n---\n\n${note.description}\n\n${note.previewMarkdown}\n`;
    const blob = new Blob([fallbackContent], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${note.slug}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleShare() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  }

  async function handleCommentSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!note || !requireAuth() || commentBody.trim().length < 2) return;
    setCommentSending(true);
    try {
      await addComment(note.id, commentBody.trim());
      setCommentBody("");
    } finally {
      setCommentSending(false);
    }
  }

  async function handleReportSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!note || !reportDetails.trim()) return;
    await submitReport({
      noteId: note.id,
      noteSlug: note.slug,
      reason: reportReason,
      details: reportDetails.trim(),
      reporterEmail: reportEmail.trim() || undefined,
    });
    setReportSubmitted(true);
    setReportDetails("");
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Breadcrumb */}
      <nav
        aria-label="Drobtinice"
        className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-stone-500"
      >
        <Link href="/gradiva" className="hover:text-blue-700">
          Gradiva
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-stone-400" />
        <Link
          href={`/gradiva?level=${note.level}`}
          className="hover:text-blue-700"
        >
          {LEVEL_LABELS[note.level]}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-stone-400" />
        <Link
          href={`/ustanove/${note.institutionSlug}`}
          className="hover:text-blue-700"
        >
          {note.institutionShortName}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-stone-400" />
        <Link
          href={`/gradiva?subject=${note.subjectSlug}`}
          className="text-slate-800 hover:text-blue-700"
        >
          {note.subjectName}
        </Link>
      </nav>

      <div className="mt-4 grid grid-cols-1 gap-6 sm:mt-5 sm:gap-8 lg:grid-cols-12">
        {/* Main Column */}
        <div className="min-w-0 lg:col-span-8">
          <div className="rounded-2xl border border-stone-200/90 bg-white p-4 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold ${
                  CATEGORY_BADGE_STYLES[note.category]
                }`}
              >
                {CATEGORY_LABELS[note.category]}
              </span>
              <Link
                href={`/ustanove/${note.institutionSlug}`}
                className="inline-flex items-center gap-1 rounded-md bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-700 hover:bg-blue-50 hover:text-blue-700"
              >
                {note.level === "university" ? (
                  <GraduationCap className="h-3.5 w-3.5" />
                ) : (
                  <School className="h-3.5 w-3.5" />
                )}
                {note.institutionName}
              </Link>
            </div>

            <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              {note.title}
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-stone-600 sm:text-base">
              {note.description}
            </p>

            {/* Action Bar */}
            <div className="mt-5 flex flex-wrap items-center gap-2 border-y border-stone-100 py-4 sm:mt-6 sm:gap-2.5">
              <button
                type="button"
                onClick={() => void handleDownload()}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-800 sm:min-h-0 sm:w-auto"
              >
                <Download className="h-4 w-4" />
                Prenesi gradivo
              </button>

              <button
                type="button"
                onClick={() => void toggleVote(note.id)}
                className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors sm:min-h-0 sm:flex-initial sm:px-3.5 sm:py-2.5 sm:text-sm ${
                  isVoted
                    ? "border-blue-200 bg-blue-50 text-blue-700"
                    : "border-stone-200 bg-white text-slate-700 hover:bg-stone-50"
                }`}
              >
                <ArrowUp className="h-4 w-4 shrink-0" />
                <span className="truncate">
                  Pomagalo mi je ({note.upvotesCount})
                </span>
              </button>

              <button
                type="button"
                onClick={() => void toggleBookmark(note.id)}
                className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors sm:min-h-0 sm:px-3.5 sm:py-2.5 sm:text-sm ${
                  isBookmarked
                    ? "border-amber-200 bg-amber-50 text-amber-800"
                    : "border-stone-200 bg-white text-slate-700 hover:bg-stone-50"
                }`}
              >
                <Bookmark
                  className="h-4 w-4"
                  fill={isBookmarked ? "currentColor" : "none"}
                />
                {isBookmarked ? "Shranjeno" : "Shrani"}
              </button>

              <button
                type="button"
                onClick={() => void handleShare()}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-stone-600 hover:bg-stone-50 hover:text-slate-900 sm:min-h-0 sm:py-2.5 sm:text-sm"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-600" />
                    Kopirano
                  </>
                ) : (
                  <>
                    <Share2 className="h-4 w-4" />
                    Deli
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setReportSubmitted(false);
                  setReportOpen(true);
                }}
                className="ml-auto inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-medium text-stone-500 hover:bg-rose-50 hover:text-rose-700 sm:min-h-0"
              >
                <Flag className="h-3.5 w-3.5" />
                Prijavi
              </button>
            </div>

            {/* Embedded File Viewer when real file is attached */}
            {note.fileUrl && note.fileType === "pdf" && (
              <div className="mt-6 overflow-hidden rounded-xl border border-stone-200">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs text-stone-600 sm:px-4 sm:py-2">
                  <span className="min-w-0 truncate font-mono">
                    {note.fileName}
                  </span>
                  <a
                    href={note.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 font-semibold text-blue-700 hover:underline"
                  >
                    Odpri v novem zavihku
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <iframe
                  src={note.fileUrl}
                  title={note.title}
                  className="h-[380px] w-full bg-white sm:h-[540px]"
                />
                <div className="flex items-center justify-between gap-2 border-t border-stone-200 bg-stone-50/80 px-3.5 py-2 text-[11px] text-stone-500 sm:hidden">
                  <span>Za najboljši ogled PDF-ja na telefonu:</span>
                  <a
                    href={note.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 font-semibold text-blue-700 underline"
                  >
                    Celozaslonski PDF
                  </a>
                </div>
              </div>
            )}

            {note.fileUrl && note.fileType === "image" && (
              <div className="mt-6 overflow-hidden rounded-xl border border-stone-200 bg-stone-50 p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={note.fileUrl}
                  alt={note.title}
                  className="mx-auto max-h-[600px] rounded-lg object-contain"
                />
              </div>
            )}

            {/* Structured Study Preview */}
            <div className="mt-6">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-stone-500">
                  <FileText className="h-4 w-4 text-blue-700" />
                  Predogled vsebine zapiska
                </h2>
                <span className="max-w-full truncate font-mono text-xs text-stone-400">
                  {note.fileName}
                </span>
              </div>
              <div className="rounded-xl border border-stone-200/80 bg-[#FAF9F6] p-4 sm:p-7">
                {note.previewMarkdown ? (
                  <MarkdownPreview content={note.previewMarkdown} />
                ) : (
                  <p className="text-sm text-stone-500">
                    Za to gradivo je na voljo prenos celotne datoteke zgoraj.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Comments Section */}
          <section className="mt-6 rounded-2xl border border-stone-200/90 bg-white p-4 sm:p-8">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <MessageSquare className="h-5 w-5 text-stone-500" />
              Komentarji in dopolnitve ({comments.length})
            </h2>

            <form onSubmit={handleCommentSubmit} className="mt-4">
              <textarea
                rows={3}
                value={commentBody}
                onChange={(e) => setCommentBody(e.target.value)}
                placeholder="Dodaj vprašanje, popravek ali zahvalo avtorju..."
                className="w-full rounded-xl border border-stone-200 bg-[#FAF9F6] p-3.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:bg-white"
              />
              <div className="mt-2.5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-xs text-stone-500">
                  Objavljaš kot{" "}
                  <strong className="text-slate-700">
                    {user.displayName}
                  </strong>
                </span>
                <button
                  type="submit"
                  disabled={commentSending || commentBody.trim().length < 2}
                  className="min-h-[42px] w-full rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-40 sm:min-h-0 sm:w-auto"
                >
                  Objavi komentar
                </button>
              </div>
            </form>

            <div className="mt-6 space-y-4">
              {comments.length === 0 ? (
                <p className="text-sm text-stone-500">
                  Še ni komentarjev. Bodi prvi, ki pusti povratno informacijo!
                </p>
              ) : (
                comments.map((comment) => (
                  <div
                    key={comment.id}
                    className="rounded-xl border border-stone-100 bg-[#FAF9F6] p-4"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-900">
                        {comment.authorName}
                      </span>
                      <span className="text-stone-400">
                        {formatRelativeDate(comment.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-stone-700">
                      {comment.body}
                    </p>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <aside className="space-y-5 lg:col-span-4">
          <div className="rounded-2xl border border-stone-200/90 bg-white p-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Podatki o gradivu
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-stone-500">Predmet</dt>
                <dd className="text-right font-semibold text-slate-900">
                  {note.subjectName}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-stone-500">Letnik</dt>
                <dd className="text-right font-medium text-slate-800">
                  {note.yearLevel}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-stone-500">Šolsko leto</dt>
                <dd className="text-right font-mono text-xs font-medium text-slate-800">
                  {note.academicYear}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-stone-500">Format in velikost</dt>
                <dd className="text-right font-mono text-xs font-medium text-slate-800">
                  {note.fileType.toUpperCase()} · {note.pageCount} str. ·{" "}
                  {formatFileSize(note.fileSizeBytes)}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-stone-500">Prenosi</dt>
                <dd className="text-right font-mono text-xs font-semibold text-slate-900">
                  {note.downloadsCount}
                </dd>
              </div>
              <div className="flex justify-between gap-3 border-t border-stone-100 pt-3">
                <dt className="text-stone-500">Objavil/a</dt>
                <dd className="text-right font-semibold text-slate-900">
                  {note.authorName}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-stone-500">Dodano</dt>
                <dd className="text-right text-stone-600">
                  {formatRelativeDate(note.createdAt)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-5">
            <h3 className="text-sm font-bold text-slate-900">
              Imaš boljše ali novejše zapiske za {note.subjectName}?
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-stone-600">
              Deli jih s skupnostjo — naložiš jih v manj kot minuti.
            </p>
            <Link
              href={`/nalozi?institution=${note.institutionSlug}&level=${note.level}`}
              className="mt-3.5 inline-flex w-full items-center justify-center rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
            >
              Naloži svoje zapiske
            </Link>
          </div>
        </aside>
      </div>

      {/* Related Notes */}
      {relatedNotes.length > 0 && (
        <section className="mt-14">
          <h2 className="text-xl font-bold text-slate-900">Sorodna gradiva</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {relatedNotes.map((related) => (
              <NoteCard key={related.id} note={related} />
            ))}
          </div>
        </section>
      )}

      {/* Report Modal */}
      {reportOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/40 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-stone-200 bg-white p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] shadow-xl sm:rounded-2xl sm:p-6 sm:pb-6">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Prijava napake ali kršitve
              </h3>
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {reportSubmitted ? (
              <div className="mt-4">
                <p className="text-sm text-emerald-700">
                  Hvala! Prijava je bila zabeležena in jo bomo pregledali v
                  najkrajšem možnem času.
                </p>
                <button
                  type="button"
                  onClick={() => setReportOpen(false)}
                  className="mt-4 w-full rounded-xl bg-slate-900 py-2 text-sm font-semibold text-white"
                >
                  Zapri
                </button>
              </div>
            ) : (
              <form onSubmit={handleReportSubmit} className="mt-4 space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-stone-700">
                    Razlog prijave
                  </label>
                  <select
                    value={reportReason}
                    onChange={(e) =>
                      setReportReason(e.target.value as ReportReason)
                    }
                    className="mt-1 h-10 w-full rounded-lg border border-stone-200 px-3 text-sm"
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
                    Opis (obvezno)
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={reportDetails}
                    onChange={(e) => setReportDetails(e.target.value)}
                    placeholder="Kratko opiši težavo ali navedi dokazilo o avtorstvu..."
                    className="mt-1 w-full rounded-lg border border-stone-200 p-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700">
                    Tvoj e-naslov (opcijsko za povratni odgovor)
                  </label>
                  <input
                    type="email"
                    value={reportEmail}
                    onChange={(e) => setReportEmail(e.target.value)}
                    placeholder="ime@primer.si"
                    className="mt-1 h-10 w-full rounded-lg border border-stone-200 px-3 text-sm"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setReportOpen(false)}
                    className="rounded-xl border border-stone-200 px-4 py-2 text-sm font-medium text-stone-700"
                  >
                    Prekliči
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
                  >
                    Pošlji prijavo
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
