import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import schema, {
  forumFlairValidator,
  forumPostTypeValidator,
  forumVoteValueValidator,
} from "./schema";
import {
  SEED_FORUM_COMMUNITIES,
  SEED_FORUM_COMMENTS,
  SEED_FORUM_POSTS,
} from "../lib/forum-seed";

const communityDocValidator = schema.doc("forumCommunities");
const postDocValidator = schema.doc("forumPosts");
const commentDocValidator = schema.doc("forumComments");

export const listCommunities = query({
  args: {},
  returns: v.array(communityDocValidator),
  handler: async (ctx) => {
    return await ctx.db
      .query("forumCommunities")
      .withIndex("by_members")
      .order("desc")
      .take(100);
  },
});

export const createCommunity = mutation({
  args: {
    slug: v.string(),
    name: v.string(),
    description: v.string(),
    icon: v.string(),
    accentColor: v.string(),
    rules: v.array(v.string()),
    userKey: v.string(),
  },
  returns: v.object({
    id: v.id("forumCommunities"),
    slug: v.string(),
  }),
  handler: async (ctx, args) => {
    const cleanSlug = args.slug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 32);

    if (cleanSlug.length < 2) {
      throw new Error("Ime skupnosti mora imeti vsaj 2 znaka.");
    }

    const existing = await ctx.db
      .query("forumCommunities")
      .withIndex("by_slug", (q) => q.eq("slug", cleanSlug))
      .unique();

    if (existing) {
      throw new Error(`Skupnost z/${cleanSlug} že obstaja.`);
    }

    const now = Date.now();
    const id = await ctx.db.insert("forumCommunities", {
      slug: cleanSlug,
      name: args.name.trim().slice(0, 60),
      description: args.description.trim().slice(0, 400),
      icon: args.icon,
      accentColor: args.accentColor,
      rules: args.rules
        .map((r) => r.trim())
        .filter((r) => r.length > 0)
        .slice(0, 8),
      membersCount: 1,
      postsCount: 0,
      createdBy: args.userKey,
      createdAt: now,
    });

    await ctx.db.insert("forumMemberships", {
      communityId: id,
      communitySlug: cleanSlug,
      userKey: args.userKey,
      createdAt: now,
    });

    return { id, slug: cleanSlug };
  },
});

export const toggleMembership = mutation({
  args: {
    communityId: v.id("forumCommunities"),
    userKey: v.string(),
  },
  returns: v.object({ joined: v.boolean() }),
  handler: async (ctx, args) => {
    const community = await ctx.db.get("forumCommunities", args.communityId);
    if (!community) {
      throw new Error("Skupnost ne obstaja.");
    }

    const existing = await ctx.db
      .query("forumMemberships")
      .withIndex("by_community_user", (q) =>
        q.eq("communityId", args.communityId).eq("userKey", args.userKey)
      )
      .unique();

    if (existing) {
      await ctx.db.delete("forumMemberships", existing._id);
      await ctx.db.patch("forumCommunities", args.communityId, {
        membersCount: Math.max(0, community.membersCount - 1),
      });
      return { joined: false };
    }

    await ctx.db.insert("forumMemberships", {
      communityId: args.communityId,
      communitySlug: community.slug,
      userKey: args.userKey,
      createdAt: Date.now(),
    });
    await ctx.db.patch("forumCommunities", args.communityId, {
      membersCount: community.membersCount + 1,
    });
    return { joined: true };
  },
});

