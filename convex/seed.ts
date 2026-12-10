import { v } from "convex/values";
import { internalMutation, mutation } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import { educationLevelValidator } from "./schema";
import { SEED_COMMENTS, SEED_INSTITUTIONS, SEED_NOTES, SEED_SUBJECTS } from "../lib/seed-data";
import {
  SEED_FORUM_COMMUNITIES,
  SEED_FORUM_COMMENTS,
  SEED_FORUM_POSTS,
} from "../lib/forum-seed";

export const syncSlovenianInstitutions = internalMutation({
  args: {},
  handler: async (ctx) => {
    let inserted = 0;
    let updated = 0;
    for (const inst of SEED_INSTITUTIONS) {
      const existing = await ctx.db
        .query("institutions")
        .withIndex("by_slug", (q) => q.eq("slug", inst.slug))
        .unique();

      const payload = {
        slug: inst.slug,
        name: inst.name,
        shortName: inst.shortName,
        type: inst.type,
        parentName: inst.parentName,
        city: inst.city,
        region: inst.region,
        address: inst.address,
        latitude: inst.latitude,
        longitude: inst.longitude,
      };

      if (existing) {
        await ctx.db.patch(existing._id, payload);
        updated++;
      } else {
        await ctx.db.insert("institutions", payload);
        inserted++;
      }
    }

    return {
      inserted,
      updated,
      totalProcessed: SEED_INSTITUTIONS.length,
    };
  },
});

export const syncSlovenianSubjects = internalMutation({
  args: {},
  handler: async (ctx) => {
    let inserted = 0;
    let updated = 0;
    for (const subject of SEED_SUBJECTS) {
      const existing = await ctx.db
        .query("subjects")
        .withIndex("by_slug", (q) => q.eq("slug", subject.slug))
        .unique();

      const payload = {
        slug: subject.slug,
        name: subject.name,
        level: subject.level,
        institutionSlug: subject.institutionSlug,
        category: subject.category,
      };

      if (existing) {
        await ctx.db.patch(existing._id, payload);
        updated++;
      } else {
        await ctx.db.insert("subjects", payload);
        inserted++;
      }
    }
    return { inserted, updated, totalProcessed: SEED_SUBJECTS.length };
  },
});

export const upsertProgramsBatch = internalMutation({
  args: {
    items: v.array(
      v.object({
        slug: v.string(),
        name: v.string(),
        level: educationLevelValidator,
        institutionSlug: v.string(),
        degreeType: v.optional(v.string()),
        durationYears: v.optional(v.number()),
        subjectSlugs: v.optional(v.array(v.string())),
      })
    ),
  },
  handler: async (ctx, args) => {
    let inserted = 0;
    let updated = 0;
    for (const item of args.items) {
      const existing = await ctx.db
        .query("programs")
        .withIndex("by_slug", (q) => q.eq("slug", item.slug))
        .unique();

      if (existing) {
        await ctx.db.patch(existing._id, item);
        updated++;
      } else {
        await ctx.db.insert("programs", item);
        inserted++;
      }
    }
    return { inserted, updated, totalProcessed: args.items.length };
  },
});

