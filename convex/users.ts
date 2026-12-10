import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { educationLevelValidator } from "./schema";

export const upsertProfile = mutation({
  args: {
    email: v.string(),
    displayName: v.string(),
    username: v.string(),
    level: v.optional(educationLevelValidator),
    institutionSlug: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const normalizedEmail = args.email.trim().toLowerCase();
    const existing = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", normalizedEmail))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        displayName: args.displayName.trim(),
        level: args.level,
        institutionSlug: args.institutionSlug,
      });
      return existing._id;
    }

    return await ctx.db.insert("users", {
      email: normalizedEmail,
      displayName: args.displayName.trim(),
      username: args.username.trim().toLowerCase(),
      level: args.level,
      institutionSlug: args.institutionSlug,
      plan: "free",
      role: "user",
      createdAt: Date.now(),
    });
  },
});

export const getByEmail = query({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email.trim().toLowerCase()))
      .unique();
  },
});
