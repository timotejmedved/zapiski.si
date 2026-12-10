import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { educationLevelValidator } from "./schema";

export const listByInstitution = query({
  args: {
    institutionSlug: v.string(),
  },
  handler: async (ctx, args) => {
    const programs = await ctx.db
      .query("programs")
      .withIndex("by_institution", (q) =>
        q.eq("institutionSlug", args.institutionSlug)
      )
      .take(200);

    return programs
      .map((p) => ({
        ...p,
        id: p._id,
      }))
      .sort(
        (a, b) =>
          (a.degreeType ?? "").localeCompare(b.degreeType ?? "", "sl") ||
          a.name.localeCompare(b.name, "sl")
      );
  },
});

export const getBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const program = await ctx.db
      .query("programs")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();
    if (!program) return null;
    return {
      ...program,
      id: program._id,
    };
  },
});

export const search = query({
  args: {
    query: v.string(),
    level: v.optional(educationLevelValidator),
    institutionSlug: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const trimmed = args.query.trim();
    if (!trimmed) return [];
    const maxItems = Math.min(Math.max(args.limit ?? 30, 1), 100);
    const hits = await ctx.db
      .query("programs")
      .withSearchIndex("search_name", (q) => {
        let builder = q.search("name", trimmed);
        if (args.level) builder = builder.eq("level", args.level);
        if (args.institutionSlug) {
          builder = builder.eq("institutionSlug", args.institutionSlug);
        }
        return builder;
      })
      .take(maxItems);

    return hits.map((p) => ({
      ...p,
      id: p._id,
    }));
  },
});

export const create = mutation({
  args: {
    slug: v.string(),
    name: v.string(),
    level: educationLevelValidator,
    institutionSlug: v.string(),
    degreeType: v.optional(v.string()),
    durationYears: v.optional(v.number()),
    subjectSlugs: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("programs")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();
    if (existing) return existing._id;
    return await ctx.db.insert("programs", args);
  },
});
