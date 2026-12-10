import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { educationLevelValidator } from "./schema";

function toSlug(input: string): string {
  return input
    .toLowerCase()
    .replaceAll("č", "c")
    .replaceAll("š", "s")
    .replaceAll("ž", "z")
    .replaceAll("ć", "c")
    .replaceAll("đ", "d")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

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
    slug: v.optional(v.string()),
    name: v.string(),
    level: educationLevelValidator,
    institutionSlug: v.optional(v.string()),
    programSlug: v.optional(v.string()),
    category: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const trimmedName = args.name.trim();
    if (trimmedName.length < 2) {
      throw new Error("Ime predmeta mora imeti vsaj 2 znaka.");
    }
    if (trimmedName.length > 120) {
      throw new Error("Ime predmeta je predolgo (največ 120 znakov).");
    }

    const baseSlug = toSlug(args.slug?.trim() || trimmedName);
    if (!baseSlug) {
      throw new Error("Vnesi veljavno ime predmeta.");
    }

    let finalSlug = baseSlug;
    let existing = await ctx.db
      .query("subjects")
      .withIndex("by_slug", (q) => q.eq("slug", finalSlug))
      .unique();

    let subjectId = existing?._id;
    let subjectName = existing?.name ?? trimmedName;
    let alreadyExisted = false;

    if (existing) {
      const sameScope =
        existing.level === args.level &&
        (!existing.institutionSlug ||
          !args.institutionSlug ||
          existing.institutionSlug === args.institutionSlug);

      if (sameScope) {
        alreadyExisted = true;
      } else {
        // Slug is used by a different level or institution — disambiguate cleanly
        const scopedBase = args.institutionSlug
          ? `${args.institutionSlug}-${baseSlug}`
          : `${args.level === "high_school" ? "ss" : "uni"}-${baseSlug}`;

        let candidate = scopedBase;
        let idx = 2;
        while (true) {
          const collision = await ctx.db
            .query("subjects")
            .withIndex("by_slug", (q) => q.eq("slug", candidate))
            .unique();
          if (!collision) {
            finalSlug = candidate;
            existing = null;
            break;
          }
          if (
            collision.level === args.level &&
            collision.institutionSlug === args.institutionSlug
          ) {
            finalSlug = collision.slug;
            subjectId = collision._id;
            subjectName = collision.name;
            alreadyExisted = true;
            existing = collision;
            break;
          }
          candidate = `${scopedBase}-${idx}`;
          idx++;
        }
      }
    }

    if (!alreadyExisted || !subjectId) {
      subjectId = await ctx.db.insert("subjects", {
        slug: finalSlug,
        name: trimmedName,
        level: args.level,
        institutionSlug: args.institutionSlug,
        category: args.category?.trim() || "Dodani predmeti",
      });
      subjectName = trimmedName;
    }

    // If a programSlug was provided, link the subject directly to that program
    if (args.programSlug) {
      const program = await ctx.db
        .query("programs")
        .withIndex("by_slug", (q) => q.eq("slug", args.programSlug!))
        .unique();
      if (program) {
        const currentSlugs = program.subjectSlugs ?? [];
        if (!currentSlugs.includes(finalSlug)) {
          await ctx.db.patch(program._id, {
            subjectSlugs: [...currentSlugs, finalSlug],
          });
        }
      }
    }

    return {
      id: subjectId,
      slug: finalSlug,
      name: subjectName,
      alreadyExisted,
    };
  },
});
