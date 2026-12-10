import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { educationLevelValidator, noteCategoryValidator } from "./schema";

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});

export const list = query({
  args: {
    query: v.optional(v.string()),
    level: v.optional(educationLevelValidator),
    institutionSlug: v.optional(v.string()),
    subjectSlug: v.optional(v.string()),
    category: v.optional(noteCategoryValidator),
    yearLevel: v.optional(v.string()),
    sort: v.optional(
      v.union(v.literal("popular"), v.literal("newest"), v.literal("downloads"))
    ),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const trimmed = args.query?.trim();
    let docs;

    if (trimmed) {
      docs = await ctx.db
        .query("notes")
        .withSearchIndex("search_notes", (q) => {
          let builder = q.search("searchCorpus", trimmed).eq("status", "published");
          if (args.level) builder = builder.eq("level", args.level);
          if (args.institutionSlug)
            builder = builder.eq("institutionSlug", args.institutionSlug);
          if (args.subjectSlug)
            builder = builder.eq("subjectSlug", args.subjectSlug);
          if (args.category) builder = builder.eq("category", args.category);
          return builder;
        })
        .take(args.limit ?? 60);
    } else {
      docs = await ctx.db
        .query("notes")
        .withIndex("by_status_created", (q) => q.eq("status", "published"))
        .order("desc")
        .collect();

      docs = docs.filter((doc) => {
        if (args.level && doc.level !== args.level) return false;
        if (args.institutionSlug && doc.institutionSlug !== args.institutionSlug)
          return false;
        if (args.subjectSlug && doc.subjectSlug !== args.subjectSlug) return false;
        if (args.category && doc.category !== args.category) return false;
        if (args.yearLevel && doc.yearLevel !== args.yearLevel) return false;
        return true;
      });
    }

    if (args.yearLevel && trimmed) {
      docs = docs.filter((doc) => doc.yearLevel === args.yearLevel);
    }

    const sort = args.sort ?? "popular";
    if (!trimmed) {
      docs.sort((a, b) => {
        if (sort === "newest") return b.createdAt - a.createdAt;
        if (sort === "downloads") return b.downloadsCount - a.downloadsCount;
        return b.upvotesCount - a.upvotesCount;
      });
    }

    const sliced = args.limit ? docs.slice(0, args.limit) : docs;

    return sliced.map((doc) => ({
      ...doc,
      id: doc._id,
      previewMarkdown: "",
      extractedText: "",
      fileUrl: undefined as string | undefined,
    }));
  },
});

export const getBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const doc = await ctx.db
      .query("notes")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();
    if (!doc || doc.status === "removed") return null;

    const fileUrl = doc.storageId
      ? (await ctx.storage.getUrl(doc.storageId)) ?? undefined
      : undefined;

    return {
      ...doc,
      id: doc._id,
      fileUrl,
    };
  },
});

export const getStats = query({
  args: {},
  handler: async (ctx) => {
    const notes = await ctx.db
      .query("notes")
      .withIndex("by_status_created", (q) => q.eq("status", "published"))
      .collect();
    const institutions = await ctx.db.query("institutions").collect();
    const totalDownloads = notes.reduce((acc, n) => acc + n.downloadsCount, 0);
    const totalUpvotes = notes.reduce((acc, n) => acc + n.upvotesCount, 0);
    return {
      notesCount: notes.length,
      institutionsCount: institutions.length,
      totalDownloads,
      totalUpvotes,
    };
  },
});

export const create = mutation({
  args: {
    slug: v.string(),
    title: v.string(),
    description: v.string(),
    level: educationLevelValidator,
    category: noteCategoryValidator,
    institutionSlug: v.string(),
    institutionName: v.string(),
    institutionShortName: v.string(),
    subjectSlug: v.string(),
    subjectName: v.string(),
    yearLevel: v.string(),
    academicYear: v.string(),
    authorId: v.string(),
    authorName: v.string(),
    authorUsername: v.string(),
    storageId: v.optional(v.id("_storage")),
    fileType: v.union(
      v.literal("pdf"),
      v.literal("markdown"),
      v.literal("image")
    ),
    fileName: v.string(),
    fileSizeBytes: v.number(),
    pageCount: v.number(),
    previewMarkdown: v.string(),
    extractedText: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("notes")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();

    const finalSlug = existing
      ? `${args.slug}-${Date.now().toString(36).slice(-4)}`
      : args.slug;

    const searchCorpus = [
      args.title,
      args.description,
      args.institutionName,
      args.institutionShortName,
      args.subjectName,
      args.yearLevel,
      args.extractedText,
    ]
      .join(" ")
      .toLowerCase();

    const noteId = await ctx.db.insert("notes", {
      ...args,
      slug: finalSlug,
      searchCorpus,
      upvotesCount: 1,
      downloadsCount: 0,
      commentsCount: 0,
      status: "published",
      createdAt: Date.now(),
    });

    return { id: noteId, slug: finalSlug };
  },
});

export const toggleVote = mutation({
  args: {
    noteId: v.id("notes"),
    voterKey: v.string(),
  },
  handler: async (ctx, args) => {
    const note = await ctx.db.get(args.noteId);
    if (!note) throw new Error("Zapisek ne obstaja.");

    const existing = await ctx.db
      .query("noteVotes")
      .withIndex("by_note_voter", (q) =>
        q.eq("noteId", args.noteId).eq("voterKey", args.voterKey)
      )
      .unique();

    if (existing) {
      await ctx.db.delete(existing._id);
      await ctx.db.patch(args.noteId, {
        upvotesCount: Math.max(0, note.upvotesCount - 1),
      });
      return { voted: false };
    }

    await ctx.db.insert("noteVotes", {
      noteId: args.noteId,
      voterKey: args.voterKey,
      createdAt: Date.now(),
    });
    await ctx.db.patch(args.noteId, {
      upvotesCount: note.upvotesCount + 1,
    });
    return { voted: true };
  },
});

export const toggleBookmark = mutation({
  args: {
    noteId: v.id("notes"),
    userKey: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("noteBookmarks")
      .withIndex("by_note_user", (q) =>
        q.eq("noteId", args.noteId).eq("userKey", args.userKey)
      )
      .unique();

    if (existing) {
      await ctx.db.delete(existing._id);
      return { bookmarked: false };
    }

    await ctx.db.insert("noteBookmarks", {
      noteId: args.noteId,
      userKey: args.userKey,
      createdAt: Date.now(),
    });
    return { bookmarked: true };
  },
});

export const getUserInteractions = query({
  args: { userKey: v.string() },
  handler: async (ctx, args) => {
    const votes = await ctx.db
      .query("noteVotes")
      .withIndex("by_voter", (q) => q.eq("voterKey", args.userKey))
      .collect();
    const bookmarks = await ctx.db
      .query("noteBookmarks")
      .withIndex("by_user", (q) => q.eq("userKey", args.userKey))
      .collect();

    return {
      votedNoteIds: votes.map((v) => v.noteId),
      bookmarkedNoteIds: bookmarks.map((b) => b.noteId),
    };
  },
});

export const incrementDownload = mutation({
  args: { noteId: v.id("notes") },
  handler: async (ctx, args) => {
    const note = await ctx.db.get(args.noteId);
    if (!note) return;
    await ctx.db.patch(args.noteId, {
      downloadsCount: note.downloadsCount + 1,
    });
  },
});
