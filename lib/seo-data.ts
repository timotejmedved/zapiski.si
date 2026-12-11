import { cacheLife } from "next/cache";
import { fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { SEED_INSTITUTIONS, SEED_NOTES } from "@/lib/seed-data";
import {
  SEED_FORUM_COMMENTS,
  SEED_FORUM_COMMUNITIES,
  SEED_FORUM_POSTS,
} from "@/lib/forum-seed";
import type {
  ForumComment,
  ForumCommunity,
  ForumPost,
  Institution,
  NoteItem,
} from "@/lib/types";

function getConvexUrl(): string | null {
  const url = process.env.NEXT_PUBLIC_CONVEX_URL?.trim();
  return url && url.length > 0 ? url : null;
}

export async function getNoteForSeo(slug: string): Promise<NoteItem | null> {
  "use cache";
  cacheLife("hours");

  const convexUrl = getConvexUrl();
  if (convexUrl) {
    try {
      const doc = await fetchQuery(
        api.notes.getBySlug,
        { slug },
        { url: convexUrl }
      );
      if (doc) {
        return {
          id: String(doc._id),
          slug: doc.slug,
          title: doc.title,
          description: doc.description,
          level: doc.level,
          category: doc.category,
          institutionSlug: doc.institutionSlug,
          institutionName: doc.institutionName,
          institutionShortName: doc.institutionShortName,
          subjectSlug: doc.subjectSlug,
          subjectName: doc.subjectName,
          yearLevel: doc.yearLevel,
          academicYear: doc.academicYear,
          authorId: doc.authorId,
          authorName: doc.authorName,
          authorUsername: doc.authorUsername,
          fileType: doc.fileType,
          fileName: doc.fileName,
          fileSizeBytes: doc.fileSizeBytes,
          pageCount: doc.pageCount,
          fileUrl: doc.fileUrl,
          previewMarkdown: doc.previewMarkdown,
          extractedText: doc.extractedText,
          upvotesCount: doc.upvotesCount,
          downloadsCount: doc.downloadsCount,
          commentsCount: doc.commentsCount,
          status: doc.status,
          createdAt: doc.createdAt,
        };
      }
    } catch {
      // Fallback to static seed data below
    }
  }

  return SEED_NOTES.find((n) => n.slug === slug) ?? null;
}

export async function getInstitutionForSeo(
  slug: string
): Promise<Institution | null> {
  "use cache";
  cacheLife("days");

  const convexUrl = getConvexUrl();
  if (convexUrl) {
    try {
      const doc = await fetchQuery(
        api.institutions.getBySlug,
        { slug },
        { url: convexUrl }
      );
      if (doc) {
        return {
          id: String(doc._id),
          slug: doc.slug,
          name: doc.name,
          shortName: doc.shortName,
          type: doc.type,
          parentName: doc.parentName,
          city: doc.city,
          region: doc.region,
          address: doc.address,
          latitude: doc.latitude,
          longitude: doc.longitude,
          notesCount: doc.notesCount,
        };
      }
    } catch {
      // Fallback to static seed data below
    }
  }

  return SEED_INSTITUTIONS.find((i) => i.slug === slug) ?? null;
}

export async function getForumCommunityForSeo(
  slug: string
): Promise<ForumCommunity | null> {
  "use cache";
  cacheLife("hours");

  const convexUrl = getConvexUrl();
  if (convexUrl) {
    try {
      const communities = await fetchQuery(
        api.forum.listCommunities,
        {},
        { url: convexUrl }
      );
      const match = communities.find((c) => c.slug === slug);
      if (match) {
        return {
          id: String(match._id),
          slug: match.slug,
          name: match.name,
          description: match.description,
          icon: match.icon,
          accentColor: match.accentColor,
          rules: match.rules,
          membersCount: match.membersCount,
          postsCount: match.postsCount,
          createdBy: match.createdBy,
          createdAt: match.createdAt,
        };
      }
    } catch {
      // Fallback to static seed data below
    }
  }

  return SEED_FORUM_COMMUNITIES.find((c) => c.slug === slug) ?? null;
}

export async function getForumPostForSeo(slug: string): Promise<{
  post: ForumPost;
  comments: ForumComment[];
} | null> {
  "use cache";
  cacheLife("hours");

  const convexUrl = getConvexUrl();
  if (convexUrl) {
    try {
      const doc = await fetchQuery(
        api.forum.getPostBySlug,
        { slug },
        { url: convexUrl }
      );
      if (doc) {
        const commentDocs = await fetchQuery(
          api.forum.listCommentsByPost,
          { postId: doc._id },
          { url: convexUrl }
        );
        return {
          post: {
            id: String(doc._id),
            slug: doc.slug,
            communityId: String(doc.communityId),
            communitySlug: doc.communitySlug,
            communityName: doc.communityName,
            title: doc.title,
            body: doc.body,
            postType: doc.postType,
            flair: doc.flair,
            linkUrl: doc.linkUrl,
            linkedNoteSlug: doc.linkedNoteSlug,
            linkedNoteTitle: doc.linkedNoteTitle,
            institutionSlug: doc.institutionSlug,
            institutionShortName: doc.institutionShortName,
            authorId: doc.authorId,
            authorName: doc.authorName,
            authorUsername: doc.authorUsername,
            upvotesCount: doc.upvotesCount,
            downvotesCount: doc.downvotesCount,
            score: doc.score,
            commentsCount: doc.commentsCount,
            isPinned: doc.isPinned,
            status: doc.status,
            createdAt: doc.createdAt,
          },
          comments: commentDocs.map((c) => ({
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
        };
      }
    } catch {
      // Fallback to static seed data below
    }
  }

  const seedPost = SEED_FORUM_POSTS.find((p) => p.slug === slug);
  if (!seedPost) return null;
  const seedComments = SEED_FORUM_COMMENTS.filter(
    (c) => c.postId === seedPost.id
  );
  return { post: seedPost, comments: seedComments };
}

export interface SitemapDynamicData {
  institutions: Array<{ slug: string }>;
  notes: Array<{ slug: string; createdAt: number }>;
  forumCommunities: Array<{ slug: string; createdAt: number }>;
  forumPosts: Array<{ slug: string; createdAt: number }>;
}

export async function getSitemapDynamicData(): Promise<SitemapDynamicData> {
  "use cache";
  cacheLife("hours");

  const institutionMap = new Map<string, { slug: string }>();
  for (const inst of SEED_INSTITUTIONS) {
    institutionMap.set(inst.slug, { slug: inst.slug });
  }

  const noteMap = new Map<string, { slug: string; createdAt: number }>();
  for (const note of SEED_NOTES) {
    noteMap.set(note.slug, { slug: note.slug, createdAt: note.createdAt });
  }

  const communityMap = new Map<string, { slug: string; createdAt: number }>();
  for (const c of SEED_FORUM_COMMUNITIES) {
    communityMap.set(c.slug, { slug: c.slug, createdAt: c.createdAt });
  }

  const postMap = new Map<string, { slug: string; createdAt: number }>();
  for (const p of SEED_FORUM_POSTS) {
    postMap.set(p.slug, { slug: p.slug, createdAt: p.createdAt });
  }

  const convexUrl = getConvexUrl();
  if (convexUrl) {
    const [liveInstitutions, liveNotes, liveCommunities, livePosts] =
      await Promise.allSettled([
        fetchQuery(api.institutions.list, {}, { url: convexUrl }),
        fetchQuery(api.notes.list, { limit: 1000 }, { url: convexUrl }),
        fetchQuery(api.forum.listCommunities, {}, { url: convexUrl }),
        fetchQuery(api.forum.listPosts, { limit: 200 }, { url: convexUrl }),
      ]);

    if (liveInstitutions.status === "fulfilled") {
      for (const inst of liveInstitutions.value) {
        institutionMap.set(inst.slug, { slug: inst.slug });
      }
    }
    if (liveNotes.status === "fulfilled") {
      for (const note of liveNotes.value) {
        noteMap.set(note.slug, { slug: note.slug, createdAt: note.createdAt });
      }
    }
    if (liveCommunities.status === "fulfilled") {
      for (const c of liveCommunities.value) {
        communityMap.set(c.slug, { slug: c.slug, createdAt: c.createdAt });
      }
    }
    if (livePosts.status === "fulfilled") {
      for (const p of livePosts.value) {
        postMap.set(p.slug, { slug: p.slug, createdAt: p.createdAt });
      }
    }
  }

  return {
    institutions: Array.from(institutionMap.values()),
    notes: Array.from(noteMap.values()),
    forumCommunities: Array.from(communityMap.values()),
    forumPosts: Array.from(postMap.values()),
  };
}
