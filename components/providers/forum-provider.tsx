"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import {
  SEED_FORUM_COMMENTS,
  SEED_FORUM_COMMUNITIES,
  SEED_FORUM_POSTS,
} from "@/lib/forum-seed";
import { slugify } from "@/lib/constants";
import type {
  ForumComment,
  ForumCommunity,
  ForumFlair,
  ForumPost,
  ForumPostType,
  UserProfile,
  VoteDirection,
} from "@/lib/types";

export interface CreateCommunityInput {
  slug: string;
  name: string;
  description: string;
  icon: string;
  accentColor: string;
  rules: string[];
}

export interface CreateForumPostInput {
  communitySlug: string;
  title: string;
  body: string;
  postType: ForumPostType;
  flair: ForumFlair;
  linkUrl?: string;
  linkedNoteSlug?: string;
  linkedNoteTitle?: string;
  institutionSlug?: string;
  institutionShortName?: string;
}

interface ForumContextValue {
  isConvexLive: boolean;
  isLoading: boolean;
  needsForumSeed: boolean;
  seedForum: () => Promise<void>;
  communities: ForumCommunity[];
  posts: ForumPost[];
  joinedCommunitySlugs: Set<string>;
  postVotes: Record<string, VoteDirection>;
  savedPostIds: Set<string>;
  localCommentsByPostId: Record<string, ForumComment[]>;
  localCommentVotes: Record<string, VoteDirection>;
  currentUserKey: string;
  createCommunity: (input: CreateCommunityInput) => Promise<{ slug: string }>;
  toggleMembership: (communityId: string) => Promise<void>;
  createPost: (input: CreateForumPostInput) => Promise<{ slug: string }>;
  deletePost: (postId: string) => Promise<void>;
  votePost: (postId: string, value: VoteDirection) => Promise<void>;
  toggleSavePost: (postId: string) => Promise<void>;
  createComment: (
    postId: string,
    body: string,
    parentCommentId?: string
  ) => Promise<void>;
  voteComment: (commentId: string, value: VoteDirection) => Promise<void>;
  deleteComment: (commentId: string) => Promise<void>;
}

const ForumContext = createContext<ForumContextValue | null>(null);

const STORAGE_KEYS = {
  communities: "zapiski_forum_communities_v1",
  posts: "zapiski_forum_posts_v1",
  comments: "zapiski_forum_comments_v1",
  memberships: "zapiski_forum_memberships_v1",
  postVotes: "zapiski_forum_post_votes_v1",
  savedPosts: "zapiski_forum_saved_posts_v1",
  commentVotes: "zapiski_forum_comment_votes_v1",
};

const forumStorageListeners = new Set<() => void>();

