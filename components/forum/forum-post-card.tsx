"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Bookmark,
  Check,
  ExternalLink,
  FileText,
  MessageSquare,
  Pin,
  School,
  Share2,
  Trash2,
} from "lucide-react";
import { useForum } from "@/components/providers/forum-provider";
import { useZapiski } from "@/components/providers/zapiski-provider";
import {
  FORUM_FLAIR_LABELS,
  FORUM_FLAIR_STYLES,
  formatTimeAgo,
} from "@/lib/forum-constants";
import type { ForumCommunity, ForumPost } from "@/lib/types";
import { CommunityIcon } from "./community-icon";
import { VotePill } from "./vote-pill";

interface ForumPostCardProps {
  post: ForumPost;
  community?: ForumCommunity;
  hideCommunityPrefix?: boolean;
  nowMs: number;
}

function getHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function ForumPostCard({
  post,
  community,
  hideCommunityPrefix = false,
  nowMs,
}: ForumPostCardProps) {
  const { user } = useZapiski();
  const {
    postVotes,
    savedPostIds,
    votePost,
    toggleSavePost,
    deletePost,
  } = useForum();

  const [copied, setCopied] = useState(false);

  const userVote = postVotes[post.id];
  const isSaved = savedPostIds.has(post.id);
  const isAuthor = user !== null && post.authorId === user.id;

  function handleShare(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/forum/objava/${post.slug}`
        : `/forum/objava/${post.slug}`;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  }

  return (
    <article className="group flex gap-3 rounded-2xl border border-stone-200/90 bg-white p-3.5 transition-all hover:border-stone-300 hover:shadow-2xs sm:p-4">
      {/* Desktop Left Vote Column (classic Reddit) */}
      <div className="hidden shrink-0 sm:block">
        <VotePill
          score={post.score}
          userVote={userVote}
          onVote={(val) => void votePost(post.id, val)}
          orientation="vertical"
        />
      </div>

      {/* Main Content */}
      <div className="min-w-0 flex-1">
        {/* Meta Row */}
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-stone-500">
          {!hideCommunityPrefix && (
            <>
              <Link
                href={`/forum/z/${post.communitySlug}`}
                className="inline-flex items-center gap-1.5 font-bold text-slate-900 hover:text-blue-700"
              >
                <CommunityIcon
                  icon={community?.icon ?? "message"}
                  accentColor={community?.accentColor ?? "blue"}
                  size="xs"
                />
                <span>z/{post.communitySlug}</span>
              </Link>
              <span className="text-stone-300">•</span>
            </>
          )}

          <span>
            u/<span className="font-medium text-stone-700">{post.authorUsername}</span>
          </span>
          <span className="text-stone-300">•</span>
          <span>{formatTimeAgo(post.createdAt, nowMs)}</span>

          {post.isPinned && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
              <Pin className="h-3 w-3" />
              Pripeto
            </span>
          )}
        </div>

        {/* Title & Flairs */}
        <div className="mt-1.5">
          <Link href={`/forum/objava/${post.slug}`} className="block">
            <h3 className="break-words text-base font-bold leading-snug text-slate-900 transition-colors group-hover:text-blue-700 sm:text-[17px]">
              {post.title}
            </h3>
          </Link>

          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                FORUM_FLAIR_STYLES[post.flair]
              }`}
            >
              {FORUM_FLAIR_LABELS[post.flair]}
            </span>
            {post.institutionShortName && (
              <Link
                href={
                  post.institutionSlug
                    ? `/ustanove/${post.institutionSlug}`
                    : "/ustanove"
                }
                className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-700 hover:bg-stone-200/70"
              >
                <School className="h-3 w-3 text-stone-500" />
                {post.institutionShortName}
              </Link>
            )}
          </div>
        </div>

        {/* Body Snippet */}
        {post.body && (
          <Link href={`/forum/objava/${post.slug}`} className="mt-2 block">
            <p className="line-clamp-3 whitespace-pre-line text-sm leading-relaxed text-stone-600">
              {post.body.replace(/^#+\s+/gm, "").replace(/\*\*/g, "")}
            </p>
          </Link>
        )}

        {/* Linked Zapiski.si Note Card */}
        {post.linkedNoteSlug && post.linkedNoteTitle && (
          <Link
            href={`/gradiva/${post.linkedNoteSlug}`}
            className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-blue-200/80 bg-blue-50/50 px-3.5 py-2.5 text-sm transition-colors hover:border-blue-300 hover:bg-blue-50"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                <FileText className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-700">
                  Povezan zapisek iz knjižnice
                </p>
                <p className="truncate font-semibold text-slate-900">
                  {post.linkedNoteTitle}
                </p>
              </div>
            </div>
            <ExternalLink className="h-4 w-4 shrink-0 text-blue-600" />
          </Link>
        )}

        {/* External Link Attachment */}
        {post.linkUrl && (
          <a
            href={post.linkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex max-w-full items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-medium text-blue-700 transition-colors hover:border-blue-300 hover:bg-blue-50/40"
          >
            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{getHostname(post.linkUrl)}</span>
            <span className="hidden truncate text-stone-400 sm:inline">
              — {post.linkUrl}
            </span>
          </a>
        )}

        {/* Action Row */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5 pt-0.5">
          {/* Mobile horizontal vote pill */}
          <div className="sm:hidden">
            <VotePill
              score={post.score}
              userVote={userVote}
              onVote={(val) => void votePost(post.id, val)}
              orientation="horizontal"
              size="md"
            />
          </div>

          <Link
            href={`/forum/objava/${post.slug}#komentarji`}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-stone-100/80 px-3 text-xs font-semibold text-stone-700 transition-colors hover:bg-stone-200/80 sm:h-8"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>
              {post.commentsCount}{" "}
              <span className="hidden sm:inline">
                {post.commentsCount === 1
                  ? "komentar"
                  : post.commentsCount === 2
                    ? "komentarja"
                    : post.commentsCount === 3 || post.commentsCount === 4
                      ? "komentarji"
                      : "komentarjev"}
              </span>
            </span>
          </Link>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-stone-100/80 px-3 text-xs font-semibold text-stone-700 transition-colors hover:bg-stone-200/80 sm:h-8"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                <span className="text-emerald-700">Kopirano!</span>
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5" />
                <span>Deli</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => void toggleSavePost(post.id)}
            className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors sm:h-8 ${
              isSaved
                ? "border border-amber-200/80 bg-amber-50 text-amber-800"
                : "bg-stone-100/80 text-stone-700 hover:bg-stone-200/80"
            }`}
          >
            <Bookmark
              className="h-3.5 w-3.5"
              fill={isSaved ? "currentColor" : "none"}
            />
            <span>{isSaved ? "Shranjeno" : "Shrani"}</span>
          </button>

          {isAuthor && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm("Res želiš izbrisati to objavo?")) {
                  void deletePost(post.id);
                }
              }}
              className="ml-auto inline-flex h-9 cursor-pointer items-center gap-1 rounded-full px-2.5 text-xs font-medium text-stone-400 transition-colors hover:bg-rose-50 hover:text-rose-600 sm:h-8"
              title="Izbriši objavo"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Izbriši</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
