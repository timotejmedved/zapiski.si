import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { educationLevelValidator } from "./schema";

export const list = query({
  args: {
    level: v.optional(educationLevelValidator),
    institutionSlug: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const subjects = args.level
      ? await ctx.db
          .query("subjects")
          .withIndex("by_level", (q) => q.eq("level", args.level!))
          .collect()
      : await ctx.db.query("subjects").collect();

    return subjects
      .filter((s) => {
        if (!args.institutionSlug) return true;
        return !s.institutionSlug || s.institutionSlug === args.institutionSlug;
      })
      .map((s) => ({ ...s, id: s._id }))
      .sort((a, b) => a.name.localeCompare(b.name, "sl"));
  },
});

export const create = mutation({
  args: {
    slug: v.string(),
    name: v.string(),
    level: educationLevelValidator,
    institutionSlug: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("subjects")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();
    if (existing) return existing._id;
    return await ctx.db.insert("subjects", args);
  },
});
