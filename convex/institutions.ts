import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { educationLevelValidator } from "./schema";

export const list = query({
  args: {
    type: v.optional(educationLevelValidator),
    region: v.optional(v.string()),
    search: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const institutions = args.region
      ? await ctx.db
          .query("institutions")
          .withIndex("by_region", (q) => q.eq("region", args.region!))
          .collect()
      : args.type
        ? await ctx.db
            .query("institutions")
            .withIndex("by_type", (q) => q.eq("type", args.type!))
            .collect()
        : await ctx.db.query("institutions").collect();

    const publishedNotes = await ctx.db
      .query("notes")
      .withIndex("by_status_created", (q) => q.eq("status", "published"))
      .collect();

    const counts = new Map<string, number>();
    for (const note of publishedNotes) {
      counts.set(
        note.institutionSlug,
        (counts.get(note.institutionSlug) ?? 0) + 1
      );
    }

    const q = args.search?.trim().toLowerCase();
    return institutions
      .filter((inst) => {
        if (args.type && inst.type !== args.type) return false;
        if (!q) return true;
        return (
          inst.name.toLowerCase().includes(q) ||
          inst.shortName.toLowerCase().includes(q) ||
          inst.city.toLowerCase().includes(q) ||
          (inst.region?.toLowerCase().includes(q) ?? false) ||
          (inst.parentName?.toLowerCase().includes(q) ?? false)
        );
      })
      .map((inst) => ({
        ...inst,
        id: inst._id,
        notesCount: counts.get(inst.slug) ?? 0,
      }))
      .sort((a, b) => b.notesCount - a.notesCount || a.name.localeCompare(b.name, "sl"));
  },
});

export const getBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const inst = await ctx.db
      .query("institutions")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();
    if (!inst) return null;

    const notes = await ctx.db
      .query("notes")
      .withIndex("by_institution", (q) =>
        q.eq("institutionSlug", inst.slug).eq("status", "published")
      )
      .collect();

    return {
      ...inst,
      id: inst._id,
      notesCount: notes.length,
    };
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    shortName: v.string(),
    slug: v.string(),
    type: educationLevelValidator,
    parentName: v.optional(v.string()),
    city: v.string(),
    region: v.optional(v.string()),
    address: v.optional(v.string()),
    latitude: v.optional(v.number()),
    longitude: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("institutions")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();
    if (existing) return existing._id;
    return await ctx.db.insert("institutions", args);
  },
});
