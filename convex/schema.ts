import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const educationLevelValidator = v.union(
  v.literal("high_school"),
  v.literal("university")
);

export const noteCategoryValidator = v.union(
  v.literal("notes"),
  v.literal("summary"),
  v.literal("exam"),
  v.literal("matura"),
  v.literal("seminar")
);

export const noteStatusValidator = v.union(
  v.literal("published"),
  v.literal("pending"),
  v.literal("flagged"),
  v.literal("removed")
);

export const forumFlairValidator = v.union(
  v.literal("vprasanje"),
  v.literal("razprava"),
  v.literal("iscem_zapiske"),
  v.literal("nasvet"),
  v.literal("izpit"),
  v.literal("vir")
);

export const forumPostTypeValidator = v.union(
  v.literal("text"),
  v.literal("link"),
  v.literal("note")
);

export const forumVoteValueValidator = v.union(v.literal(1), v.literal(-1));

export const gameSlugValidator = v.literal("slovenija-kraji");

export const gameModeValidator = v.union(
  v.literal("classic"),
  v.literal("daily")
);

export const gameDifficultyValidator = v.union(
  v.literal("easy"),
  v.literal("medium"),
  v.literal("hard")
);

export const newsletterStatusValidator = v.union(
  v.literal("subscribed"),
  v.literal("unsubscribed")
);

export const feedbackCategoryValidator = v.union(
  v.literal("idea"),
  v.literal("bug"),
  v.literal("content"),
  v.literal("collaboration"),
  v.literal("other")
);

export const feedbackStatusValidator = v.union(
  v.literal("open"),
  v.literal("reviewed"),
  v.literal("planned"),
  v.literal("done"),
  v.literal("dismissed")
);

