import type { ForumFlair, ForumPost, ForumSort, ForumTopRange } from "./types";

export const FORUM_FLAIR_LABELS: Record<ForumFlair, string> = {
  vprasanje: "Vprašanje",
  razprava: "Razprava",
  iscem_zapiske: "Iščem zapiske",
  nasvet: "Nasvet / vodič",
  izpit: "Izpit / kolokvij",
  vir: "Koristen vir",
};

export const FORUM_FLAIR_STYLES: Record<ForumFlair, string> = {
  vprasanje: "bg-blue-50 text-blue-700 border-blue-200/80",
  razprava: "bg-stone-100 text-stone-700 border-stone-200",
  iscem_zapiske: "bg-amber-50 text-amber-800 border-amber-200/80",
  nasvet: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  izpit: "bg-rose-50 text-rose-700 border-rose-200/80",
  vir: "bg-violet-50 text-violet-700 border-violet-200/80",
};

export const COMMUNITY_ACCENT_STYLES: Record<
  string,
  { badge: string; banner: string; dot: string; ring: string }
> = {
  blue: {
    badge: "bg-blue-100 text-blue-700",
    banner: "from-blue-700 via-blue-600 to-indigo-600",
    dot: "bg-blue-600",
    ring: "ring-blue-200",
  },
  emerald: {
    badge: "bg-emerald-100 text-emerald-700",
    banner: "from-emerald-700 via-emerald-600 to-teal-600",
    dot: "bg-emerald-600",
    ring: "ring-emerald-200",
  },
  amber: {
    badge: "bg-amber-100 text-amber-800",
    banner: "from-amber-600 via-orange-600 to-amber-700",
    dot: "bg-amber-600",
    ring: "ring-amber-200",
  },
  violet: {
    badge: "bg-violet-100 text-violet-700",
    banner: "from-violet-700 via-purple-600 to-indigo-600",
    dot: "bg-violet-600",
    ring: "ring-violet-200",
  },
  rose: {
    badge: "bg-rose-100 text-rose-700",
    banner: "from-rose-700 via-rose-600 to-orange-600",
    dot: "bg-rose-600",
    ring: "ring-rose-200",
  },
  orange: {
    badge: "bg-orange-100 text-orange-700",
    banner: "from-orange-600 via-orange-500 to-amber-600",
    dot: "bg-orange-600",
    ring: "ring-orange-200",
  },
  teal: {
    badge: "bg-teal-100 text-teal-700",
    banner: "from-teal-700 via-teal-600 to-cyan-600",
    dot: "bg-teal-600",
    ring: "ring-teal-200",
  },
};

export function getCommunityAccent(color: string) {
  return COMMUNITY_ACCENT_STYLES[color] ?? COMMUNITY_ACCENT_STYLES.blue;
}

/**
 * Classic Reddit-style hot ranking: balances net score with post age (gravity decay).
 */
export function computeHotScore(post: Pick<ForumPost, "score" | "commentsCount" | "createdAt">, nowMs: number): number {
  const ageHours = Math.max(0, (nowMs - post.createdAt) / (1000 * 60 * 60));
  const engagement = post.score + post.commentsCount * 0.4;
  const sign = engagement >= 0 ? 1 : -1;
  const magnitude = Math.log10(Math.max(Math.abs(engagement), 1) + 1);
  return (sign * magnitude * 10) / Math.pow(ageHours + 2, 1.35);
}

export function sortForumPosts(
  posts: ForumPost[],
  sort: ForumSort,
  nowMs: number,
  topRange: ForumTopRange = "all",
  respectPinned = false
): ForumPost[] {
  const effectiveNow =
    nowMs > 0
      ? nowMs
      : posts.reduce((max, p) => Math.max(max, p.createdAt), 0);

  const rangeMs: Record<ForumTopRange, number> = {
    day: 24 * 60 * 60 * 1000,
    week: 7 * 24 * 60 * 60 * 1000,
    month: 30 * 24 * 60 * 60 * 1000,
    all: Infinity,
  };

  let list = [...posts];
  if (sort === "top" && topRange !== "all" && effectiveNow > 0) {
    const cutoff = effectiveNow - rangeMs[topRange];
    list = list.filter((p) => p.createdAt >= cutoff);
  }

  list.sort((a, b) => {
    if (respectPinned && a.isPinned !== b.isPinned) {
      return a.isPinned ? -1 : 1;
    }
    if (sort === "new") return b.createdAt - a.createdAt;
    if (sort === "top") return b.score - a.score || b.createdAt - a.createdAt;
    if (sort === "discussed") {
      return b.commentsCount - a.commentsCount || b.score - a.score;
    }
    return computeHotScore(b, effectiveNow) - computeHotScore(a, effectiveNow);
  });

  return list;
}

export function formatTimeAgo(timestamp: number, nowMs: number): string {
  if (!nowMs) {
    return new Intl.DateTimeFormat("sl-SI", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Europe/Ljubljana",
    }).format(new Date(timestamp));
  }
  const diffSec = Math.max(0, Math.floor((nowMs - timestamp) / 1000));
  if (diffSec < 60) return "pravkar";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `pred ${diffMin} min`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `pred ${diffHours} h`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return "včeraj";
  if (diffDays < 30) return `pred ${diffDays} dnevi`;
  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths < 12) return `pred ${diffMonths} mes.`;
  return new Intl.DateTimeFormat("sl-SI", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Europe/Ljubljana",
  }).format(new Date(timestamp));
}

export function formatScore(score: number): string {
  if (Math.abs(score) >= 1000) {
    return `${(score / 1000).toFixed(1)}k`;
  }
  return String(score);
}
