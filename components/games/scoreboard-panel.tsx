"use client";

import { useQuery } from "convex/react";
import { Award, Calendar, Crown, Medal, Target, Trophy } from "lucide-react";
import { api } from "@/convex/_generated/api";
import {
  DIFFICULTY_META,
  formatKm,
  type GameDifficulty,
  type GameMode,
} from "@/lib/slovenian-towns";
import { formatRelativeDate } from "@/lib/constants";

export interface LeaderboardRow {
  id: string;
  mode: GameMode;
  difficulty: GameDifficulty;
  dailyKey?: string;
  playerName: string;
  playerUsername?: string;
  userId?: string;
  score: number;
  avgDistanceKm: number;
  bestDistanceKm: number;
  roundsCount: number;
  perfectHits: number;
  createdAt: number;
}

export type ScoreboardTab = "daily" | GameDifficulty;

interface ScoreboardPanelProps {
  isConvexLive: boolean;
  activeTab: ScoreboardTab;
  onSelectTab: (tab: ScoreboardTab) => void;
  dailyKey: string;
  localEntries: LeaderboardRow[];
  highlightedScoreId: string | null;
  personalBest: number | null;
}

function LiveLeaderboardQuery({
  activeTab,
  dailyKey,
  highlightedScoreId,
}: {
  activeTab: ScoreboardTab;
  dailyKey: string;
  highlightedScoreId: string | null;
}) {
  const mode: GameMode = activeTab === "daily" ? "daily" : "classic";
  const difficulty: GameDifficulty =
    activeTab === "daily" ? "hard" : activeTab;

  const liveRows = useQuery(api.games.listLeaderboard, {
    gameSlug: "slovenija-kraji",
    mode,
    difficulty,
    dailyKey: mode === "daily" ? dailyKey : undefined,
    limit: 20,
  });

  if (liveRows === undefined) {
    return (
      <div className="space-y-2 py-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="h-12 animate-pulse rounded-xl bg-stone-100"
          />
        ))}
      </div>
    );
  }

  const mapped: LeaderboardRow[] = liveRows.map((row) => ({
    id: String(row._id),
    mode: row.mode,
    difficulty: row.difficulty,
    dailyKey: row.dailyKey,
    playerName: row.playerName,
    playerUsername: row.playerUsername,
    userId: row.userId,
    score: row.score,
    avgDistanceKm: row.avgDistanceKm,
    bestDistanceKm: row.bestDistanceKm,
    roundsCount: row.roundsCount,
    perfectHits: row.perfectHits,
    createdAt: row.createdAt,
  }));

  return (
    <LeaderboardList rows={mapped} highlightedScoreId={highlightedScoreId} />
  );
}