export const listPosts = query({
  args: {
    communitySlug: v.optional(v.string()),
    flair: v.optional(forumFlairValidator),
    query: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  returns: v.array(postDocValidator),
  handler: async (ctx, args) => {
    const takeLimit = Math.min(Math.max(args.limit ?? 100, 1), 200);
    const trimmed = args.query?.trim();

    if (trimmed) {
      return await ctx.db
        .query("forumPosts")
        .withSearchIndex("search_posts", (q) => {
          let builder = q.search("searchCorpus", trimmed).eq("status", "published");
          if (args.communitySlug) {
            builder = builder.eq("communitySlug", args.communitySlug);
          }
          if (args.flair) {
            builder = builder.eq("flair", args.flair);
          }
          return builder;
        })
        .take(takeLimit);
    }

    let docs;
    if (args.communitySlug) {
      docs = await ctx.db
        .query("forumPosts")
        .withIndex("by_community_status_created", (q) =>
          q.eq("communitySlug", args.communitySlug!).eq("status", "published")
        )
        .order("desc")
        .take(takeLimit);
    } else {
      docs = await ctx.db
        .query("forumPosts")
        .withIndex("by_status_created", (q) => q.eq("status", "published"))
        .order("desc")
        .take(takeLimit);
    }

    if (args.flair) {
      return docs.filter((d) => d.flair === args.flair);
    }

    return docs;
  },
});

export const getPostBySlug = query({
  args: { slug: v.string() },
  returns: v.union(postDocValidator, v.null()),
  handler: async (ctx, args) => {
    const post = await ctx.db
      .query("forumPosts")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();
    if (!post || post.status === "removed") return null;
    return post;
  },
});

export const createPost = mutation({
  args: {
    slug: v.string(),
    communitySlug: v.string(),
    title: v.string(),
    body: v.string(),
    postType: forumPostTypeValidator,
    flair: forumFlairValidator,
    linkUrl: v.optional(v.string()),
    linkedNoteSlug: v.optional(v.string()),
    linkedNoteTitle: v.optional(v.string()),
    institutionSlug: v.optional(v.string()),
    institutionShortName: v.optional(v.string()),
    authorId: v.string(),
    authorName: v.string(),
    authorUsername: v.string(),
    voterKey: v.string(),
  },
  returns: v.object({
    id: v.id("forumPosts"),
    slug: v.string(),
  }),
  handler: async (ctx, args) => {
    const trimmedTitle = args.title.trim();
    if (trimmedTitle.length < 4) {
      throw new Error("Naslov objave mora imeti vsaj 4 znake.");
    }

    const community = await ctx.db
      .query("forumCommunities")
      .withIndex("by_slug", (q) => q.eq("slug", args.communitySlug))
      .unique();

    if (!community) {
      throw new Error("Izbrana skupnost ne obstaja.");
    }

    const baseSlug = args.slug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 72);

    const existing = await ctx.db
      .query("forumPosts")
      .withIndex("by_slug", (q) => q.eq("slug", baseSlug))
      .unique();

    const finalSlug = existing
      ? `${baseSlug || "objava"}-${Date.now().toString(36).slice(-4)}`
      : baseSlug || `objava-${Date.now().toString(36).slice(-4)}`;

    const trimmedBody = args.body.trim();
    const searchCorpus = [
      trimmedTitle,
      trimmedBody,
      community.name,
      community.slug,
      args.linkedNoteTitle ?? "",
      args.institutionShortName ?? "",
      args.authorName,
    ]
      .join(" ")
      .toLowerCase();

    const now = Date.now();
    const postId = await ctx.db.insert("forumPosts", {
      slug: finalSlug,
      communityId: community._id,
      communitySlug: community.slug,
      communityName: community.name,
      title: trimmedTitle,
      body: trimmedBody,
      postType: args.postType,
      flair: args.flair,
      linkUrl: args.linkUrl?.trim() || undefined,
      linkedNoteSlug: args.linkedNoteSlug?.trim() || undefined,
      linkedNoteTitle: args.linkedNoteTitle?.trim() || undefined,
      institutionSlug: args.institutionSlug?.trim() || undefined,
      institutionShortName: args.institutionShortName?.trim() || undefined,
      authorId: args.authorId,
      authorName: args.authorName,
      authorUsername: args.authorUsername,
      upvotesCount: 1,
      downvotesCount: 0,
      score: 1,
      commentsCount: 0,
      isPinned: false,
      status: "published",
      searchCorpus,
      createdAt: now,
    });

    await ctx.db.insert("forumPostVotes", {
      postId,
      voterKey: args.voterKey,
      value: 1,
      createdAt: now,
    });

    await ctx.db.patch("forumCommunities", community._id, {
      postsCount: community.postsCount + 1,
    });

    return { id: postId, slug: finalSlug };
  },
});

export const deletePost = mutation({
  args: {
    postId: v.id("forumPosts"),
    requesterId: v.string(),
  },
  returns: v.object({ deleted: v.boolean() }),
  handler: async (ctx, args) => {
    const post = await ctx.db.get("forumPosts", args.postId);
    if (!post || post.status === "removed") {
      return { deleted: false };
    }
    if (post.authorId !== args.requesterId) {
      throw new Error("Izbrisati lahko samo lastno objavo.");
    }

    await ctx.db.patch("forumPosts", args.postId, { status: "removed" });
    const community = await ctx.db.get("forumCommunities", post.communityId);
    if (community) {
      await ctx.db.patch("forumCommunities", community._id, {
        postsCount: Math.max(0, community.postsCount - 1),
      });
    }
    return { deleted: true };
  },
});

