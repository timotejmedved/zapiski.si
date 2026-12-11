import { v } from "convex/values";
import { internalQuery, mutation } from "./_generated/server";
import { feedbackCategoryValidator, feedbackStatusValidator } from "./schema";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const submit = mutation({
  args: {
    category: feedbackCategoryValidator,
    message: v.string(),
    email: v.optional(v.string()),
    name: v.optional(v.string()),
    pagePath: v.optional(v.string()),
    userId: v.optional(v.string()),
  },
  returns: v.object({
    id: v.id("feedback"),
    createdAt: v.number(),
  }),
  handler: async (ctx, args) => {
    const message = args.message.trim();
    if (message.length < 5) {
      throw new Error("Prosimo, vnesi vsaj 5 znakov sporočila.");
    }
    if (message.length > 2000) {
      throw new Error("Sporočilo je lahko dolgo največ 2000 znakov.");
    }

    let email: string | undefined;
    if (args.email && args.email.trim().length > 0) {
      const normalized = args.email.trim().toLowerCase();
      if (normalized.length > 254 || !EMAIL_PATTERN.test(normalized)) {
        throw new Error("Vnesi veljaven e-poštni naslov.");
      }
      email = normalized;
    }

    const name = args.name?.trim().slice(0, 100) || undefined;
    const pagePath = args.pagePath?.trim().slice(0, 200) || undefined;
    const userId = args.userId?.trim().slice(0, 128) || undefined;
    const createdAt = Date.now();

    const id = await ctx.db.insert("feedback", {
      category: args.category,
      message,
      email,
      name,
      pagePath,
      userId,
      status: "open",
      createdAt,
    });

    return { id, createdAt };
  },
});

export const listRecent = internalQuery({
  args: {
    status: v.optional(feedbackStatusValidator),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const status = args.status ?? "open";
    const takeLimit = Math.min(Math.max(Math.floor(args.limit ?? 50), 1), 200);
    return await ctx.db
      .query("feedback")
      .withIndex("by_status_and_createdAt", (q) => q.eq("status", status))
      .order("desc")
      .take(takeLimit);
  },
});
