import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const listByNote = query({
  args: { noteId: v.id("notes") },
  handler: async (ctx, args) => {
    const rows = await ctx.db
      .query("noteComments")
      .withIndex("by_note", (q) => q.eq("noteId", args.noteId))
      .order("desc")
      .collect();
    return rows.map((row) => ({ ...row, id: row._id }));
  },
});

export const create = mutation({
  args: {
    noteId: v.id("notes"),
    authorId: v.string(),
    authorName: v.string(),
    authorUsername: v.string(),
    body: v.string(),
  },
  handler: async (ctx, args) => {
    const trimmed = args.body.trim();
    if (trimmed.length < 2) {
      throw new Error("Komentar je prekratek.");
    }
    const note = await ctx.db.get(args.noteId);
    if (!note) throw new Error("Zapisek ne obstaja.");

    const id = await ctx.db.insert("noteComments", {
      noteId: args.noteId,
      authorId: args.authorId,
      authorName: args.authorName,
      authorUsername: args.authorUsername,
      body: trimmed,
      createdAt: Date.now(),
    });

    await ctx.db.patch(args.noteId, {
      commentsCount: note.commentsCount + 1,
    });

    return id;
  },
});