export default defineSchema({
  users: defineTable({
    username: v.string(),
    displayName: v.string(),
    email: v.string(),
    level: v.optional(educationLevelValidator),
    institutionSlug: v.optional(v.string()),
    plan: v.union(v.literal("free"), v.literal("pro")),
    role: v.union(v.literal("user"), v.literal("moderator"), v.literal("admin")),
    createdAt: v.number(),
  })
    .index("by_email", ["email"])
    .index("by_username", ["username"]),

  institutions: defineTable({
    slug: v.string(),
    name: v.string(),
    shortName: v.string(),
    type: educationLevelValidator,
    parentName: v.optional(v.string()),
    city: v.string(),
    region: v.optional(v.string()),
    address: v.optional(v.string()),
    latitude: v.optional(v.number()),
    longitude: v.optional(v.number()),
  })
    .index("by_slug", ["slug"])
    .index("by_type", ["type"])
    .index("by_region", ["region"])
    .index("by_city", ["city"])
    .searchIndex("search_name", {
      searchField: "name",
      filterFields: ["type", "region"],
    }),

  programs: defineTable({
    slug: v.string(),
    name: v.string(),
    level: educationLevelValidator,
    institutionSlug: v.string(),
    degreeType: v.optional(v.string()),
    durationYears: v.optional(v.number()),
    subjectSlugs: v.optional(v.array(v.string())),
  })
    .index("by_slug", ["slug"])
    .index("by_institution", ["institutionSlug"])
    .index("by_level", ["level"])
    .searchIndex("search_name", {
      searchField: "name",
      filterFields: ["level", "institutionSlug"],
    }),

  subjects: defineTable({
    slug: v.string(),
    name: v.string(),
    level: educationLevelValidator,
    institutionSlug: v.optional(v.string()),
    category: v.optional(v.string()),
  })
    .index("by_slug", ["slug"])
    .index("by_level", ["level"])
    .index("by_institution", ["institutionSlug"])
    .index("by_category", ["category"]),

  notes: defineTable({
    slug: v.string(),
    title: v.string(),
    description: v.string(),
    level: educationLevelValidator,
    category: noteCategoryValidator,
    institutionSlug: v.string(),
    institutionName: v.string(),
    institutionShortName: v.string(),
    subjectSlug: v.string(),
    subjectName: v.string(),
    yearLevel: v.string(),
    academicYear: v.string(),
    authorId: v.string(),
    authorName: v.string(),
    authorUsername: v.string(),
    storageId: v.optional(v.id("_storage")),
    fileType: v.union(
      v.literal("pdf"),
      v.literal("markdown"),
      v.literal("image")
    ),
    fileName: v.string(),
    fileSizeBytes: v.number(),
    pageCount: v.number(),
    previewMarkdown: v.string(),
    // Full-text indexable text (used for instant search now, and AI summaries/quizzes in v2)
    extractedText: v.string(),
    searchCorpus: v.string(),
    upvotesCount: v.number(),
    downloadsCount: v.number(),
    commentsCount: v.number(),
    status: noteStatusValidator,
    createdAt: v.number(),
  })
    .index("by_slug", ["slug"])
    .index("by_status_created", ["status", "createdAt"])
    .index("by_status_upvotes", ["status", "upvotesCount"])
    .index("by_institution", ["institutionSlug", "status"])
    .index("by_subject", ["subjectSlug", "status"])
    .index("by_author", ["authorId"])
    .searchIndex("search_notes", {
      searchField: "searchCorpus",
      filterFields: ["level", "institutionSlug", "subjectSlug", "category", "status"],
    }),

  noteVotes: defineTable({
    noteId: v.id("notes"),
    voterKey: v.string(),
    createdAt: v.number(),
  })
    .index("by_note_voter", ["noteId", "voterKey"])
    .index("by_voter", ["voterKey"]),

  noteBookmarks: defineTable({
    noteId: v.id("notes"),
    userKey: v.string(),
    createdAt: v.number(),
  })
    .index("by_note_user", ["noteId", "userKey"])
    .index("by_user", ["userKey"]),

  noteComments: defineTable({
    noteId: v.id("notes"),
    authorId: v.string(),
    authorName: v.string(),
    authorUsername: v.string(),
    body: v.string(),
    createdAt: v.number(),
  }).index("by_note", ["noteId", "createdAt"]),

  reports: defineTable({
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
    status: v.union(v.literal("open"), v.literal("resolved"), v.literal("dismissed")),
    createdAt: v.number(),
  }).index("by_status", ["status", "createdAt"]),

  forumCommunities: defineTable({
    slug: v.string(),
    name: v.string(),
    description: v.string(),
    icon: v.string(),
    accentColor: v.string(),
    rules: v.array(v.string()),
    membersCount: v.number(),
    postsCount: v.number(),
    createdBy: v.string(),
    createdAt: v.number(),
  })
    .index("by_slug", ["slug"])
    .index("by_members", ["membersCount"]),

  forumMemberships: defineTable({
    communityId: v.id("forumCommunities"),
    communitySlug: v.string(),
    userKey: v.string(),
    createdAt: v.number(),
  })
    .index("by_community_user", ["communityId", "userKey"])
    .index("by_user", ["userKey"]),

  forumPosts: defineTable({
    slug: v.string(),
    communityId: v.id("forumCommunities"),
    communitySlug: v.string(),
    communityName: v.string(),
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
    upvotesCount: v.number(),
    downvotesCount: v.number(),
    score: v.number(),
    commentsCount: v.number(),
    isPinned: v.boolean(),
    status: v.union(v.literal("published"), v.literal("removed")),
    searchCorpus: v.string(),
    createdAt: v.number(),
  })
    .index("by_slug", ["slug"])
    .index("by_status_created", ["status", "createdAt"])
    .index("by_status_score", ["status", "score"])
    .index("by_community_status_created", ["communitySlug", "status", "createdAt"])
    .index("by_author", ["authorId"])
    .searchIndex("search_posts", {
      searchField: "searchCorpus",
      filterFields: ["communitySlug", "flair", "status"],
    }),

  forumPostVotes: defineTable({
    postId: v.id("forumPosts"),
    voterKey: v.string(),
    value: forumVoteValueValidator,
    createdAt: v.number(),
  })
    .index("by_post_voter", ["postId", "voterKey"])
    .index("by_voter", ["voterKey"]),

  forumPostSaves: defineTable({
    postId: v.id("forumPosts"),
    userKey: v.string(),
    createdAt: v.number(),
  })
    .index("by_post_user", ["postId", "userKey"])
    .index("by_user", ["userKey"]),

  forumComments: defineTable({
    postId: v.id("forumPosts"),
    parentCommentId: v.optional(v.id("forumComments")),
    authorId: v.string(),
    authorName: v.string(),
    authorUsername: v.string(),
    body: v.string(),
    upvotesCount: v.number(),
    downvotesCount: v.number(),
    score: v.number(),
    isDeleted: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_post_created", ["postId", "createdAt"])
    .index("by_parent", ["parentCommentId"]),

  forumCommentVotes: defineTable({
    commentId: v.id("forumComments"),
    postId: v.id("forumPosts"),
    voterKey: v.string(),
    value: forumVoteValueValidator,
    createdAt: v.number(),
  })
    .index("by_comment_voter", ["commentId", "voterKey"])
    .index("by_post_voter", ["postId", "voterKey"])
    .index("by_voter", ["voterKey"]),

  gameScores: defineTable({
    gameSlug: gameSlugValidator,
    mode: gameModeValidator,
    difficulty: gameDifficultyValidator,
    dailyKey: v.optional(v.string()),
    playerName: v.string(),
    playerUsername: v.optional(v.string()),
    userId: v.optional(v.string()),
    score: v.number(),
    avgDistanceKm: v.number(),
    bestDistanceKm: v.number(),
    roundsCount: v.number(),
    perfectHits: v.number(),
    createdAt: v.number(),
  })
    .index("by_game_mode_difficulty_score", [
      "gameSlug",
      "mode",
      "difficulty",
      "score",
    ])
    .index("by_game_daily_score", ["gameSlug", "dailyKey", "score"])
    .index("by_user_created", ["userId", "createdAt"]),

  newsletterSubscribers: defineTable({
    email: v.string(),
    status: newsletterStatusValidator,
    level: v.optional(educationLevelValidator),
    source: v.string(),
    userId: v.optional(v.string()),
    subscribedAt: v.number(),
    unsubscribedAt: v.optional(v.number()),
    updatedAt: v.number(),
  })
    .index("by_email", ["email"])
    .index("by_status_and_subscribedAt", ["status", "subscribedAt"]),

  feedback: defineTable({
    category: feedbackCategoryValidator,
    message: v.string(),
    email: v.optional(v.string()),
    name: v.optional(v.string()),
    pagePath: v.optional(v.string()),
    userId: v.optional(v.string()),
    status: feedbackStatusValidator,
    createdAt: v.number(),
  }).index("by_status_and_createdAt", ["status", "createdAt"]),
});