function LeaderboardList({
  rows,
  highlightedScoreId,
}: {
  rows: LeaderboardRow[];
  highlightedScoreId: string | null;
}) {
  if (rows.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-stone-200 bg-[#FAF9F6] px-4 py-8 text-center">
        <Trophy className="mx-auto h-7 w-7 text-stone-300" />
        <p className="mt-2.5 text-sm font-semibold text-slate-800">
          Lestvica je še prazna
        </p>
        <p className="mt-1 text-xs text-stone-500">
          Dokončaj vseh 10 krogov in postavi prvi rezultat na tej lestvici!
        </p>
      </div>
    );
  }

  return (
    <ol className="space-y-2">
      {rows.map((entry, idx) => {
        const rank = idx + 1;
        const isHighlighted = highlightedScoreId === entry.id;

        return (
          <li
            key={entry.id}
            className={`flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 transition-colors ${
              isHighlighted
                ? "border-blue-300 bg-blue-50/70 ring-1 ring-blue-200"
                : rank === 1
                  ? "border-amber-200/90 bg-amber-50/40"
                  : "border-stone-200/80 bg-white hover:border-stone-300/90"
            }`}
          >
            <div className="flex min-w-0 items-center gap-3">
              <span
                className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold ${
                  rank === 1
                    ? "bg-amber-400 text-amber-950"
                    : rank === 2
                      ? "bg-slate-200 text-slate-800"
                      : rank === 3
                        ? "bg-orange-200 text-orange-950"
                        : "bg-stone-100 text-stone-500"
                }`}
              >
                {rank === 1 ? (
                  <Crown className="h-3.5 w-3.5" />
                ) : rank <= 3 ? (
                  <Medal className="h-3.5 w-3.5" />
                ) : (
                  rank
                )}
              </span>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-sm font-semibold text-slate-900">
                    {entry.playerName}
                  </span>
                  {entry.userId && (
                    <span
                      title="Prijavljen uporabnik Zapiski.si"
                      className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[9px] font-bold text-blue-700"
                    >
                      ✓
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-stone-500">
                  <span>povp. {formatKm(entry.avgDistanceKm)}</span>
                  {entry.perfectHits > 0 && (
                    <span className="inline-flex items-center gap-0.5 font-medium text-emerald-700">
                      <Target className="h-3 w-3" />
                      {entry.perfectHits}×
                    </span>
                  )}
                  <span className="text-stone-400">
                    · {formatRelativeDate(entry.createdAt)}
                  </span>
                </div>
              </div>
            </div>

            <div className="shrink-0 text-right">
              <div className="font-mono text-sm font-bold text-slate-900">
                {entry.score.toLocaleString("sl-SI")}
              </div>
              <div className="text-[10px] font-medium uppercase tracking-wider text-stone-400">
                točk
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

const TABS: { key: ScoreboardTab; label: string }[] = [
  { key: "daily", label: "Dnevni" },
  { key: "easy", label: DIFFICULTY_META.easy.label },
  { key: "medium", label: DIFFICULTY_META.medium.label },
  { key: "hard", label: DIFFICULTY_META.hard.label },
];

export function ScoreboardPanel({
  isConvexLive,
  activeTab,
  onSelectTab,
  dailyKey,
  localEntries,
  highlightedScoreId,
  personalBest,
}: ScoreboardPanelProps) {
  const filteredLocal = localEntries
    .filter((entry) =>
      activeTab === "daily"
        ? entry.mode === "daily" && entry.dailyKey === dailyKey
        : entry.mode === "classic" && entry.difficulty === activeTab
    )
    .sort((a, b) => b.score - a.score || a.avgDistanceKm - b.avgDistanceKm)
    .slice(0, 20);

  return (
    <aside className="flex flex-col gap-4">
      <div className="rounded-3xl border border-stone-200/90 bg-white p-5 shadow-2xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <Trophy className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Lestvica najboljših
              </h2>
              <p className="text-xs text-stone-500">
                {activeTab === "daily"
                  ? `Dnevni izziv · ${dailyKey}`
                  : `Klasična igra · ${DIFFICULTY_META[activeTab].label}`}
              </p>
            </div>
          </div>
          {activeTab === "daily" && (
            <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
              <Calendar className="h-3 w-3" />
              Danes
            </span>
          )}
        </div>

        {/* Mode / Difficulty filter tabs */}
        <div className="mt-4 grid grid-cols-4 gap-1 rounded-xl bg-stone-100 p-1">
          {TABS.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => onSelectTab(tab.key)}
                className={`min-h-[34px] cursor-pointer truncate rounded-lg px-1.5 py-1.5 text-[11px] font-semibold transition-all sm:min-h-0 sm:px-2 sm:text-xs ${
                  active
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-stone-600 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Personal best strip */}
        {personalBest !== null && (
          <div className="mt-3.5 flex items-center justify-between rounded-xl border border-stone-200/80 bg-[#FAF9F6] px-3.5 py-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-stone-600">
              <Award className="h-3.5 w-3.5 text-blue-700" />
              Tvoj osebni rekord
            </span>
            <span className="font-mono font-bold text-slate-900">
              {personalBest.toLocaleString("sl-SI")} / 10.000
            </span>
          </div>
        )}

        {/* Leaderboard rows */}
        <div className="mt-4 max-h-[430px] overflow-y-auto pr-0.5">
          {isConvexLive && dailyKey ? (
            <LiveLeaderboardQuery
              activeTab={activeTab}
              dailyKey={dailyKey}
              highlightedScoreId={highlightedScoreId}
            />
          ) : (
            <LeaderboardList
              rows={filteredLocal}
              highlightedScoreId={highlightedScoreId}
            />
          )}
        </div>
      </div>

      {/* Scoring rules card */}
      <div className="rounded-3xl border border-stone-200/90 bg-white p-5 shadow-2xs">
        <h3 className="text-sm font-bold text-slate-900">Kako deluje točkovanje?</h3>
        <ul className="mt-3 space-y-2 text-xs leading-relaxed text-stone-600">
          <li className="flex items-start gap-2">
            <span className="mt-0.5 inline-block h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
            <span>
              <strong className="text-slate-800">Do 3 km:</strong> 1.000 točk
              (Zadetek v polno!)
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-0.5 inline-block h-2 w-2 shrink-0 rounded-full bg-green-600" />
            <span>
              <strong className="text-slate-800">Okoli 10 km:</strong> ~800 točk
              — odlično poznavanje Slovenije.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-0.5 inline-block h-2 w-2 shrink-0 rounded-full bg-amber-500" />
            <span>
              <strong className="text-slate-800">Okoli 25 km:</strong> ~500 točk
              — pravilna regija, malo mimo kraja.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-0.5 inline-block h-2 w-2 shrink-0 rounded-full bg-blue-700" />
            <span>
              <strong className="text-slate-800">Dnevni izziv:</strong> vsak dan
              istih 10 krajev za vse igralce.
            </span>
          </li>
        </ul>
      </div>
    </aside>
  );
}
