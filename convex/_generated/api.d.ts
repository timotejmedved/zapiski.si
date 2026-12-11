/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as comments from "../comments.js";
import type * as feedback from "../feedback.js";
import type * as forum from "../forum.js";
import type * as games from "../games.js";
import type * as institutions from "../institutions.js";
import type * as newsletter from "../newsletter.js";
import type * as notes from "../notes.js";
import type * as programs from "../programs.js";
import type * as reports from "../reports.js";
import type * as seed from "../seed.js";
import type * as subjects from "../subjects.js";
import type * as users from "../users.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  comments: typeof comments;
  feedback: typeof feedback;
  forum: typeof forum;
  games: typeof games;
  institutions: typeof institutions;
  newsletter: typeof newsletter;
  notes: typeof notes;
  programs: typeof programs;
  reports: typeof reports;
  seed: typeof seed;
  subjects: typeof subjects;
  users: typeof users;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