export const votePost = mutation({
  args: {
    postId: v.id("forumPosts"),
    voterKey: v.string(),
    value: forumVoteValueValidator,
  },
  returns: v.object({
    userVote: v.union(v.literal(1), v.literal(-1), v.literal(0)),
    score: v.number(),
  }),
  handler: async (ctx, args) => {
    const post = await ctx.db.get("forumPosts", args.postId);
    if (!post || post.status === "removed") {
      throw new Error("Objava ne obstaja.");
    }

    const existing = await ctx.db
      .query("forumPostVotes")
      .withIndex("by_post_voter", (q) =>
        q.eq("postId", args.postId).eq("voterKey", args.voterKey)
      )
      .unique();

    let upvotes = post.upvotesCount;
    let downvotes = post.downvotesCount;
    let nextVote: 1 | -1 | 0 = args.value;

    if (existing) {
      if (existing.value === args.value) {
        // Toggle vote off
        await ctx.db.delete("forumPostVotes", existing._id);
        if (args.value === 1) upvotes = Math.max(0, upvotes - 1);
        else downvotes = Math.max(0, downvotes - 1);
        nextVote = 0;
      } else {
        // Switch direction
        await ctx.db.patch("forumPostVotes", existing._id, {
          value: args.value,
          createdAt: Date.now(),
        });
        if (args.value === 1) {
          downvotes = Math.max(0, downvotes - 1);
          upvotes += 1;
        } else {
          upvotes = Math.max(0, upvotes - 1);
          downvotes += 1;
        }
      }
    } else {
      await ctx.db.insert("forumPostVotes", {
        postId: args.postId,
        voterKey: args.voterKey,
        value: args.value,
        createdAt: Date.now(),
      });
      if (args.value === 1) upvotes += 1;
      else downvotes += 1;
    }

    const score = upvotes - downvotes;
    await ctx.db.patch("forumPosts", args.postId, {
      upvotesCount: upvotes,
      downvotesCount: downvotes,
      score,
    });

    return { userVote: nextVote, score };
  },
});

export const toggleSavePost = mutation({
  args: {
    postId: v.id("forumPosts"),
    userKey: v.string(),
  },
  returns: v.object({ saved: v.boolean() }),
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("forumPostSaves")
      .withIndex("by_post_user", (q) =>
        q.eq("postId", args.postId).eq("userKey", args.userKey)
      )
      .unique();

    if (existing) {
      await ctx.db.delete("forumPostSaves", existing._id);
      return { saved: false };
    }

    await ctx.db.insert("forumPostSaves", {
      postId: args.postId,
      userKey: args.userKey,
      createdAt: Date.now(),
    });
    return { saved: true };
  },
});

export const getUserForumState = query({
  args: { userKey: v.string() },
  returns: v.object({
    joinedCommunitySlugs: v.array(v.string()),
    postVotes: v.array(
      v.object({
        postId: v.id("forumPosts"),
        value: forumVoteValueValidator,
      })
    ),
    savedPostIds: v.array(v.id("forumPosts")),
  }),
  handler: async (ctx, args) => {
    const memberships = await ctx.db
      .query("forumMemberships")
      .withIndex("by_user", (q) => q.eq("userKey", args.userKey))
      .take(200);
    const votes = await ctx.db
      .query("forumPostVotes")
      .withIndex("by_voter", (q) => q.eq("voterKey", args.userKey))
      .take(500);
    const saves = await ctx.db
      .query("forumPostSaves")
      .withIndex("by_user", (q) => q.eq("userKey", args.userKey))
      .take(500);

    return {
      joinedCommunitySlugs: memberships.map((m) => m.communitySlug),
      postVotes: votes.map((vote) => ({
        postId: vote.postId,
        value: vote.value,
      })),
      savedPostIds: saves.map((s) => s.postId),
    };
  },
});