export const seedInitialData = mutation({
  args: {},
  handler: async (ctx) => {
    const existingInstitutions = await ctx.db.query("institutions").take(1);
    let insertedInstitutions = 0;
    if (existingInstitutions.length === 0) {
      for (const inst of SEED_INSTITUTIONS) {
        await ctx.db.insert("institutions", {
          slug: inst.slug,
          name: inst.name,
          shortName: inst.shortName,
          type: inst.type,
          parentName: inst.parentName,
          city: inst.city,
          region: inst.region,
          address: inst.address,
          latitude: inst.latitude,
          longitude: inst.longitude,
        });
        insertedInstitutions++;
      }
    }

    const existingSubjects = await ctx.db.query("subjects").take(1);
    let insertedSubjects = 0;
    if (existingSubjects.length === 0) {
      for (const subject of SEED_SUBJECTS) {
        await ctx.db.insert("subjects", {
          slug: subject.slug,
          name: subject.name,
          level: subject.level,
          institutionSlug: subject.institutionSlug,
          category: subject.category,
        });
        insertedSubjects++;
      }
    }

    const existingNotes = await ctx.db.query("notes").take(1);
    let insertedNotes = 0;
    let insertedComments = 0;
    if (existingNotes.length === 0) {
      const seedIdToConvexId = new Map<string, string>();
      for (const note of SEED_NOTES) {
        const searchCorpus = [
          note.title,
          note.description,
          note.institutionName,
          note.institutionShortName,
          note.subjectName,
          note.yearLevel,
          note.extractedText,
        ]
          .join(" ")
          .toLowerCase();

        const convexNoteId = await ctx.db.insert("notes", {
          slug: note.slug,
          title: note.title,
          description: note.description,
          level: note.level,
          category: note.category,
          institutionSlug: note.institutionSlug,
          institutionName: note.institutionName,
          institutionShortName: note.institutionShortName,
          subjectSlug: note.subjectSlug,
          subjectName: note.subjectName,
          yearLevel: note.yearLevel,
          academicYear: note.academicYear,
          authorId: note.authorId,
          authorName: note.authorName,
          authorUsername: note.authorUsername,
          fileType: note.fileType,
          fileName: note.fileName,
          fileSizeBytes: note.fileSizeBytes,
          pageCount: note.pageCount,
          previewMarkdown: note.previewMarkdown,
          extractedText: note.extractedText,
          searchCorpus,
          upvotesCount: note.upvotesCount,
          downloadsCount: note.downloadsCount,
          commentsCount: note.commentsCount,
          status: note.status,
          createdAt: note.createdAt,
        });
        seedIdToConvexId.set(note.id, convexNoteId);
        insertedNotes++;

        const matchingComments = SEED_COMMENTS.filter((c) => c.noteId === note.id);
        for (const comment of matchingComments) {
          await ctx.db.insert("noteComments", {
            noteId: convexNoteId,
            authorId: comment.authorId,
            authorName: comment.authorName,
            authorUsername: comment.authorUsername,
            body: comment.body,
            createdAt: comment.createdAt,
          });
          insertedComments++;
        }
      }
    }

    const existingForumCommunities = await ctx.db
      .query("forumCommunities")
      .take(1);
    let insertedForumCommunities = 0;
    let insertedForumPosts = 0;
    let insertedForumComments = 0;

    if (existingForumCommunities.length === 0) {
      const communityIdMap = new Map<string, Id<"forumCommunities">>();
      for (const c of SEED_FORUM_COMMUNITIES) {
        const id = await ctx.db.insert("forumCommunities", {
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
        });
        communityIdMap.set(c.id, id);
        insertedForumCommunities++;
      }

      const postIdMap = new Map<string, Id<"forumPosts">>();
      for (const p of SEED_FORUM_POSTS) {
        const communityId = communityIdMap.get(p.communityId);
        if (!communityId) continue;

        const searchCorpus = [
          p.title,
          p.body,
          p.communityName,
          p.communitySlug,
          p.linkedNoteTitle ?? "",
          p.institutionShortName ?? "",
          p.authorName,
        ]
          .join(" ")
          .toLowerCase();

        const postId = await ctx.db.insert("forumPosts", {
          slug: p.slug,
          communityId,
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
          searchCorpus,
          createdAt: p.createdAt,
        });
        postIdMap.set(p.id, postId);
        insertedForumPosts++;
      }

      const commentIdMap = new Map<string, Id<"forumComments">>();
      for (const com of SEED_FORUM_COMMENTS) {
        const postId = postIdMap.get(com.postId);
        if (!postId) continue;
        const parentCommentId = com.parentCommentId
          ? commentIdMap.get(com.parentCommentId)
          : undefined;

        const commentId = await ctx.db.insert("forumComments", {
          postId,
          parentCommentId,
          authorId: com.authorId,
          authorName: com.authorName,
          authorUsername: com.authorUsername,
          body: com.body,
          upvotesCount: com.upvotesCount,
          downvotesCount: com.downvotesCount,
          score: com.score,
          isDeleted: com.isDeleted,
          createdAt: com.createdAt,
        });
        commentIdMap.set(com.id, commentId);
        insertedForumComments++;
      }
    }

    return {
      insertedInstitutions,
      insertedSubjects,
      insertedNotes,
      insertedComments,
      insertedForumCommunities,
      insertedForumPosts,
      insertedForumComments,
    };
  },
});
