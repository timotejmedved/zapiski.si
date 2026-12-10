import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const create = mutation({
  args: {
    noteId: v.optional(v.id("notes")),
    noteSlug: v.optional(v.string()),
    reporterEmail: v.optional(v.string()),
    reason: v.union(
      v.literal("copyright"),
      v.literal("inaccurate"),
      v.literal("spam"),
      v.literal("inappropriate"),
      v.literal("other")
    ),
    details: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("reports", {
      ...args,
      status: "open",
      createdAt: Date.now(),
    });
  },
});

export const listOpen = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("reports")
      .withIndex("by_status", (q) => q.eq("status", "open"))
      .order("desc")
      .collect();
  },
});

export const resolve = mutation({
  args: {
    reportId: v.id("reports"),
    status: v.union(v.literal("resolved"), v.literal("dismissed")),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.reportId, { status: args.status });
  },
});