export const listCommentsByPost = query({
  args: { postId: v.id("forumPosts") },
  returns: v.array(commentDocValidator),
  handler: async (ctx, args) => {
    return await ctx.db
      .query("forumComments")
      .withIndex("by_post_created", (q) => q.eq("postId", args.postId))
      .order("asc")
      .take(500);
  },
});

export const getUserCommentVotesByPost = query({
  args: {
    postId: v.id("forumPosts"),
    userKey: v.string(),
  },
  returns: v.array(
    v.object({
      commentId: v.id("forumComments"),
      value: forumVoteValueValidator,
    })
  ),
  handler: async (ctx, args) => {
    const votes = await ctx.db
      .query("forumCommentVotes")
      .withIndex("by_post_voter", (q) =>
        q.eq("postId", args.postId).eq("voterKey", args.userKey)
      )
      .take(500);
    return votes.map((vote) => ({
      commentId: vote.commentId,
      value: vote.value,
    }));
  },
});

export const createComment = mutation({
  args: {
    postId: v.id("forumPosts"),
    parentCommentId: v.optional(v.id("forumComments")),
    authorId: v.string(),
    authorName: v.string(),
    authorUsername: v.string(),
    voterKey: v.string(),
    body: v.string(),
  },
  returns: v.id("forumComments"),
  handler: async (ctx, args) => {
    const trimmed = args.body.trim();
    if (trimmed.length < 2) {
      throw new Error("Komentar mora imeti vsaj 2 znaka.");
    }

    const post = await ctx.db.get("forumPosts", args.postId);
    if (!post || post.status === "removed") {
      throw new Error("Objava ne obstaja.");
    }

    if (args.parentCommentId) {
      const parent = await ctx.db.get("forumComments", args.parentCommentId);
      if (!parent || parent.postId !== args.postId) {
        throw new Error("Nadrejeni komentar ne obstaja.");
      }
    }

    const now = Date.now();
    const commentId = await ctx.db.insert("forumComments", {
      postId: args.postId,
      parentCommentId: args.parentCommentId,
      authorId: args.authorId,
      authorName: args.authorName,
      authorUsername: args.authorUsername,
      body: trimmed,
      upvotesCount: 1,
      downvotesCount: 0,
      score: 1,
      isDeleted: false,
      createdAt: now,
    });

    await ctx.db.insert("forumCommentVotes", {
      commentId,
      postId: args.postId,
      voterKey: args.voterKey,
      value: 1,
      createdAt: now,
    });

    await ctx.db.patch("forumPosts", args.postId, {
      commentsCount: post.commentsCount + 1,
    });

    return commentId;
  },
});

export const voteComment = mutation({
  args: {
    commentId: v.id("forumComments"),
    voterKey: v.string(),
    value: forumVoteValueValidator,
  },
  returns: v.object({
    userVote: v.union(v.literal(1), v.literal(-1), v.literal(0)),
    score: v.number(),
  }),
  handler: async (ctx, args) => {
    const comment = await ctx.db.get("forumComments", args.commentId);
    if (!comment || comment.isDeleted) {
      throw new Error("Komentar ne obstaja.");
    }

    const existing = await ctx.db
      .query("forumCommentVotes")
      .withIndex("by_comment_voter", (q) =>
        q.eq("commentId", args.commentId).eq("voterKey", args.voterKey)
      )
      .unique();

    let upvotes = comment.upvotesCount;
    let downvotes = comment.downvotesCount;
    let nextVote: 1 | -1 | 0 = args.value;

    if (existing) {
      if (existing.value === args.value) {
        await ctx.db.delete("forumCommentVotes", existing._id);
        if (args.value === 1) upvotes = Math.max(0, upvotes - 1);
        else downvotes = Math.max(0, downvotes - 1);
        nextVote = 0;
      } else {
        await ctx.db.patch("forumCommentVotes", existing._id, {
          value: args.value,
          createdAt: Date.now(),
        });
        if (args.value === 1) {
          downvotes = Math.max(0, downvotes - 1);
          upvotes += 1;
        } else {
          upvotes = Math.max(0, upvotes - 1);
          downvotes += 1;
        }
      }
    } else {
      await ctx.db.insert("forumCommentVotes", {
        commentId: args.commentId,
        postId: comment.postId,
        voterKey: args.voterKey,
        value: args.value,
        createdAt: Date.now(),
      });
      if (args.value === 1) upvotes += 1;
      else downvotes += 1;
    }

    const score = upvotes - downvotes;
    await ctx.db.patch("forumComments", args.commentId, {
      upvotesCount: upvotes,
      downvotesCount: downvotes,
      score,
    });

    return { userVote: nextVote, score };
  },
});

