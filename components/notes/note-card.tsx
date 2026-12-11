"use client";

import Link from "next/link";
import {
  ArrowUp,
  Bookmark,
  Download,
  FileText,
  GraduationCap,
  School,
} from "lucide-react";
import {
  CATEGORY_BADGE_STYLES,
  CATEGORY_LABELS,
  formatRelativeDate,
} from "@/lib/constants";
import type { NoteItem } from "@/lib/types";
import { useZapiski } from "@/components/providers/zapiski-provider";

interface NoteCardProps {
  note: NoteItem;
}

export function NoteCard({ note }: NoteCardProps) {
  const { votedNoteIds, bookmarkedNoteIds, toggleVote, toggleBookmark } =
    useZapiski();
  const isVoted = votedNoteIds.has(note.id);
  const isBookmarked = bookmarkedNoteIds.has(note.id);

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-4 transition-all hover:border-blue-300 hover:shadow-sm sm:p-5">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${
                CATEGORY_BADGE_STYLES[note.category]
              }`}
            >
              {CATEGORY_LABELS[note.category]}
            </span>
            <span className="inline-flex items-center gap-1 rounded-md bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-700">
              {note.level === "university" ? (
                <GraduationCap className="h-3 w-3 text-stone-500" />
              ) : (
                <School className="h-3 w-3 text-stone-500" />
              )}
              {note.institutionShortName}
            </span>
          </div>
          <span className="font-mono text-[11px] text-stone-400">
            {note.academicYear}
          </span>
        </div>

        <Link href={`/gradiva/${note.slug}`} className="mt-3 block">
          <h3 className="line-clamp-2 text-base font-bold leading-snug text-slate-900 transition-colors group-hover:text-blue-700">
            {note.title}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-stone-600">
            {note.description}
          </p>
        </Link>

        <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-500">
          <span className="font-medium text-slate-700">{note.subjectName}</span>
          <span>·</span>
          <span>{note.yearLevel}</span>
          <span>·</span>
          <span className="inline-flex items-center gap-1 font-mono text-[11px]">
            <FileText className="h-3 w-3" />
            {note.pageCount} str.
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-stone-100 pt-3.5">
        <div className="flex min-w-0 items-center gap-1.5 text-xs text-stone-500">
          <span className="truncate font-medium text-stone-700">
            {note.authorName}
          </span>
          <span className="shrink-0">·</span>
          <span className="shrink-0">{formatRelativeDate(note.createdAt)}</span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <span
            className="inline-flex items-center gap-1 px-1 text-xs text-stone-500"
            title="Število prenosov"
          >
            <Download className="h-3.5 w-3.5" />
            {note.downloadsCount}
          </span>
          <button
            type="button"
            onClick={() => void toggleVote(note.id)}
            aria-label="Pomagalo mi je"
            className={`inline-flex min-h-[34px] items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors sm:min-h-0 sm:px-2 ${
              isVoted
                ? "border-blue-200 bg-blue-50 text-blue-700"
                : "border-stone-200 bg-white text-stone-600 hover:border-stone-300 hover:text-slate-900"
            }`}
          >
            <ArrowUp className="h-3.5 w-3.5" />
            {note.upvotesCount}
          </button>
          <button
            type="button"
            onClick={() => void toggleBookmark(note.id)}
            aria-label="Shrani zapisek"
            className={`inline-flex h-[34px] w-[34px] items-center justify-center rounded-lg border transition-colors sm:h-7 sm:w-7 ${
              isBookmarked
                ? "border-amber-200 bg-amber-50 text-amber-700"
                : "border-stone-200 bg-white text-stone-500 hover:border-stone-300 hover:text-slate-900"
            }`}
          >
            <Bookmark
              className="h-3.5 w-3.5"
              fill={isBookmarked ? "currentColor" : "none"}
            />
          </button>
        </div>
      </div>
    </article>
  );
}