function subscribeForumStorage(callback: () => void) {
  forumStorageListeners.add(callback);
  const onStorage = () => callback();
  window.addEventListener("storage", onStorage);
  return () => {
    forumStorageListeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function writeForumStorage(key: string, value: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, value);
  forumStorageListeners.forEach((cb) => cb());
}

function useLocalForumJson<T>(
  key: string,
  fallback: T
): [T, (updater: T | ((prev: T) => T)) => void] {
  const raw = useSyncExternalStore(
    subscribeForumStorage,
    () =>
      typeof window === "undefined" ? null : window.localStorage.getItem(key),
    () => null
  );

  const value = useMemo(() => {
    if (!raw) return fallback;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }, [raw, fallback]);

  const setValue = useCallback(
    (updater: T | ((prev: T) => T)) => {
      const currentRaw =
        typeof window === "undefined" ? null : window.localStorage.getItem(key);
      let current = fallback;
      if (currentRaw) {
        try {
          current = JSON.parse(currentRaw) as T;
        } catch {
          current = fallback;
        }
      }
      const next =
        typeof updater === "function"
          ? (updater as (prev: T) => T)(current)
          : updater;
      writeForumStorage(key, JSON.stringify(next));
    },
    [key, fallback]
  );

  return [value, setValue];
}

const EMPTY_STRING_ARRAY: string[] = [];
const EMPTY_VOTE_RECORD: Record<string, VoteDirection> = {};
const EMPTY_COMMENT_MAP: Record<string, ForumComment[]> = {};
const DEFAULT_LOCAL_JOINED: string[] = ["matura", "faksi", "programiranje"];

interface ForumBridgeProps {
  user: UserProfile | null;
  userKey: string;
  requireAuth: () => boolean;
  children: React.ReactNode;
}

export function LiveForumBridge({
  user,
  userKey,
  requireAuth,
  children,
}: ForumBridgeProps) {
  const [seeding, setSeeding] = useState(false);

  const rawCommunities = useQuery(api.forum.listCommunities, {});
  const rawPosts = useQuery(api.forum.listPosts, { limit: 150 });
  const userState = useQuery(
    api.forum.getUserForumState,
    user ? { userKey: user.id } : "skip"
  );

  const createCommunityMutation = useMutation(api.forum.createCommunity);
  const toggleMembershipMutation = useMutation(api.forum.toggleMembership);
  const createPostMutation = useMutation(api.forum.createPost);
  const deletePostMutation = useMutation(api.forum.deletePost);
  const votePostMutation = useMutation(api.forum.votePost);
  const toggleSavePostMutation = useMutation(api.forum.toggleSavePost);
  const createCommentMutation = useMutation(api.forum.createComment);
  const voteCommentMutation = useMutation(api.forum.voteComment);
  const deleteCommentMutation = useMutation(api.forum.deleteComment);
  const seedForumMutation = useMutation(api.forum.seedForumData);

  const isLoading = rawCommunities === undefined || rawPosts === undefined;

  const communities: ForumCommunity[] = useMemo(
    () =>
      (rawCommunities ?? []).map((c) => ({
        id: String(c._id),
        slug: c.slug,
        name: c.name,
        description: c.description,
        icon: c.icon,
        accentColor: c.accentColor,
        rules: c.rules,
        membersCount: c.membersCount,
        postsCount: c.postsCount,
        createdBy: c.createdBy,
        createdAt: c.createdAt,
      })),
    [rawCommunities]
  );

  const posts: ForumPost[] = useMemo(
    () =>
      (rawPosts ?? []).map((p) => ({
        id: String(p._id),
        slug: p.slug,
        communityId: String(p.communityId),
        communitySlug: p.communitySlug,
        communityName: p.communityName,
        title: p.title,
        body: p.body,
        postType: p.postType,
        flair: p.flair,
        linkUrl: p.linkUrl,
        linkedNoteSlug: p.linkedNoteSlug,
        linkedNoteTitle: p.linkedNoteTitle,
        institutionSlug: p.institutionSlug,
        institutionShortName: p.institutionShortName,
        authorId: p.authorId,
        authorName: p.authorName,
        authorUsername: p.authorUsername,
        upvotesCount: p.upvotesCount,
        downvotesCount: p.downvotesCount,
        score: p.score,
        commentsCount: p.commentsCount,
        isPinned: p.isPinned,
        status: p.status,
        createdAt: p.createdAt,
      })),
    [rawPosts]
  );

  const joinedCommunitySlugs = useMemo(
    () => new Set(userState?.joinedCommunitySlugs ?? []),
    [userState]
  );

  const postVotes = useMemo(() => {
    const map: Record<string, VoteDirection> = {};
    for (const v of userState?.postVotes ?? []) {
      map[String(v.postId)] = v.value;
    }
    return map;
  }, [userState]);

  const savedPostIds = useMemo(
    () => new Set((userState?.savedPostIds ?? []).map(String)),
    [userState]
  );

  const needsForumSeed = !isLoading && communities.length === 0 && !seeding;

  const seedForum = useCallback(async () => {
    setSeeding(true);
    try {
      await seedForumMutation({});
    } finally {
      setSeeding(false);
    }
  }, [seedForumMutation]);

  const createCommunity = useCallback(
    async (input: CreateCommunityInput) => {
      if (!user) {
        requireAuth();
        throw new Error("Za ustvarjanje skupnosti se moraš prijaviti.");
      }
      const res = await createCommunityMutation({
        slug: slugify(input.slug || input.name),
        name: input.name,
        description: input.description,
        icon: input.icon,
        accentColor: input.accentColor,
        rules: input.rules,
        userKey: user.id,
      });
      return { slug: res.slug };
    },
    [createCommunityMutation, user, requireAuth]
  );

  const toggleMembership = useCallback(
    async (communityId: string) => {
      if (!user) {
        requireAuth();
        return;
      }
      await toggleMembershipMutation({
        communityId: communityId as Id<"forumCommunities">,
        userKey: user.id,
      });
    },
    [toggleMembershipMutation, user, requireAuth]
  );

  const createPost = useCallback(
    async (input: CreateForumPostInput) => {
      if (!user) {
        requireAuth();
        throw new Error("Za objavo na forumu se moraš prijaviti.");
      }
      const res = await createPostMutation({
        slug: slugify(input.title),
        communitySlug: input.communitySlug,
        title: input.title,
        body: input.body,
        postType: input.postType,
        flair: input.flair,
        linkUrl: input.linkUrl,
        linkedNoteSlug: input.linkedNoteSlug,
        linkedNoteTitle: input.linkedNoteTitle,
        institutionSlug: input.institutionSlug,
        institutionShortName: input.institutionShortName,
        authorId: user.id,
        authorName: user.displayName,
        authorUsername: user.username,
        voterKey: user.id,
      });
      return { slug: res.slug };
    },
    [createPostMutation, user, requireAuth]
  );

  const deletePost = useCallback(
    async (postId: string) => {
      if (!user) {
        requireAuth();
        return;
      }
      await deletePostMutation({
        postId: postId as Id<"forumPosts">,
        requesterId: user.id,
      });
    },
    [deletePostMutation, user, requireAuth]
  );

  const votePost = useCallback(
    async (postId: string, value: VoteDirection) => {
      if (!user) {
        requireAuth();
        return;
      }
      await votePostMutation({
        postId: postId as Id<"forumPosts">,
        voterKey: user.id,
        value,
      });
    },
    [votePostMutation, user, requireAuth]
  );

  const toggleSavePost = useCallback(
    async (postId: string) => {
      if (!user) {
        requireAuth();
        return;
      }
      await toggleSavePostMutation({
        postId: postId as Id<"forumPosts">,
        userKey: user.id,
      });
    },
    [toggleSavePostMutation, user, requireAuth]
  );

  const createComment = useCallback(
    async (postId: string, body: string, parentCommentId?: string) => {
      if (!user) {
        requireAuth();
        throw new Error("Za komentiranje se moraš prijaviti.");
      }
      await createCommentMutation({
        postId: postId as Id<"forumPosts">,
        parentCommentId: parentCommentId
          ? (parentCommentId as Id<"forumComments">)
          : undefined,
        authorId: user.id,
        authorName: user.displayName,
        authorUsername: user.username,
        voterKey: user.id,
        body,
      });
    },
    [createCommentMutation, user, requireAuth]
  );

  const voteComment = useCallback(
    async (commentId: string, value: VoteDirection) => {
      if (!user) {
        requireAuth();
        return;
      }
      await voteCommentMutation({
        commentId: commentId as Id<"forumComments">,
        voterKey: user.id,
        value,
      });
    },
    [voteCommentMutation, user, requireAuth]
  );

  const deleteComment = useCallback(
    async (commentId: string) => {
      if (!user) {
        requireAuth();
        return;
      }
      await deleteCommentMutation({
        commentId: commentId as Id<"forumComments">,
        requesterId: user.id,
      });
    },
    [deleteCommentMutation, user, requireAuth]
  );

  const value: ForumContextValue = {
    isConvexLive: true,
    isLoading,
    needsForumSeed,
    seedForum,
    communities,
    posts,
    joinedCommunitySlugs,
    postVotes,
    savedPostIds,
    localCommentsByPostId: EMPTY_COMMENT_MAP,
    localCommentVotes: EMPTY_VOTE_RECORD,
    currentUserKey: userKey,
    createCommunity,
    toggleMembership,
    createPost,
    deletePost,
    votePost,
    toggleSavePost,
    createComment,
    voteComment,
    deleteComment,
  };

  return (
    <ForumContext.Provider value={value}>{children}</ForumContext.Provider>
  );
}

export function LocalForumBridge({
  user,
  userKey,
  requireAuth,
  children,
}: ForumBridgeProps) {
  const [communities, setCommunities] = useLocalForumJson<ForumCommunity[]>(
    STORAGE_KEYS.communities,
    SEED_FORUM_COMMUNITIES
  );
  const [posts, setPosts] = useLocalForumJson<ForumPost[]>(
    STORAGE_KEYS.posts,
    SEED_FORUM_POSTS
  );
  const [comments, setComments] = useLocalForumJson<ForumComment[]>(
    STORAGE_KEYS.comments,
    SEED_FORUM_COMMENTS
  );
  const [joinedSlugs, setJoinedSlugs] = useLocalForumJson<string[]>(
    STORAGE_KEYS.memberships,
    DEFAULT_LOCAL_JOINED
  );
  const [postVotes, setPostVotes] = useLocalForumJson<
    Record<string, VoteDirection>
  >(STORAGE_KEYS.postVotes, EMPTY_VOTE_RECORD);
  const [savedIds, setSavedIds] = useLocalForumJson<string[]>(
    STORAGE_KEYS.savedPosts,
    EMPTY_STRING_ARRAY
  );
  const [commentVotes, setCommentVotes] = useLocalForumJson<
    Record<string, VoteDirection>
  >(STORAGE_KEYS.commentVotes, EMPTY_VOTE_RECORD);

  const localCommentsByPostId = useMemo(() => {
    const map: Record<string, ForumComment[]> = {};
    for (const c of comments) {
      if (!map[c.postId]) map[c.postId] = [];
      map[c.postId].push(c);
    }
    return map;
  }, [comments]);

  const publishedPosts = useMemo(
    () => posts.filter((p) => p.status === "published"),
    [posts]
  );

  const createCommunity = useCallback(
    async (input: CreateCommunityInput) => {
      if (!user) {
        requireAuth();
        throw new Error("Za ustvarjanje skupnosti se moraš prijaviti.");
      }
      const cleanSlug = slugify(input.slug || input.name).slice(0, 32);
      if (cleanSlug.length < 2) {
        throw new Error("Ime skupnosti mora imeti vsaj 2 znaka.");
      }
      if (communities.some((c) => c.slug === cleanSlug)) {
        throw new Error(`Skupnost z/${cleanSlug} že obstaja.`);
      }
      const created: ForumCommunity = {
        id: `fc-${Date.now()}`,
        slug: cleanSlug,
        name: input.name.trim(),
        description: input.description.trim(),
        icon: input.icon,
        accentColor: input.accentColor,
        rules: input.rules.map((r) => r.trim()).filter(Boolean),
        membersCount: 1,
        postsCount: 0,
        createdBy: user.id,
        createdAt: Date.now(),
      };
      setCommunities((prev) => [created, ...prev]);
      setJoinedSlugs((prev) =>
        prev.includes(cleanSlug) ? prev : [...prev, cleanSlug]
      );
      return { slug: cleanSlug };
    },
    [communities, setCommunities, setJoinedSlugs, user, requireAuth]
  );

  const toggleMembership = useCallback(
    async (communityId: string) => {
      if (!user) {
        requireAuth();
        return;
      }
      const target = communities.find((c) => c.id === communityId);
      if (!target) return;
      const isJoined = joinedSlugs.includes(target.slug);
      setJoinedSlugs((prev) =>
        isJoined
          ? prev.filter((s) => s !== target.slug)
          : [...prev, target.slug]
      );
      setCommunities((prev) =>
        prev.map((c) =>
          c.id === communityId
            ? {
                ...c,
                membersCount: Math.max(0, c.membersCount + (isJoined ? -1 : 1)),
              }
            : c
        )
      );
    },
    [communities, joinedSlugs, setCommunities, setJoinedSlugs, user, requireAuth]
  );

  const createPost = useCallback(
    async (input: CreateForumPostInput) => {
      if (!user) {
        requireAuth();
        throw new Error("Za objavo na forumu se moraš prijaviti.");
      }
      const community = communities.find((c) => c.slug === input.communitySlug);
      if (!community) throw new Error("Izbrana skupnost ne obstaja.");
      const baseSlug = slugify(input.title) || "objava";
      const slug = posts.some((p) => p.slug === baseSlug)
        ? `${baseSlug}-${Date.now().toString(36).slice(-3)}`
        : baseSlug;
      const newId = `fp-${Date.now()}`;
      const newPost: ForumPost = {
        id: newId,
        slug,
        communityId: community.id,
        communitySlug: community.slug,
        communityName: community.name,
        title: input.title.trim(),
        body: input.body.trim(),
        postType: input.postType,
        flair: input.flair,
        linkUrl: input.linkUrl?.trim() || undefined,
        linkedNoteSlug: input.linkedNoteSlug?.trim() || undefined,
        linkedNoteTitle: input.linkedNoteTitle?.trim() || undefined,
        institutionSlug: input.institutionSlug?.trim() || undefined,
        institutionShortName: input.institutionShortName?.trim() || undefined,
        authorId: user.id,
        authorName: user.displayName,
        authorUsername: user.username,
        upvotesCount: 1,
        downvotesCount: 0,
        score: 1,
        commentsCount: 0,
        isPinned: false,
        status: "published",
        createdAt: Date.now(),
      };
      setPosts((prev) => [newPost, ...prev]);
      setPostVotes((prev) => ({ ...prev, [newId]: 1 }));
      setCommunities((prev) =>
        prev.map((c) =>
          c.id === community.id ? { ...c, postsCount: c.postsCount + 1 } : c
        )
      );
      return { slug };
    },
    [communities, posts, setCommunities, setPosts, setPostVotes, user, requireAuth]
  );

  const deletePost = useCallback(
    async (postId: string) => {
      if (!user) {
        requireAuth();
        return;
      }
      const target = posts.find((p) => p.id === postId);
      if (!target || target.authorId !== user.id) return;
      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, status: "removed" } : p))
      );
      setCommunities((prev) =>
        prev.map((c) =>
          c.id === target.communityId
            ? { ...c, postsCount: Math.max(0, c.postsCount - 1) }
            : c
        )
      );
    },
    [posts, setCommunities, setPosts, user, requireAuth]
  );

  const votePost = useCallback(
    async (postId: string, value: VoteDirection) => {
      if (!user) {
        requireAuth();
        return;
      }
      const prevVote = postVotes[postId];
      setPostVotes((prev) => {
        const next = { ...prev };
        if (prevVote === value) {
          delete next[postId];
        } else {
          next[postId] = value;
        }
        return next;
      });
      setPosts((prev) =>
        prev.map((p) => {
          if (p.id !== postId) return p;
          let upvotes = p.upvotesCount;
          let downvotes = p.downvotesCount;
          if (prevVote === value) {
            if (value === 1) upvotes = Math.max(0, upvotes - 1);
            else downvotes = Math.max(0, downvotes - 1);
          } else if (prevVote) {
            if (value === 1) {
              downvotes = Math.max(0, downvotes - 1);
              upvotes += 1;
            } else {
              upvotes = Math.max(0, upvotes - 1);
              downvotes += 1;
            }
          } else {
            if (value === 1) upvotes += 1;
            else downvotes += 1;
          }
          return {
            ...p,
            upvotesCount: upvotes,
            downvotesCount: downvotes,
            score: upvotes - downvotes,
          };
        })
      );
    },
    [postVotes, setPosts, setPostVotes, user, requireAuth]
  );

  const toggleSavePost = useCallback(
    async (postId: string) => {
      if (!user) {
        requireAuth();
        return;
      }
      setSavedIds((prev) =>
        prev.includes(postId)
          ? prev.filter((id) => id !== postId)
          : [...prev, postId]
      );
    },
    [setSavedIds, user, requireAuth]
  );

  const createComment = useCallback(
    async (postId: string, body: string, parentCommentId?: string) => {
      if (!user) {
        requireAuth();
        throw new Error("Za komentiranje se moraš prijaviti.");
      }
      const trimmed = body.trim();
      if (trimmed.length < 2) return;
      const newId = `fcom-${Date.now()}`;
      const newComment: ForumComment = {
        id: newId,
        postId,
        parentCommentId,
        authorId: user.id,
        authorName: user.displayName,
        authorUsername: user.username,
        body: trimmed,
        upvotesCount: 1,
        downvotesCount: 0,
        score: 1,
        isDeleted: false,
        createdAt: Date.now(),
      };
      setComments((prev) => [...prev, newComment]);
      setCommentVotes((prev) => ({ ...prev, [newId]: 1 }));
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId ? { ...p, commentsCount: p.commentsCount + 1 } : p
        )
      );
    },
    [setComments, setCommentVotes, setPosts, user, requireAuth]
  );

  const voteComment = useCallback(
    async (commentId: string, value: VoteDirection) => {
      if (!user) {
        requireAuth();
        return;
      }
      const prevVote = commentVotes[commentId];
      setCommentVotes((prev) => {
        const next = { ...prev };
        if (prevVote === value) {
          delete next[commentId];
        } else {
          next[commentId] = value;
        }
        return next;
      });
      setComments((prev) =>
        prev.map((c) => {
          if (c.id !== commentId) return c;
          let upvotes = c.upvotesCount;
          let downvotes = c.downvotesCount;
          if (prevVote === value) {
            if (value === 1) upvotes = Math.max(0, upvotes - 1);
            else downvotes = Math.max(0, downvotes - 1);
          } else if (prevVote) {
            if (value === 1) {
              downvotes = Math.max(0, downvotes - 1);
              upvotes += 1;
            } else {
              upvotes = Math.max(0, upvotes - 1);
              downvotes += 1;
            }
          } else {
            if (value === 1) upvotes += 1;
            else downvotes += 1;
          }
          return {
            ...c,
            upvotesCount: upvotes,
            downvotesCount: downvotes,
            score: upvotes - downvotes,
          };
        })
      );
    },
    [commentVotes, setComments, setCommentVotes, user, requireAuth]
  );

  const deleteComment = useCallback(
    async (commentId: string) => {
      if (!user) {
        requireAuth();
        return;
      }
      setComments((prev) =>
        prev.map((c) =>
          c.id === commentId && c.authorId === user.id
            ? { ...c, body: "[izbrisano]", isDeleted: true }
            : c
        )
      );
    },
    [setComments, user, requireAuth]
  );

  const value: ForumContextValue = {
    isConvexLive: false,
    isLoading: false,
    needsForumSeed: false,
    seedForum: async () => {},
    communities,
    posts: publishedPosts,
    joinedCommunitySlugs: user ? new Set(joinedSlugs) : new Set(),
    postVotes: user ? postVotes : EMPTY_VOTE_RECORD,
    savedPostIds: user ? new Set(savedIds) : new Set(),
    localCommentsByPostId,
    localCommentVotes: user ? commentVotes : EMPTY_VOTE_RECORD,
    currentUserKey: user?.id ?? userKey,
    createCommunity,
    toggleMembership,
    createPost,
    deletePost,
    votePost,
    toggleSavePost,
    createComment,
    voteComment,
    deleteComment,
  };

  return (
    <ForumContext.Provider value={value}>{children}</ForumContext.Provider>
  );
}