export const deleteComment = mutation({
  args: {
    commentId: v.id("forumComments"),
    requesterId: v.string(),
  },
  returns: v.object({ deleted: v.boolean() }),
  handler: async (ctx, args) => {
    const comment = await ctx.db.get("forumComments", args.commentId);
    if (!comment || comment.isDeleted) return { deleted: false };
    if (comment.authorId !== args.requesterId) {
      throw new Error("Izbrisati lahko samo lasten komentar.");
    }

    await ctx.db.patch("forumComments", args.commentId, {
      body: "[izbrisano]",
      isDeleted: true,
    });
    return { deleted: true };
  },
});

export const seedForumData = mutation({
  args: {},
  returns: v.object({
    insertedCommunities: v.number(),
    insertedPosts: v.number(),
    insertedComments: v.number(),
  }),
  handler: async (ctx) => {
    const existing = await ctx.db.query("forumCommunities").take(1);
    if (existing.length > 0) {
      return {
        insertedCommunities: 0,
        insertedPosts: 0,
        insertedComments: 0,
      };
    }

    const communityIdMap = new Map<string, Id<"forumCommunities">>();
    let insertedCommunities = 0;
    for (const c of SEED_FORUM_COMMUNITIES) {
      const id = await ctx.db.insert("forumCommunities", {
        slug: c.slug,
        name: c.name,
        description: c.description,
        icon: c.icon,
        accentColor: c.accentColor,
        rules: c.rules,
        membersCount: c.membersCount,
        postsCount: c.postsCount,
        createdBy: c.createdBy,
        createdAt: c.createdAt,
      });
      communityIdMap.set(c.id, id);
      insertedCommunities++;
    }

    const postIdMap = new Map<string, Id<"forumPosts">>();
    let insertedPosts = 0;
    for (const p of SEED_FORUM_POSTS) {
      const communityId = communityIdMap.get(p.communityId);
      if (!communityId) continue;

      const searchCorpus = [
        p.title,
        p.body,
        p.communityName,
        p.communitySlug,
        p.linkedNoteTitle ?? "",
        p.institutionShortName ?? "",
        p.authorName,
      ]
        .join(" ")
        .toLowerCase();

      const postId = await ctx.db.insert("forumPosts", {
        slug: p.slug,
        communityId,
        communitySlug: p.communitySlug,
        communityName: p.communityName,
        title: p.title,
        body: p.body,
        postType: p.postType,
        flair: p.flair,
        linkUrl: p.linkUrl,
        linkedNoteSlug: p.linkedNoteSlug,
        linkedNoteTitle: p.linkedNoteTitle,
        institutionSlug: p.institutionSlug,
        institutionShortName: p.institutionShortName,
        authorId: p.authorId,
        authorName: p.authorName,
        authorUsername: p.authorUsername,
        upvotesCount: p.upvotesCount,
        downvotesCount: p.downvotesCount,
        score: p.score,
        commentsCount: p.commentsCount,
        isPinned: p.isPinned,
        status: p.status,
        searchCorpus,
        createdAt: p.createdAt,
      });
      postIdMap.set(p.id, postId);
      insertedPosts++;
    }

    // Insert comments in parent-before-child order (SEED_FORUM_COMMENTS is already ordered that way)
    const commentIdMap = new Map<string, Id<"forumComments">>();
    let insertedComments = 0;
    for (const com of SEED_FORUM_COMMENTS) {
      const postId = postIdMap.get(com.postId);
      if (!postId) continue;
      const parentCommentId = com.parentCommentId
        ? commentIdMap.get(com.parentCommentId)
        : undefined;

      const commentId = await ctx.db.insert("forumComments", {
        postId,
        parentCommentId,
        authorId: com.authorId,
        authorName: com.authorName,
        authorUsername: com.authorUsername,
        body: com.body,
        upvotesCount: com.upvotesCount,
        downvotesCount: com.downvotesCount,
        score: com.score,
        isDeleted: com.isDeleted,
        createdAt: com.createdAt,
      });
      commentIdMap.set(com.id, commentId);
      insertedComments++;
    }

    return {
      insertedCommunities,
      insertedPosts,
      insertedComments,
    };
  },
});
