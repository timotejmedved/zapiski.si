"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Bookmark,
  Check,
  ExternalLink,
  FileText,
  Lock,
  MessageSquare,
  Pin,
  School,
  Send,
  Share2,
  Trash2,
} from "lucide-react";
import { SignInButton, SignUpButton } from "@clerk/nextjs";
import {
  useForum,
  useLiveForumPostComments,
} from "@/components/providers/forum-provider";
import { useZapiski } from "@/components/providers/zapiski-provider";
import { MarkdownPreview } from "@/components/notes/markdown-preview";
import {
  FORUM_FLAIR_LABELS,
  FORUM_FLAIR_STYLES,
  formatTimeAgo,
} from "@/lib/forum-constants";
import type { ForumCommentSort, ForumPost } from "@/lib/types";
import { CommentTree } from "./comment-tree";
import { CommunityIcon } from "./community-icon";
import { ForumShell } from "./forum-shell";
import { useNowMs } from "./use-now-ms";
import { VotePill } from "./vote-pill";

interface CommentsPanelProps {
  post: ForumPost;
  currentUserId: string;
  isSignedIn: boolean;
  onRequireAuth: () => boolean;
  nowMs: number;
}

function CommentsPanelContent({
  post,
  comments,
  commentVotes,
  isLoading,
  currentUserId,
  isSignedIn,
  onRequireAuth,
  nowMs,
}: CommentsPanelProps & {
  comments: ReturnType<typeof useLiveForumPostComments>["comments"];
  commentVotes: ReturnType<typeof useLiveForumPostComments>["commentVotes"];
  isLoading: boolean;
}) {
  const { createComment, voteComment, deleteComment } = useForum();
  const [sort, setSort] = useState<ForumCommentSort>("best");
  const [newComment, setNewComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAddTopComment(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!onRequireAuth()) return;
    if (newComment.trim().length < 2) {
      setError("Komentar mora imeti vsaj 2 znaka.");
      return;
    }
    setSubmitting(true);
    try {
      await createComment(post.id, newComment.trim());
      setNewComment("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Objava komentarja ni uspela."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="komentarji"
      className="rounded-2xl border border-stone-200/90 bg-white p-4 shadow-2xs sm:p-6"
    >
      {/* Top-level Comment Composer */}
      {isSignedIn ? (
        <form onSubmit={handleAddTopComment}>
          <label
            htmlFor="new-forum-comment"
            className="block text-xs font-bold uppercase tracking-wider text-stone-500"
          >
            Dodaj komentar v razpravo
          </label>
          <textarea
            id="new-forum-comment"
            rows={3}
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Deli svoj odgovor, izkušnjo ali nasvet..."
            className="mt-2 w-full rounded-xl border border-stone-300 bg-stone-50/50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
          />
          {error && (
            <p className="mt-1.5 text-xs font-medium text-rose-600">{error}</p>
          )}
          <div className="mt-2.5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-xs text-stone-400">
              Bodi spoštljiv in pomagaj sošolcem / kolegom.
            </span>
            <button
              type="submit"
              disabled={submitting || newComment.trim().length < 2}
              className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800 disabled:opacity-50 sm:min-h-0 sm:w-auto sm:text-sm"
            >
              <Send className="h-3.5 w-3.5" />
              {submitting ? "Objavljam..." : "Komentiraj"}
            </button>
          </div>
        </form>
      ) : (
        <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-stone-200 bg-[#FAF9F6] p-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <Lock className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">
                Prijavi se za komentiranje in glasovanje
              </p>
              <p className="text-xs text-stone-600">
                Sodeluj v razpravi, odgovarjaj na vprašanja in pomagaj skupnosti.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <SignInButton>
              <button
                type="button"
                className="cursor-pointer rounded-xl bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800"
              >
                Prijava
              </button>
            </SignInButton>
            <SignUpButton>
              <button
                type="button"
                className="cursor-pointer rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-stone-50"
              >
                Registracija
              </button>
            </SignUpButton>
          </div>
        </div>
      )}

      {/* Sort Bar */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-y border-stone-100 py-3">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <MessageSquare className="h-4 w-4 text-blue-700" />
          <span>
            {comments.length}{" "}
            {comments.length === 1
              ? "komentar"
              : comments.length === 2
                ? "komentarja"
                : comments.length === 3 || comments.length === 4
                  ? "komentarji"
                  : "komentarjev"}
          </span>
        </div>

        <div className="flex items-center gap-1 text-xs">
          <span className="mr-1 text-stone-500">Razvrsti:</span>
          {(
            [
              { id: "best", label: "Najboljši" },
              { id: "new", label: "Najnovejši" },
              { id: "old", label: "Najstarejši" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSort(opt.id)}
              className={`cursor-pointer rounded-full px-2.5 py-1 font-semibold transition-colors ${
                sort === opt.id
                  ? "bg-slate-900 text-white"
                  : "text-stone-600 hover:bg-stone-100"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tree */}
      <div className="mt-4">
        {isLoading ? (
          <div className="space-y-3">
            <div className="h-16 animate-pulse rounded-xl bg-stone-100" />
            <div className="h-16 animate-pulse rounded-xl bg-stone-100" />
          </div>
        ) : (
          <CommentTree
            comments={comments}
            sort={sort}
            postAuthorId={post.authorId}
            currentUserId={currentUserId}
            isSignedIn={isSignedIn}
            onRequireAuth={onRequireAuth}
            commentVotes={commentVotes}
            nowMs={nowMs}
            onReply={async (parentId, body) => {
              await createComment(post.id, body, parentId);
            }}
            onVote={voteComment}
            onDelete={deleteComment}
          />
        )}
      </div>
    </section>
  );
}

function LiveCommentsPanel(props: CommentsPanelProps) {
  const { comments, commentVotes, isLoading } = useLiveForumPostComments(
    props.post.id,
    props.isSignedIn ? props.currentUserId : undefined
  );
  return (
    <CommentsPanelContent
      {...props}
      comments={comments}
      commentVotes={commentVotes}
      isLoading={isLoading}
    />
  );
}

function LocalCommentsPanel(props: CommentsPanelProps) {
  const { localCommentsByPostId, localCommentVotes } = useForum();
  const comments = useMemo(
    () => localCommentsByPostId[props.post.id] ?? [],
    [localCommentsByPostId, props.post.id]
  );
  return (
    <CommentsPanelContent
      {...props}
      comments={comments}
      commentVotes={localCommentVotes}
      isLoading={false}
    />
  );
}

export function ForumPostDetailView({ slug }: { slug: string }) {
  const router = useRouter();
  const { user, requireAuth } = useZapiski();
  const {
    isConvexLive,
    isLoading,
    communities,
    posts,
    postVotes,
    savedPostIds,
    votePost,
    toggleSavePost,
    deletePost,
  } = useForum();

  const [copied, setCopied] = useState(false);
  const nowMs = useNowMs();

  const post = useMemo(
    () => posts.find((p) => p.slug === slug),
    [posts, slug]
  );

  const community = useMemo(
    () =>
      post
        ? communities.find((c) => c.slug === post.communitySlug)
        : undefined,
    [communities, post]
  );

  if (isLoading) {
    return (
      <ForumShell activeMode="popular">
        <div className="space-y-4">
          <div className="h-64 animate-pulse rounded-2xl bg-white" />
          <div className="h-48 animate-pulse rounded-2xl bg-white" />
        </div>
      </ForumShell>
    );
  }

  if (!post) {
    return (
      <ForumShell activeMode="popular">
        <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center">
          <h1 className="text-xl font-extrabold text-slate-900">
            Objava ni bila najdena
          </h1>
          <p className="mt-2 text-sm text-stone-600">
            Morda je bila izbrisana ali pa je povezava napačna.
          </p>
          <Link
            href="/forum"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Nazaj na forum
          </Link>
        </div>
      </ForumShell>
    );
  }

  const isSignedIn = Boolean(user);
  const currentUserId = user?.id ?? "";
  const userVote = postVotes[post.id];
  const isSaved = savedPostIds.has(post.id);
  const isAuthor = isSignedIn && post.authorId === currentUserId;

  function handleShare() {
    if (typeof window === "undefined" || !navigator.clipboard) return;
    void navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  async function handleDelete() {
    if (!post) return;
    if (!window.confirm("Res želiš izbrisati to objavo?")) return;
    const communitySlug = post.communitySlug;
    await deletePost(post.id);
    router.push(`/forum/z/${communitySlug}`);
  }

  return (
    <ForumShell activeMode="community" activeCommunity={community}>
      <div className="space-y-4">
        {/* Back Breadcrumb */}
        <div className="flex items-center gap-2 text-xs font-semibold text-stone-500">
          <Link
            href={`/forum/z/${post.communitySlug}`}
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 transition-colors hover:bg-stone-200/60 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Nazaj na z/{post.communitySlug}
          </Link>
        </div>

        {/* Full Post Card */}
        <article className="rounded-2xl border border-stone-200/90 bg-white p-4 shadow-2xs sm:p-6">
          {/* Header Meta */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-500">
            <Link
              href={`/forum/z/${post.communitySlug}`}
              className="inline-flex items-center gap-2 font-bold text-slate-900 hover:text-blue-700"
            >
              <CommunityIcon
                icon={community?.icon ?? "message"}
                accentColor={community?.accentColor ?? "blue"}
                size="sm"
              />
              <span>z/{post.communitySlug}</span>
            </Link>
            <span className="text-stone-300">•</span>
            <span>
              Objavil/a{" "}
              <strong className="font-semibold text-slate-800">
                {post.authorName}
              </strong>{" "}
              <span className="text-stone-400">(u/{post.authorUsername})</span>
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

          {/* Title + Flairs */}
          <h1 className="mt-3 text-xl font-extrabold leading-snug tracking-tight text-slate-900 sm:text-2xl">
            {post.title}
          </h1>

          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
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
                className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-700 hover:bg-stone-200/70"
              >
                <School className="h-3.5 w-3.5 text-stone-500" />
                {post.institutionShortName}
              </Link>
            )}
          </div>

          {/* Body (Markdown) */}
          {post.body && (
            <div className="mt-4 border-t border-stone-100 pt-4">
              <MarkdownPreview content={post.body} />
            </div>
          )}

          {/* Attached Zapiski.si Note */}
          {post.linkedNoteSlug && post.linkedNoteTitle && (
            <Link
              href={`/gradiva/${post.linkedNoteSlug}`}
              className="mt-5 flex flex-col gap-3 rounded-xl border border-blue-200 bg-blue-50/60 p-3.5 transition-colors hover:border-blue-300 hover:bg-blue-50 sm:flex-row sm:items-center sm:justify-between sm:p-4"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
                    Povezan zapisek na Zapiski.si
                  </p>
                  <p className="truncate text-sm font-bold text-slate-900">
                    {post.linkedNoteTitle}
                  </p>
                </div>
              </div>
              <span className="inline-flex w-full shrink-0 items-center justify-center gap-1 rounded-lg bg-blue-700 px-3 py-2 text-xs font-semibold text-white sm:w-auto sm:py-1.5">
                Odpri zapisek
                <ExternalLink className="h-3.5 w-3.5" />
              </span>
            </Link>
          )}

          {/* External Link */}
          {post.linkUrl && (
            <a
              href={post.linkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-stone-50 p-3.5 text-sm font-semibold text-blue-700 transition-colors hover:border-blue-300 hover:bg-blue-50/40"
            >
              <span className="truncate">{post.linkUrl}</span>
              <ExternalLink className="h-4 w-4 shrink-0" />
            </a>
          )}

          {/* Action Bar */}
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-stone-100 pt-4">
            <VotePill
              score={post.score}
              userVote={userVote}
              onVote={(val) => void votePost(post.id, val)}
              orientation="horizontal"
            />

            <a
              href="#komentarji"
              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-stone-100 px-3 text-xs font-semibold text-stone-700 hover:bg-stone-200/80"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>{post.commentsCount} komentarjev</span>
            </a>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-stone-100 px-3 text-xs font-semibold text-stone-700 hover:bg-stone-200/80"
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
              className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors ${
                isSaved
                  ? "border border-amber-200 bg-amber-50 text-amber-800"
                  : "bg-stone-100 text-stone-700 hover:bg-stone-200/80"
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
                onClick={() => void handleDelete()}
                className="ml-auto inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium text-stone-500 hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Izbriši objavo
              </button>
            )}
          </div>
        </article>

        {/* Nested Comments Tree */}
        {isConvexLive ? (
          <LiveCommentsPanel
            post={post}
            currentUserId={currentUserId}
            isSignedIn={isSignedIn}
            onRequireAuth={requireAuth}
            nowMs={nowMs}
          />
        ) : (
          <LocalCommentsPanel
            post={post}
            currentUserId={currentUserId}
            isSignedIn={isSignedIn}
            onRequireAuth={requireAuth}
            nowMs={nowMs}
          />
        )}
      </div>
    </ForumShell>
  );
}