export function useForum() {
  const ctx = useContext(ForumContext);
  if (!ctx) {
    throw new Error("useForum mora biti uporabljen znotraj ZapiskiProvider.");
  }
  return ctx;
}

/**
 * Live-only hook for post comments & per-comment votes (called only when isConvexLive is true).
 */
export function useLiveForumPostComments(
  postId: string | undefined,
  signedInUserId?: string
) {
  const rawComments = useQuery(
    api.forum.listCommentsByPost,
    postId ? { postId: postId as Id<"forumPosts"> } : "skip"
  );
  const rawVotes = useQuery(
    api.forum.getUserCommentVotesByPost,
    postId && signedInUserId
      ? { postId: postId as Id<"forumPosts">, userKey: signedInUserId }
      : "skip"
  );

  const comments: ForumComment[] = useMemo(
    () =>
      (rawComments ?? []).map((c) => ({
        id: String(c._id),
        postId: String(c.postId),
        parentCommentId: c.parentCommentId
          ? String(c.parentCommentId)
          : undefined,
        authorId: c.authorId,
        authorName: c.authorName,
        authorUsername: c.authorUsername,
        body: c.body,
        upvotesCount: c.upvotesCount,
        downvotesCount: c.downvotesCount,
        score: c.score,
        isDeleted: c.isDeleted,
        createdAt: c.createdAt,
      })),
    [rawComments]
  );

  const commentVotes = useMemo(() => {
    const map: Record<string, VoteDirection> = {};
    for (const v of rawVotes ?? []) {
      map[String(v.commentId)] = v.value;
    }
    return map;
  }, [rawVotes]);

  return {
    comments,
    commentVotes,
    isLoading: rawComments === undefined,
  };
}
