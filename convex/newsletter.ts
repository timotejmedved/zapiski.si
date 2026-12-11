import { v } from "convex/values";
import { internalQuery, mutation } from "./_generated/server";
import { educationLevelValidator } from "./schema";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function normalizeEmail(raw: string): string {
  const normalized = raw.trim().toLowerCase();
  if (normalized.length === 0 || normalized.length > 254 || !EMAIL_PATTERN.test(normalized)) {
    throw new Error("Vnesi veljaven e-poštni naslov.");
  }
  return normalized;
}

export const subscribe = mutation({
  args: {
    email: v.string(),
    level: v.optional(educationLevelValidator),
    source: v.optional(v.string()),
    userId: v.optional(v.string()),
  },
  returns: v.object({
    status: v.union(
      v.literal("subscribed"),
      v.literal("already_subscribed"),
      v.literal("resubscribed")
    ),
    email: v.string(),
  }),
  handler: async (ctx, args) => {
    const email = normalizeEmail(args.email);
    const source = (args.source?.trim() || "website").slice(0, 40);
    const userId = args.userId?.trim() || undefined;
    const now = Date.now();

    const existing = await ctx.db
      .query("newsletterSubscribers")
      .withIndex("by_email", (q) => q.eq("email", email))
      .unique();

    if (existing) {
      if (existing.status === "subscribed") {
        if (
          (args.level && args.level !== existing.level) ||
          (userId && userId !== existing.userId)
        ) {
          await ctx.db.patch(existing._id, {
            level: args.level ?? existing.level,
            userId: userId ?? existing.userId,
            updatedAt: now,
          });
        }
        return { status: "already_subscribed" as const, email };
      }

      await ctx.db.patch(existing._id, {
        status: "subscribed",
        level: args.level ?? existing.level,
        source,
        userId: userId ?? existing.userId,
        subscribedAt: now,
        unsubscribedAt: undefined,
        updatedAt: now,
      });
      return { status: "resubscribed" as const, email };
    }

    await ctx.db.insert("newsletterSubscribers", {
      email,
      status: "subscribed",
      level: args.level,
      source,
      userId,
      subscribedAt: now,
      updatedAt: now,
    });

    return { status: "subscribed" as const, email };
  },
});

export const unsubscribe = mutation({
  args: {
    email: v.string(),
  },
  returns: v.object({
    unsubscribed: v.boolean(),
  }),
  handler: async (ctx, args) => {
    const email = normalizeEmail(args.email);
    const existing = await ctx.db
      .query("newsletterSubscribers")
      .withIndex("by_email", (q) => q.eq("email", email))
      .unique();

    if (!existing || existing.status === "unsubscribed") {
      return { unsubscribed: false };
    }

    const now = Date.now();
    await ctx.db.patch(existing._id, {
      status: "unsubscribed",
      unsubscribedAt: now,
      updatedAt: now,
    });

    return { unsubscribed: true };
  },
});

export const listActive = internalQuery({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const takeLimit = Math.min(Math.max(Math.floor(args.limit ?? 100), 1), 500);
    return await ctx.db
      .query("newsletterSubscribers")
      .withIndex("by_status_and_subscribedAt", (q) =>
        q.eq("status", "subscribed")
      )
      .order("desc")
      .take(takeLimit);
  },
});
