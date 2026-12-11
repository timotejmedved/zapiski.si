"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Check,
  Clock,
  Database,
  Flame,
  MessageSquare,
  Plus,
  Search,
  Trophy,
  Users,
  X,
} from "lucide-react";
import { useForum } from "@/components/providers/forum-provider";
import { useZapiski } from "@/components/providers/zapiski-provider";
import {
  FORUM_FLAIR_LABELS,
  getCommunityAccent,
  sortForumPosts,
} from "@/lib/forum-constants";
import type { ForumFlair, ForumSort, ForumTopRange } from "@/lib/types";
import { CommunityIcon } from "./community-icon";
import { ForumPostCard } from "./forum-post-card";
import { ForumShell, type ForumFeedMode } from "./forum-shell";
import { useNowMs } from "./use-now-ms";

interface ForumFeedViewProps {
  communitySlug?: string;
}

const FLAIR_KEYS = Object.keys(FORUM_FLAIR_LABELS) as ForumFlair[];

export function ForumFeedView({ communitySlug }: ForumFeedViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useZapiski();
  const {
    communities,
    posts,
    joinedCommunitySlugs,
    savedPostIds,
    isLoading,
    needsForumSeed,
    seedForum,
    toggleMembership,
  } = useForum();

  const initialTab = searchParams.get("tab");
  const [feedMode, setFeedMode] = useState<"home" | "popular" | "saved">(
    initialTab === "popular"
      ? "popular"
      : initialTab === "saved"
        ? "saved"
        : "home"
  );
  const [sort, setSort] = useState<ForumSort>("hot");
  const [topRange, setTopRange] = useState<ForumTopRange>("all");
  const [selectedFlair, setSelectedFlair] = useState<ForumFlair | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const nowMs = useNowMs();

  const communitiesBySlug = useMemo(() => {
    const map = new Map<string, (typeof communities)[number]>();
    for (const c of communities) map.set(c.slug, c);
    return map;
  }, [communities]);

  const activeCommunity = communitySlug
    ? communitiesBySlug.get(communitySlug)
    : undefined;

  const activeMode: ForumFeedMode = communitySlug ? "community" : feedMode;

  const filteredPosts = useMemo(() => {
    let list = posts;

    if (communitySlug) {
      list = list.filter((p) => p.communitySlug === communitySlug);
    } else if (feedMode === "saved") {
      list = list.filter((p) => savedPostIds.has(p.id));
    } else if (feedMode === "home" && joinedCommunitySlugs.size > 0) {
      const joinedOnly = list.filter((p) =>
        joinedCommunitySlugs.has(p.communitySlug)
      );
      if (joinedOnly.length > 0) {
        list = joinedOnly;
      }
    }

    if (selectedFlair !== "all") {
      list = list.filter((p) => p.flair === selectedFlair);
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.body.toLowerCase().includes(q) ||
          p.communityName.toLowerCase().includes(q) ||
          p.communitySlug.toLowerCase().includes(q) ||
          p.authorName.toLowerCase().includes(q) ||
          p.authorUsername.toLowerCase().includes(q) ||
          (p.institutionShortName?.toLowerCase().includes(q) ?? false)
      );
    }

    return sortForumPosts(
      list,
      sort,
      nowMs,
      topRange,
      Boolean(communitySlug)
    );
  }, [
    posts,
    communitySlug,
    feedMode,
    savedPostIds,
    joinedCommunitySlugs,
    selectedFlair,
    searchQuery,
    sort,
    nowMs,
    topRange,
  ]);

  if (communitySlug && !isLoading && !activeCommunity) {
    return (
      <ForumShell activeMode="popular">
        <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center">
          <h1 className="text-xl font-extrabold text-slate-900">
            Skupnost z/{communitySlug} ne obstaja
          </h1>
          <p className="mt-2 text-sm text-stone-600">
            Morda je bila povezava napačna ali pa skupnost še ni ustvarjena.
          </p>
          <Link
            href="/forum"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Nazaj na forum
          </Link>
        </div>
      </ForumShell>
    );
  }

  const isJoined = activeCommunity
    ? joinedCommunitySlugs.has(activeCommunity.slug)
    : false;
  const communityAccent = activeCommunity
    ? getCommunityAccent(activeCommunity.accentColor)
    : null;

  return (
    <ForumShell
      activeMode={activeMode}
      activeCommunity={activeCommunity}
      onSelectMode={
        communitySlug
          ? undefined
          : (mode) => {
              setFeedMode(mode);
            }
      }
    >
      <div className="space-y-4">
        {/* Seed banner if Convex forum tables are empty */}
        {needsForumSeed && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900">
            <span>Forum še nima začetnih skupnosti in razprav.</span>
            <button
              type="button"
              onClick={() => void seedForum()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-blue-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-800"
            >
              <Database className="h-3.5 w-3.5" />
              Napolni začetne razprave
            </button>
          </div>
        )}

        {/* Community Banner (when viewing z/<slug>) */}
        {activeCommunity && communityAccent && (
          <div className="overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-2xs">
            <div
              className={`h-24 bg-gradient-to-r ${communityAccent.banner} sm:h-28`}
            />
            <div className="px-4 pb-4 sm:px-5 sm:pb-5">
              <div className="-mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between sm:gap-4">
                <div className="flex items-end gap-3">
                  <div className="shrink-0 rounded-2xl border-4 border-white bg-white shadow-xs">
                    <CommunityIcon
                      icon={activeCommunity.icon}
                      accentColor={activeCommunity.accentColor}
                      size="lg"
                    />
                  </div>
                  <div className="min-w-0 pb-0.5">
                    <h1 className="truncate text-lg font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                      z/{activeCommunity.slug}
                    </h1>
                    <p className="truncate text-xs font-medium text-stone-500">
                      {activeCommunity.name} ·{" "}
                      {activeCommunity.membersCount.toLocaleString("sl-SI")}{" "}
                      članov
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
                  <Link
                    href={`/forum/nova?z=${activeCommunity.slug}`}
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800 sm:min-h-0 sm:text-sm"
                  >
                    <Plus className="h-4 w-4" />
                    Ustvari objavo
                  </Link>
                  <button
                    type="button"
                    onClick={() => void toggleMembership(activeCommunity.id)}
                    className={`inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors sm:min-h-0 sm:text-sm ${
                      isJoined
                        ? "border-stone-200 bg-stone-100 text-slate-800 hover:bg-stone-200/70"
                        : "border-slate-900 bg-slate-900 text-white hover:bg-slate-800"
                    }`}
                  >
                    {isJoined ? (
                      <>
                        <Check className="h-4 w-4" />
                        Pridružen/a
                      </>
                    ) : (
                      <>
                        <Users className="h-4 w-4" />
                        Pridruži se
                      </>
                    )}
                  </button>
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-stone-600">
                {activeCommunity.description}
              </p>
            </div>
          </div>
        )}

        {/* Quick Reddit-style Create Post Bar */}
        <div className="flex items-center gap-3 rounded-2xl border border-stone-200/90 bg-white p-3 shadow-2xs">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
            {(user?.displayName?.[0] ?? "Z").toUpperCase()}
          </div>
          <button
            type="button"
            onClick={() =>
              router.push(
                activeCommunity
                  ? `/forum/nova?z=${activeCommunity.slug}`
                  : "/forum/nova"
              )
            }
            className="min-w-0 flex-1 cursor-pointer truncate rounded-xl border border-stone-200 bg-stone-50/80 px-3.5 py-2.5 text-left text-sm text-stone-500 transition-colors hover:border-blue-300 hover:bg-white sm:px-4"
          >
            {activeCommunity
              ? `Ustvari objavo v z/${activeCommunity.slug}...`
              : "Postavi vprašanje ali deli nasvet..."}
          </button>
          <Link
            href={
              activeCommunity
                ? `/forum/nova?z=${activeCommunity.slug}`
                : "/forum/nova"
            }
            className="hidden shrink-0 items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 sm:inline-flex"
          >
            <Plus className="h-4 w-4" />
            Objavi
          </Link>
        </div>

        {/* Search + Sort Controls Bar */}
        <div className="space-y-3 rounded-2xl border border-stone-200/90 bg-white p-3.5 shadow-2xs">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            {/* Sort Pills (Hot / New / Top / Discussed) */}
            <div className="-mx-3.5 flex flex-nowrap items-center gap-1 overflow-x-auto px-3.5 no-scrollbar sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
              {(
                [
                  { id: "hot", label: "Vroče", icon: Flame },
                  { id: "new", label: "Novo", icon: Clock },
                  { id: "top", label: "Najboljše", icon: Trophy },
                  {
                    id: "discussed",
                    label: "Razprave",
                    icon: MessageSquare,
                  },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = sort === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSort(item.id)}
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? "bg-slate-900 text-white"
                        : "text-stone-600 hover:bg-stone-100 hover:text-slate-900"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {item.label}
                  </button>
                );
              })}

              {sort === "top" && (
                <select
                  value={topRange}
                  onChange={(e) =>
                    setTopRange(e.target.value as ForumTopRange)
                  }
                  aria-label="Časovni razpon"
                  className="ml-1 shrink-0 rounded-full border border-stone-200 bg-stone-50 px-2.5 py-1 text-xs font-semibold text-slate-700 outline-none focus:border-blue-500"
                >
                  <option value="day">Danes</option>
                  <option value="week">Ta teden</option>
                  <option value="month">Ta mesec</option>
                  <option value="all">Vse čase</option>
                </select>
              )}
            </div>

            {/* Forum Search Input */}
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="search"
                enterKeyHint="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Išči po forumu..."
                className="h-10 w-full rounded-xl border border-stone-200 bg-stone-50/70 pl-9 pr-8 text-xs text-slate-900 outline-none transition-colors focus:border-blue-600 focus:bg-white sm:h-auto sm:py-1.5"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Počisti iskanje"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-slate-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Flair Filter Chips (single horizontal scroller on mobile) */}
          <div className="-mx-3.5 flex flex-nowrap items-center gap-1.5 overflow-x-auto border-t border-stone-100 px-3.5 pt-2.5 no-scrollbar sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
            <button
              type="button"
              onClick={() => setSelectedFlair("all")}
              className={`shrink-0 cursor-pointer rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors sm:px-2.5 sm:py-1 ${
                selectedFlair === "all"
                  ? "bg-blue-700 text-white"
                  : "bg-stone-100 text-stone-600 hover:bg-stone-200/70"
              }`}
            >
              Vse oznake
            </button>
            {FLAIR_KEYS.map((flair) => (
              <button
                key={flair}
                type="button"
                onClick={() =>
                  setSelectedFlair(selectedFlair === flair ? "all" : flair)
                }
                className={`shrink-0 cursor-pointer rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors sm:px-2.5 sm:py-1 ${
                  selectedFlair === flair
                    ? "bg-blue-700 text-white"
                    : "bg-stone-100 text-stone-600 hover:bg-stone-200/70"
                }`}
              >
                {FORUM_FLAIR_LABELS[flair]}
              </button>
            ))}
          </div>
        </div>

        {/* Feed Context Subtitle when on Home / Saved */}
        {!communitySlug && feedMode === "home" && joinedCommunitySlugs.size > 0 && (
          <div className="flex items-center justify-between px-1 text-xs text-stone-500">
            <span>
              Prikazujem objave iz tvojih skupnosti ({joinedCommunitySlugs.size})
            </span>
            <button
              type="button"
              onClick={() => setFeedMode("popular")}
              className="cursor-pointer font-semibold text-blue-700 hover:underline"
            >
              Prikaži vse skupnosti →
            </button>
          </div>
        )}

        {/* Posts List */}
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-44 animate-pulse rounded-2xl border border-stone-200 bg-white"
              />
            ))}
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center">
            <p className="text-base font-bold text-slate-900">
              {feedMode === "saved" && !communitySlug
                ? "Še nimaš shranjenih objav"
                : "Ni najdenih objav za izbrane filtre"}
            </p>
            <p className="mt-1.5 text-sm text-stone-600">
              {feedMode === "saved" && !communitySlug
                ? "Klikni gumb Shrani na katerikoli objavi, da jo najdeš kasneje."
                : "Poskusi spremeniti iskalni niz ali začni novo razpravo!"}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              {(selectedFlair !== "all" || searchQuery) && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFlair("all");
                    setSearchQuery("");
                  }}
                  className="cursor-pointer rounded-xl border border-stone-200 bg-white px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                >
                  Ponastavi filtre
                </button>
              )}
              <Link
                href={
                  activeCommunity
                    ? `/forum/nova?z=${activeCommunity.slug}`
                    : "/forum/nova"
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
              >
                <Plus className="h-3.5 w-3.5" />
                Ustvari prvo objavo
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredPosts.map((post) => (
              <ForumPostCard
                key={post.id}
                post={post}
                community={communitiesBySlug.get(post.communitySlug)}
                hideCommunityPrefix={Boolean(communitySlug)}
                nowMs={nowMs}
              />
            ))}
          </div>
        )}
      </div>
    </ForumShell>
  );
}
