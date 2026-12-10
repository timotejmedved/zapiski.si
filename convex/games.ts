import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import {
  gameDifficultyValidator,
  gameModeValidator,
  gameSlugValidator,
} from "./schema";

const leaderboardEntryValidator = v.object({
  _id: v.id("gameScores"),
  _creationTime: v.number(),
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
});

export const listLeaderboard = query({
  args: {
    gameSlug: gameSlugValidator,
    mode: gameModeValidator,
    difficulty: gameDifficultyValidator,
    dailyKey: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  returns: v.array(leaderboardEntryValidator),
  handler: async (ctx, args) => {
    const takeLimit = Math.min(Math.max(Math.floor(args.limit ?? 25), 1), 50);

    if (args.mode === "daily") {
      if (!args.dailyKey) {
        return [];
      }
      return await ctx.db
        .query("gameScores")
        .withIndex("by_game_daily_score", (q) =>
          q.eq("gameSlug", args.gameSlug).eq("dailyKey", args.dailyKey)
        )
        .order("desc")
        .take(takeLimit);
    }

    return await ctx.db
      .query("gameScores")
      .withIndex("by_game_mode_difficulty_score", (q) =>
        q
          .eq("gameSlug", args.gameSlug)
          .eq("mode", "classic")
          .eq("difficulty", args.difficulty)
      )
      .order("desc")
      .take(takeLimit);
  },
});

export const submitScore = mutation({
  args: {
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
  },
  returns: v.object({
    id: v.id("gameScores"),
    score: v.number(),
  }),
  handler: async (ctx, args) => {
    const cleanName = args.playerName.trim().replace(/\s+/g, " ").slice(0, 32);
    if (cleanName.length < 2) {
      throw new Error("Ime igralca mora imeti vsaj 2 znaka.");
    }

    if (
      !Number.isFinite(args.score) ||
      !Number.isFinite(args.avgDistanceKm) ||
      !Number.isFinite(args.bestDistanceKm) ||
      !Number.isFinite(args.roundsCount) ||
      !Number.isFinite(args.perfectHits)
    ) {
      throw new Error("Neveljavni podatki rezultata.");
    }

    const dailyKey =
      args.mode === "daily" ? args.dailyKey?.trim() : undefined;
    if (args.mode === "daily" && (!dailyKey || !/^\d{4}-\d{2}-\d{2}$/.test(dailyKey))) {
      throw new Error("Manjka veljaven datum dnevnega izziva.");
    }

    const roundsCount = Math.min(Math.max(Math.round(args.roundsCount), 1), 20);
    const maxScore = roundsCount * 1000;
    const score = Math.min(Math.max(Math.round(args.score), 0), maxScore);
    const avgDistanceKm = Math.max(0, Number(args.avgDistanceKm.toFixed(2)));
    const bestDistanceKm = Math.max(0, Number(args.bestDistanceKm.toFixed(2)));
    const perfectHits = Math.min(
      Math.max(Math.round(args.perfectHits), 0),
      roundsCount
    );

    const id = await ctx.db.insert("gameScores", {
      gameSlug: args.gameSlug,
      mode: args.mode,
      difficulty: args.difficulty,
      dailyKey,
      playerName: cleanName,
      playerUsername: args.playerUsername?.trim().slice(0, 32) || undefined,
      userId: args.userId?.trim() || undefined,
      score,
      avgDistanceKm,
      bestDistanceKm,
      roundsCount,
      perfectHits,
      createdAt: Date.now(),
    });

    return { id, score };
  },
});
