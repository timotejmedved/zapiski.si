"use client";

import { useMemo, useState } from "react";
import {
  CornerDownRight,
  MinusSquare,
  PlusSquare,
  Send,
  Trash2,
} from "lucide-react";
import { formatTimeAgo } from "@/lib/forum-constants";
import type {
  ForumComment,
  ForumCommentSort,
  VoteDirection,
} from "@/lib/types";
import { VotePill } from "./vote-pill";

interface CommentNodeData extends ForumComment {
  children: CommentNodeData[];
}

function countDescendants(node: CommentNodeData): number {
  return node.children.reduce(
    (sum, child) => sum + 1 + countDescendants(child),
    0
  );
}

function buildCommentTree(
  comments: ForumComment[],
  sort: ForumCommentSort
): CommentNodeData[] {
  const byId = new Map<string, CommentNodeData>();
  for (const c of comments) {
    byId.set(c.id, { ...c, children: [] });
  }

  const roots: CommentNodeData[] = [];
  for (const node of byId.values()) {
    if (node.parentCommentId && byId.has(node.parentCommentId)) {
      byId.get(node.parentCommentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  }

  const comparator = (a: CommentNodeData, b: CommentNodeData) => {
    if (sort === "new") return b.createdAt - a.createdAt;
    if (sort === "old") return a.createdAt - b.createdAt;
    return b.score - a.score || a.createdAt - b.createdAt;
  };

  const sortRecursive = (nodes: CommentNodeData[]) => {
    nodes.sort(comparator);
    for (const n of nodes) {
      if (n.children.length > 0) sortRecursive(n.children);
    }
  };

  sortRecursive(roots);
  return roots;
}

interface CommentNodeProps {
  node: CommentNodeData;
  depth: number;
  postAuthorId: string;
  currentUserId: string;
  isSignedIn: boolean;
  onRequireAuth: () => boolean;
  commentVotes: Record<string, VoteDirection>;
  nowMs: number;
  onReply: (parentId: string, body: string) => Promise<void>;
  onVote: (commentId: string, value: VoteDirection) => Promise<void>;
  onDelete: (commentId: string) => Promise<void>;
}

function CommentNode({
  node,
  depth,
  postAuthorId,
  currentUserId,
  isSignedIn,
  onRequireAuth,
  commentVotes,
  nowMs,
  onReply,
  onVote,
  onDelete,
}: CommentNodeProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyBody, setReplyBody] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isOp = !node.isDeleted && node.authorId === postAuthorId;
  const isOwner =
    isSignedIn && !node.isDeleted && node.authorId === currentUserId;
  const hiddenCount = useMemo(() => countDescendants(node) + 1, [node]);

  async function handleReplySubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!onRequireAuth()) return;
    if (replyBody.trim().length < 2) return;
    setSubmitting(true);
    try {
      await onReply(node.id, replyBody.trim());
      setReplyBody("");
      setReplyOpen(false);
    } finally {
      setSubmitting(false);
    }
  }

  const initial = (node.authorName[0] ?? "U").toUpperCase();

  if (collapsed) {
    return (
      <div className={depth > 0 ? "mt-2" : "mt-3"}>
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1 text-xs text-stone-500 transition-colors hover:bg-stone-100 hover:text-slate-900"
        >
          <PlusSquare className="h-3.5 w-3.5 text-stone-400" />
          <span className="font-semibold text-stone-700">
            {node.isDeleted ? "[izbrisano]" : `u/${node.authorUsername}`}
          </span>
          <span>•</span>
          <span>{formatTimeAgo(node.createdAt, nowMs)}</span>
          <span className="rounded-full bg-stone-100 px-2 py-0.5 font-mono text-[11px] font-medium text-stone-600">
            +{hiddenCount}{" "}
            {hiddenCount === 1
              ? "komentar"
              : hiddenCount === 2
                ? "komentarja"
                : hiddenCount === 3 || hiddenCount === 4
                  ? "komentarji"
                  : "komentarjev"}
          </span>
        </button>
      </div>
    );
  }

  return (
    <div className={depth > 0 ? "mt-2.5 sm:mt-3" : "mt-4"}>
      <div className="flex gap-2 sm:gap-2.5">
        {/* Avatar + Clickable Reddit Collapse Thread Line */}
        <div className="flex flex-col items-center">
          <div
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold sm:h-7 sm:w-7 sm:text-xs ${
              node.isDeleted
                ? "bg-stone-100 text-stone-400"
                : isOp
                  ? "bg-blue-700 text-white"
                  : "bg-stone-200/90 text-slate-700"
            }`}
          >
            {node.isDeleted ? "×" : initial}
          </div>
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            aria-label="Strni nit komentarjev"
            title="Klikni za strnitev niti"
            className="group/line mt-1.5 flex w-4 flex-1 cursor-pointer justify-center"
          >
            <span className="h-full w-0.5 rounded-full bg-stone-200 transition-colors group-hover/line:bg-blue-500" />
          </button>
        </div>

        {/* Comment Content */}
        <div className="min-w-0 flex-1 pb-1">
          {/* Header */}
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs">
            <span
              className={`font-bold ${
                node.isDeleted ? "italic text-stone-400" : "text-slate-900"
              }`}
            >
              {node.isDeleted ? "[izbrisano]" : node.authorName}
            </span>
            {!node.isDeleted && (
              <span className="hidden text-stone-400 sm:inline">
                u/{node.authorUsername}
              </span>
            )}
            {isOp && (
              <span className="rounded-md bg-blue-100 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-blue-700">
                AVTOR
              </span>
            )}
            <span className="text-stone-300">•</span>
            <span className="text-stone-500">
              {formatTimeAgo(node.createdAt, nowMs)}
            </span>
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              className="ml-auto cursor-pointer p-1 text-stone-400 hover:text-stone-700"
              title="Strni komentar"
            >
              <MinusSquare className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Body */}
          <p
            className={`mt-1.5 break-words whitespace-pre-line text-sm leading-relaxed ${
              node.isDeleted ? "italic text-stone-400" : "text-stone-800"
            }`}
          >
            {node.body}
          </p>

          {/* Actions */}
          {!node.isDeleted && (
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <VotePill
                score={node.score}
                userVote={commentVotes[node.id]}
                onVote={(val) => void onVote(node.id, val)}
                orientation="horizontal"
                size="sm"
              />

              <button
                type="button"
                onClick={() => {
                  if (!isSignedIn) {
                    onRequireAuth();
                    return;
                  }
                  setReplyOpen((v) => !v);
                }}
                className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-full px-2.5 text-xs font-semibold text-stone-600 transition-colors hover:bg-stone-100 hover:text-slate-900"
              >
                <CornerDownRight className="h-3.5 w-3.5" />
                Odgovori
              </button>

              {isOwner && (
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm("Res želiš izbrisati ta komentar?")) {
                      void onDelete(node.id);
                    }
                  }}
                  className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-full px-2 text-xs font-medium text-stone-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-3 w-3" />
                  Izbriši
                </button>
              )}
            </div>
          )}

          {/* Inline Reply Composer */}
          {replyOpen && (
            <form
              onSubmit={handleReplySubmit}
              className="mt-3 rounded-xl border border-stone-200 bg-stone-50/70 p-3"
            >
              <textarea
                rows={3}
                value={replyBody}
                onChange={(e) => setReplyBody(e.target.value)}
                placeholder={`Odgovori uporabniku ${node.authorName}...`}
                className="w-full resize-none rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
              <div className="mt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setReplyOpen(false);
                    setReplyBody("");
                  }}
                  className="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-200/70"
                >
                  Prekliči
                </button>
                <button
                  type="submit"
                  disabled={submitting || replyBody.trim().length < 2}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
                >
                  <Send className="h-3 w-3" />
                  {submitting ? "Pošiljam..." : "Odgovori"}
                </button>
              </div>
            </form>
          )}

          {/* Children (Nested Replies) */}
          {node.children.length > 0 && (
            <div
              className={
                depth >= 3
                  ? "-ml-5 mt-1 sm:ml-0 sm:pl-2"
                  : depth < 5
                    ? "mt-1 pl-0 sm:pl-2"
                    : "mt-1"
              }
            >
              {node.children.map((child) => (
                <CommentNode
                  key={child.id}
                  node={child}
                  depth={depth + 1}
                  postAuthorId={postAuthorId}
                  currentUserId={currentUserId}
                  isSignedIn={isSignedIn}
                  onRequireAuth={onRequireAuth}
                  commentVotes={commentVotes}
                  nowMs={nowMs}
                  onReply={onReply}
                  onVote={onVote}
                  onDelete={onDelete}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface CommentTreeProps {
  comments: ForumComment[];
  sort: ForumCommentSort;
  postAuthorId: string;
  currentUserId: string;
  isSignedIn: boolean;
  onRequireAuth: () => boolean;
  commentVotes: Record<string, VoteDirection>;
  nowMs: number;
  onReply: (parentId: string, body: string) => Promise<void>;
  onVote: (commentId: string, value: VoteDirection) => Promise<void>;
  onDelete: (commentId: string) => Promise<void>;
}

export function CommentTree({
  comments,
  sort,
  postAuthorId,
  currentUserId,
  isSignedIn,
  onRequireAuth,
  commentVotes,
  nowMs,
  onReply,
  onVote,
  onDelete,
}: CommentTreeProps) {
  const tree = useMemo(
    () => buildCommentTree(comments, sort),
    [comments, sort]
  );

  if (tree.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-stone-300 bg-stone-50/50 p-8 text-center">
        <p className="text-sm font-semibold text-slate-800">
          Še ni komentarjev
        </p>
        <p className="mt-1 text-xs text-stone-500">
          Bodi prvi/a, ki deli svoje mnenje ali pomaga z odgovorom!
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-stone-100">
      {tree.map((root) => (
        <div key={root.id} className="pb-3 first:pt-0">
          <CommentNode
            node={root}
            depth={0}
            postAuthorId={postAuthorId}
            currentUserId={currentUserId}
            isSignedIn={isSignedIn}
            onRequireAuth={onRequireAuth}
            commentVotes={commentVotes}
            nowMs={nowMs}
            onReply={onReply}
            onVote={onVote}
            onDelete={onDelete}
          />
        </div>
      ))}
    </div>
  );
}
