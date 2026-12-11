"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useMutation } from "convex/react";
import {
  ArrowRight,
  Calendar,
  Check,
  Compass,
  Gamepad2,
  MapPin,
  RotateCcw,
  Share2,
  Sparkles,
  Target,
  Trophy,
} from "lucide-react";
import { api } from "@/convex/_generated/api";
import { useZapiski } from "@/components/providers/zapiski-provider";
import {
  haversineDistanceKm,
  projectSloveniaCoords,
} from "@/lib/slovenia-map-data";
import {
  DIFFICULTY_META,
  MAX_TOTAL_SCORE,
  PERFECT_HIT_THRESHOLD_KM,
  ROUNDS_PER_GAME,
  SLOVENIAN_TOWNS,
  calculateRoundScore,
  formatKm,
  getAccuracyFeedback,
  getTodayDailyKey,
  pickTownsForGame,
  type GameDifficulty,
  type GameMode,
  type SlovenianTown,
} from "@/lib/slovenian-towns";
import { SloveniaGameMap, type RoundResult } from "./slovenia-game-map";
import {
  ScoreboardPanel,
  type LeaderboardRow,
  type ScoreboardTab,
} from "./scoreboard-panel";

const LOCAL_SCORES_KEY = "zapiski_game_slovenija_scores_v1";
const LOCAL_NICKNAME_KEY = "zapiski_game_nickname_v1";

interface SubmitPayload {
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
}

/**
 * Isolated Convex mutation hook so it only mounts when ConvexProvider is active.
 */
function LiveScoreSubmitter({
  submitRef,
}: {
  submitRef: React.MutableRefObject<
    ((payload: SubmitPayload) => Promise<string>) | null
  >;
}) {
  const mutate = useMutation(api.games.submitScore);

  useEffect(() => {
    submitRef.current = async (payload: SubmitPayload) => {
      const res = await mutate({
        gameSlug: "slovenija-kraji",
        mode: payload.mode,
        difficulty: payload.difficulty,
        dailyKey: payload.dailyKey,
        playerName: payload.playerName,
        playerUsername: payload.playerUsername,
        userId: payload.userId,
        score: payload.score,
        avgDistanceKm: payload.avgDistanceKm,
        bestDistanceKm: payload.bestDistanceKm,
        roundsCount: payload.roundsCount,
        perfectHits: payload.perfectHits,
      });
      return String(res.id);
    };
    return () => {
      submitRef.current = null;
    };
  }, [mutate, submitRef]);

  return null;
}

function loadLocalScores(): LeaderboardRow[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_SCORES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LeaderboardRow[]) : [];
  } catch {
    return [];
  }
}

function saveLocalScores(rows: LeaderboardRow[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      LOCAL_SCORES_KEY,
      JSON.stringify(rows.slice(0, 100))
    );
  } catch {
    // ignore storage quota issues
  }
}

const emptySubscribe = () => () => {};

function loadSavedNickname(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const saved = window.localStorage.getItem(LOCAL_NICKNAME_KEY);
    return saved && saved.trim().length > 0 ? saved : null;
  } catch {
    return null;
  }
}

export function SloveniaTownGame() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!isClient) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">
          <Gamepad2 className="h-3.5 w-3.5" />
          Zapiski.si Igre · Geografija Slovenije
        </div>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Kje je ta kraj?
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-stone-600">
          Preizkusi svoje poznavanje slovenskih krajev! Pokažemo ti ime kraja,
          ti pa klikneš na zemljevid Slovenije. Bližje kot si, več točk
          osvojiš ({SLOVENIAN_TOWNS.length} slovenskih krajev).
        </p>
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="h-[560px] animate-pulse rounded-3xl border border-stone-200/90 bg-white lg:col-span-8" />
          <div className="h-[560px] animate-pulse rounded-3xl border border-stone-200/90 bg-white lg:col-span-4" />
        </div>
      </div>
    );
  }

  return <SloveniaTownGameClient />;
}

function SloveniaTownGameClient() {
  const { isConvexLive, user } = useZapiski();
  const liveSubmitRef = useRef<
    ((payload: SubmitPayload) => Promise<string>) | null
  >(null);

  const [gameId, setGameId] = useState(1);
  const [mode, setMode] = useState<GameMode>("classic");
  const [difficulty, setDifficulty] = useState<GameDifficulty>("easy");
  const [dailyKey, setDailyKey] = useState<string>(() => getTodayDailyKey());
  const [towns, setTowns] = useState<SlovenianTown[]>(() =>
    pickTownsForGame("classic", "easy", ROUNDS_PER_GAME, getTodayDailyKey())
  );
  const [roundIndex, setRoundIndex] = useState(0);
  const [results, setResults] = useState<RoundResult[]>([]);
  const [phase, setPhase] = useState<
    "loading" | "guessing" | "revealed" | "finished"
  >("guessing");

  const [scoreboardTab, setScoreboardTab] = useState<ScoreboardTab>("easy");
  const [localScores, setLocalScores] = useState<LeaderboardRow[]>(() =>
    loadLocalScores()
  );
  const [highlightedRound, setHighlightedRound] = useState<number | null>(null);

  // End-of-game scoreboard submission state
  const [customPlayerName, setCustomPlayerName] = useState<string | null>(() =>
    loadSavedNickname()
  );
  const effectivePlayerName = customPlayerName ?? user?.displayName ?? "";
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedScoreId, setSubmittedScoreId] = useState<string | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  const startNewGame = useCallback(
    (nextMode: GameMode, nextDifficulty: GameDifficulty) => {
      const today = getTodayDailyKey();
      setDailyKey(today);
      setGameId((id) => id + 1);
      setMode(nextMode);
      setDifficulty(nextDifficulty);
      setScoreboardTab(nextMode === "daily" ? "daily" : nextDifficulty);
      setTowns(
        pickTownsForGame(nextMode, nextDifficulty, ROUNDS_PER_GAME, today)
      );
      setRoundIndex(0);
      setResults([]);
      setHighlightedRound(null);
      setSubmitError(null);
      setSubmittedScoreId(null);
      setCopiedShare(false);
      setPhase("guessing");
    },
    []
  );

  const currentTown = towns[roundIndex] ?? null;
  const currentResult =
    phase === "revealed" ? results[results.length - 1] ?? null : null;

  const totalScore = useMemo(
    () => results.reduce((acc, r) => acc + r.points, 0),
    [results]
  );

  const avgDistanceKm = useMemo(() => {
    if (results.length === 0) return 0;
    return (
      results.reduce((acc, r) => acc + r.distanceKm, 0) / results.length
    );
  }, [results]);

  const bestRound = useMemo(() => {
    if (results.length === 0) return null;
    return [...results].sort((a, b) => a.distanceKm - b.distanceKm)[0];
  }, [results]);

  const perfectHits = useMemo(
    () =>
      results.filter((r) => r.distanceKm <= PERFECT_HIT_THRESHOLD_KM).length,
    [results]
  );

  const personalBest = useMemo(() => {
    const matching = localScores.filter((entry) =>
      scoreboardTab === "daily"
        ? entry.mode === "daily" && entry.dailyKey === dailyKey
        : entry.mode === "classic" && entry.difficulty === scoreboardTab
    );
    if (matching.length === 0) return null;
    return Math.max(...matching.map((e) => e.score));
  }, [localScores, scoreboardTab, dailyKey]);

  const handleMapGuess = useCallback(
    (guess: { x: number; y: number; latitude: number; longitude: number }) => {
      if (phase !== "guessing" || !currentTown) return;

      const distanceKm = haversineDistanceKm(
        guess.latitude,
        guess.longitude,
        currentTown.latitude,
        currentTown.longitude
      );
      const points = calculateRoundScore(distanceKm);
      const targetCoords = projectSloveniaCoords(
        currentTown.latitude,
        currentTown.longitude
      );

      const roundResult: RoundResult = {
        roundNumber: roundIndex + 1,
        town: currentTown,
        guessLat: guess.latitude,
        guessLon: guess.longitude,
        guessX: guess.x,
        guessY: guess.y,
        targetX: targetCoords.x,
        targetY: targetCoords.y,
        distanceKm,
        points,
      };

      setResults((prev) => [...prev, roundResult]);
      setPhase("revealed");
    },
    [phase, currentTown, roundIndex]
  );

  const handleNextRound = useCallback(() => {
    if (phase !== "revealed") return;
    if (roundIndex + 1 >= towns.length) {
      setPhase("finished");
      setScoreboardTab(mode === "daily" ? "daily" : difficulty);
    } else {
      setRoundIndex((i) => i + 1);
      setPhase("guessing");
    }
  }, [phase, roundIndex, towns.length, mode, difficulty]);

  // Keyboard shortcut: Enter or Space advances to next round after reveal
  useEffect(() => {
    if (phase !== "revealed") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "BUTTON") return;
        e.preventDefault();
        handleNextRound();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase, handleNextRound]);

  async function handleSaveScore(e: React.FormEvent) {
    e.preventDefault();
    if (submittedScoreId || submitting || results.length === 0) return;

    const cleanName = effectivePlayerName.trim().replace(/\s+/g, " ");
    if (cleanName.length < 2) {
      setSubmitError("Vpiši ime ali vzdevek (vsaj 2 znaka).");
      return;
    }

    setSubmitError(null);
    setSubmitting(true);

    const effectiveDifficulty: GameDifficulty =
      mode === "daily" ? "hard" : difficulty;
    const bestDistanceKm = bestRound?.distanceKm ?? 0;

    try {
      window.localStorage.setItem(LOCAL_NICKNAME_KEY, cleanName);

      let savedId = `local-${Date.now()}`;
      if (isConvexLive && liveSubmitRef.current) {
        savedId = await liveSubmitRef.current({
          mode,
          difficulty: effectiveDifficulty,
          dailyKey: mode === "daily" ? dailyKey : undefined,
          playerName: cleanName,
          playerUsername: user?.username,
          userId: user?.id,
          score: totalScore,
          avgDistanceKm,
          bestDistanceKm,
          roundsCount: results.length,
          perfectHits,
        });
      }

      const newLocalRow: LeaderboardRow = {
        id: savedId,
        mode,
        difficulty: effectiveDifficulty,
        dailyKey: mode === "daily" ? dailyKey : undefined,
        playerName: cleanName,
        playerUsername: user?.username,
        userId: user?.id,
        score: totalScore,
        avgDistanceKm,
        bestDistanceKm,
        roundsCount: results.length,
        perfectHits,
        createdAt: Date.now(),
      };

      const nextLocal = [newLocalRow, ...localScores];
      setLocalScores(nextLocal);
      saveLocalScores(nextLocal);
      setSubmittedScoreId(savedId);
      setScoreboardTab(mode === "daily" ? "daily" : difficulty);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Shranjevanje rezultata ni uspelo. Poskusi znova."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleShareResult() {
    const emojis = results
      .map((r) => getAccuracyFeedback(r.distanceKm).emoji)
      .join("");
    const modeLabel =
      mode === "daily"
        ? `Dnevni izziv (${dailyKey})`
        : `Klasična (${DIFFICULTY_META[difficulty].label})`;
    const text = [
      `🇸🇮 Zapiski.si · Kje je ta kraj?`,
      `${modeLabel}`,
      `Rezultat: ${totalScore.toLocaleString("sl-SI")} / ${MAX_TOTAL_SCORE.toLocaleString("sl-SI")} točk (povp. ${formatKm(avgDistanceKm)})`,
      emojis,
      `https://zapiski.si/igre`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 2500);
    } catch {
      // ignore clipboard errors on restricted contexts
    }
  }

  const feedback = currentResult
    ? getAccuracyFeedback(currentResult.distanceKm)
    : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {isConvexLive && <LiveScoreSubmitter submitRef={liveSubmitRef} />}

      {/* Page Header */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">
            <Gamepad2 className="h-3.5 w-3.5" />
            Zapiski.si Igre · Geografija Slovenije
          </div>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Kje je ta kraj?
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-stone-600">
            Preizkusi svoje poznavanje slovenskih krajev! Pokažemo ti ime kraja,
            ti pa klikneš na zemljevid Slovenije. Bližje kot si, več točk
            osvojiš ({SLOVENIAN_TOWNS.length} slovenskih krajev).
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <button
            type="button"
            onClick={() => startNewGame("classic", difficulty)}
            className={`inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all sm:min-h-0 sm:text-sm ${
              mode === "classic"
                ? "border-slate-900 bg-slate-900 text-white shadow-xs"
                : "border-stone-200 bg-white text-slate-700 hover:border-stone-300 hover:bg-stone-50"
            }`}
          >
            <Compass className="h-4 w-4 shrink-0" />
            Klasična igra
          </button>
          <button
            type="button"
            onClick={() => startNewGame("daily", "hard")}
            className={`inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all sm:min-h-0 sm:text-sm ${
              mode === "daily"
                ? "border-blue-700 bg-blue-700 text-white shadow-xs"
                : "border-stone-200 bg-white text-slate-700 hover:border-stone-300 hover:bg-stone-50"
            }`}
          >
            <Calendar className="h-4 w-4 shrink-0" />
            Dnevni izziv
          </button>
        </div>
      </div>

      {/* Difficulty Bar (Classic Mode) or Daily Banner */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200/90 bg-white px-4 py-3 shadow-2xs">
        {mode === "classic" ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-stone-400">
              Težavnost:
            </span>
            {(["easy", "medium", "hard"] as GameDifficulty[]).map((level) => {
              const active = difficulty === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => startNewGame("classic", level)}
                  className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? DIFFICULTY_META[level].badgeClass
                      : "border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100"
                  }`}
                >
                  {DIFFICULTY_META[level].label}
                </button>
              );
            })}
            <span className="hidden text-xs text-stone-500 md:inline">
              · {DIFFICULTY_META[difficulty].shortDesc}
            </span>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-600">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 font-semibold text-blue-800">
              <Sparkles className="h-3.5 w-3.5" />
              Dnevni izziv · {dailyKey || "Danes"}
            </span>
            <span>
              Vseh 10 krajev je danes enakih za vse igralce — primerjaj svoj
              rezultat na dnevni lestvici!
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={() => startNewGame(mode, difficulty)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-200 bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-stone-300 hover:bg-stone-100"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Nova igra
        </button>
      </div>

      {/* Main Grid: Game Canvas + Scoreboard */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Game Card */}
        <div className="flex flex-col gap-5 lg:col-span-8">
          <div className="overflow-hidden rounded-3xl border border-stone-200/90 bg-white shadow-2xs">
            {/* Active Game HUD Bar */}
            <div className="border-b border-stone-200/80 bg-[#FAF9F6] px-4 py-3.5 sm:px-5 sm:py-4">
              <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
                <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                  <span
                    className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-white shadow-xs sm:h-11 sm:w-11 ${
                      phase === "finished"
                        ? "bg-amber-500"
                        : phase === "revealed"
                          ? "bg-emerald-600"
                          : "bg-blue-700"
                    }`}
                  >
                    {phase === "finished" ? (
                      <Trophy className="h-5 w-5" />
                    ) : phase === "revealed" ? (
                      <Target className="h-5 w-5" />
                    ) : (
                      <MapPin className="h-5 w-5" />
                    )}
                  </span>

                  <div className="min-w-0">
                    {phase === "finished" ? (
                      <>
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-700 sm:text-xs">
                          Igra končana · {results.length} / {ROUNDS_PER_GAME}{" "}
                          krogov
                        </div>
                        <div className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                          {totalScore.toLocaleString("sl-SI")} /{" "}
                          {MAX_TOTAL_SCORE.toLocaleString("sl-SI")} točk
                        </div>
                      </>
                    ) : currentTown ? (
                      <>
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 sm:text-xs">
                          {phase === "revealed"
                            ? `Krog ${roundIndex + 1} / ${towns.length} · Rezultat`
                            : `Krog ${roundIndex + 1} / ${towns.length} · Poišči kraj`}
                        </div>
                        <div className="flex flex-wrap items-baseline gap-1.5 sm:gap-2">
                          <span className="truncate text-xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                            {currentTown.name}
                          </span>
                          {phase === "revealed" && (
                            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 sm:px-2.5 sm:text-xs">
                              {currentTown.region}
                            </span>
                          )}
                        </div>
                      </>
                    ) : (
                      <div className="h-8 w-44 animate-pulse rounded-lg bg-stone-200" />
                    )}
                  </div>
                </div>

                {/* Live Score & Avg Distance Counters */}
                <div className="flex shrink-0 items-center gap-3 sm:gap-4">
                  <div className="text-right">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-stone-400 sm:text-[11px]">
                      Točke
                    </div>
                    <div className="font-mono text-base font-extrabold text-slate-900 sm:text-lg">
                      {totalScore.toLocaleString("sl-SI")}
                    </div>
                  </div>
                  {results.length > 0 && (
                    <div className="border-l border-stone-200 pl-3 text-right sm:pl-4">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-stone-400 sm:text-[11px]">
                        Povp. napaka
                      </div>
                      <div className="font-mono text-base font-bold text-slate-700 sm:text-lg">
                        {formatKm(avgDistanceKm)}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* 10-step Progress Pills */}
              <div className="mt-3.5 grid grid-cols-10 gap-1.5">
                {Array.from({ length: ROUNDS_PER_GAME }).map((_, idx) => {
                  const res = results[idx];
                  const isCurrent =
                    idx === roundIndex && phase !== "finished";
                  let barColor = "bg-stone-200";
                  if (res) {
                    const tone = getAccuracyFeedback(res.distanceKm).tone;
                    barColor =
                      tone === "perfect"
                        ? "bg-emerald-500"
                        : tone === "great"
                          ? "bg-green-500"
                          : tone === "good"
                            ? "bg-amber-400"
                            : tone === "ok"
                              ? "bg-orange-400"
                              : "bg-rose-500";
                  } else if (isCurrent) {
                    barColor = "bg-blue-600";
                  }

                  return (
                    <div
                      key={idx}
                      title={
                        res
                          ? `${res.town.name}: ${formatKm(res.distanceKm)} (+${res.points})`
                          : `Krog ${idx + 1}`
                      }
                      className={`h-2 rounded-full transition-all ${barColor} ${
                        isCurrent ? "ring-2 ring-blue-200" : ""
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            {/* Interactive SVG Map */}
            <SloveniaGameMap
              key={
                phase === "finished"
                  ? `${gameId}-summary`
                  : `${gameId}-${roundIndex}`
              }
              phase={phase}
              mode={mode}
              difficulty={difficulty}
              currentResult={currentResult}
              allResults={results}
              highlightedRound={highlightedRound}
              onMapGuess={handleMapGuess}
            />

            {/* Reveal Action Banner */}
            {phase === "revealed" && currentResult && feedback && (
              <div className="border-t border-stone-200/90 bg-white px-5 py-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          feedback.tone === "perfect"
                            ? "bg-emerald-100 text-emerald-800"
                            : feedback.tone === "great"
                              ? "bg-green-100 text-green-800"
                              : feedback.tone === "good"
                                ? "bg-amber-100 text-amber-800"
                                : feedback.tone === "ok"
                                  ? "bg-orange-100 text-orange-800"
                                  : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {feedback.emoji} {feedback.label}
                      </span>
                      <span className="font-mono text-sm font-bold text-slate-900">
                        {formatKm(currentResult.distanceKm)} stran
                      </span>
                      <span className="rounded-md bg-blue-50 px-2 py-0.5 font-mono text-xs font-bold text-blue-700">
                        +{currentResult.points.toLocaleString("sl-SI")} točk
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-stone-600">
                      <strong className="text-slate-800">
                        {currentResult.town.name}
                      </strong>{" "}
                      ({currentResult.town.region}) — {currentResult.town.fact}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-col items-stretch gap-1 sm:items-end">
                    <button
                      type="button"
                      onClick={handleNextRound}
                      className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-800 sm:min-h-0"
                    >
                      {roundIndex + 1 >= towns.length
                        ? "Končni rezultat"
                        : "Naslednji kraj"}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <span className="hidden text-[11px] text-stone-400 sm:inline">
                      ali pritisni Enter / Preslednico
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* End-of-Game Summary + Score Submission + Round Breakdown */}
          {phase === "finished" && (
            <div className="space-y-5">
              {/* Summary Metrics + Scoreboard Submission */}
              <div className="rounded-3xl border border-stone-200/90 bg-white p-6 shadow-2xs">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-2xl border border-stone-200/80 bg-[#FAF9F6] p-3.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                      Skupaj točk
                    </div>
                    <div className="mt-1 font-mono text-xl font-extrabold text-blue-700">
                      {totalScore.toLocaleString("sl-SI")}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-stone-200/80 bg-[#FAF9F6] p-3.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                      Povp. razdalja
                    </div>
                    <div className="mt-1 font-mono text-xl font-extrabold text-slate-900">
                      {formatKm(avgDistanceKm)}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-stone-200/80 bg-[#FAF9F6] p-3.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                      Najbližji ugib
                    </div>
                    <div className="mt-1 truncate font-mono text-base font-extrabold text-emerald-700">
                      {bestRound ? formatKm(bestRound.distanceKm) : "—"}
                    </div>
                    {bestRound && (
                      <div className="truncate text-[11px] text-stone-500">
                        {bestRound.town.name}
                      </div>
                    )}
                  </div>
                  <div className="rounded-2xl border border-stone-200/80 bg-[#FAF9F6] p-3.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                      V polno (&lt;3 km)
                    </div>
                    <div className="mt-1 font-mono text-xl font-extrabold text-slate-900">
                      {perfectHits} / {results.length}
                    </div>
                  </div>
                </div>

                {/* Save to Scoreboard Form */}
                <div className="mt-5 rounded-2xl border border-blue-100 bg-blue-50/50 p-4">
                  {submittedScoreId ? (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-white">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                        Rezultat je shranjen na lestvico!
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void handleShareResult()}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-stone-50"
                        >
                          {copiedShare ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                              Kopirano!
                            </>
                          ) : (
                            <>
                              <Share2 className="h-3.5 w-3.5" />
                              Deli rezultat
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => startNewGame(mode, difficulty)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Igraj ponovno
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form
                      onSubmit={handleSaveScore}
                      className="flex flex-col gap-3 sm:flex-row sm:items-end"
                    >
                      <div className="flex-1">
                        <label
                          htmlFor="game-player-name"
                          className="block text-xs font-semibold text-slate-700"
                        >
                          Vpiši svoje ime za objavo na lestvici najboljših
                        </label>
                        <input
                          id="game-player-name"
                          type="text"
                          maxLength={32}
                          value={effectivePlayerName}
                          onChange={(e) => setCustomPlayerName(e.target.value)}
                          placeholder="Npr. Ana K. ali @geograf"
                          className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-stone-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
                        />
                        {submitError && (
                          <p className="mt-1 text-xs font-medium text-rose-600">
                            {submitError}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="submit"
                          disabled={submitting}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-800 disabled:opacity-50"
                        >
                          <Trophy className="h-4 w-4" />
                          {submitting ? "Shranjujem…" : "Objavi na lestvico"}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleShareResult()}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-stone-50"
                        >
                          {copiedShare ? (
                            <>
                              <Check className="h-4 w-4 text-emerald-600" />
                              Kopirano
                            </>
                          ) : (
                            <>
                              <Share2 className="h-4 w-4" />
                              Deli
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => startNewGame(mode, difficulty)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-stone-50"
                        >
                          <RotateCcw className="h-4 w-4" />
                          Znova
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>

              {/* Round-by-Round Table (tap or hover highlights on map!) */}
              <div className="overflow-hidden rounded-3xl border border-stone-200/90 bg-white shadow-2xs">
                <div className="border-b border-stone-200/80 bg-[#FAF9F6] px-4 py-3 sm:px-5">
                  <h3 className="text-sm font-bold text-slate-900">
                    Pregled po krogih
                  </h3>
                  <p className="text-xs text-stone-500">
                    Tapni ali premakni miško čez vrstico, da poudariš kraj in
                    povezavo na zemljevidu.
                  </p>
                </div>
                <div className="divide-y divide-stone-100">
                  {results.map((res) => {
                    const fb = getAccuracyFeedback(res.distanceKm);
                    const isHighlighted = highlightedRound === res.roundNumber;
                    return (
                      <button
                        type="button"
                        key={res.roundNumber}
                        onClick={() =>
                          setHighlightedRound(
                            isHighlighted ? null : res.roundNumber
                          )
                        }
                        onMouseEnter={() =>
                          setHighlightedRound(res.roundNumber)
                        }
                        onMouseLeave={() => setHighlightedRound(null)}
                        className={`flex w-full cursor-pointer items-center justify-between gap-2.5 px-4 py-3 text-left text-sm transition-colors sm:gap-3 sm:px-5 ${
                          isHighlighted ? "bg-blue-50/70" : "hover:bg-stone-50"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                          <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-900 font-mono text-xs font-bold text-white">
                            {res.roundNumber}
                          </span>
                          <div className="min-w-0">
                            <div className="truncate font-semibold text-slate-900">
                              {res.town.name}
                            </div>
                            <div className="truncate text-xs text-stone-500">
                              {res.town.region}
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2.5 sm:gap-4">
                          <span className="font-mono text-xs font-medium text-stone-600">
                            {fb.emoji} {formatKm(res.distanceKm)}
                          </span>
                          <span className="w-13 text-right font-mono text-sm font-bold text-slate-900 sm:w-16">
                            +{res.points}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: Live Scoreboard */}
        <div className="lg:col-span-4">
          <ScoreboardPanel
            isConvexLive={isConvexLive}
            activeTab={scoreboardTab}
            onSelectTab={setScoreboardTab}
            dailyKey={dailyKey}
            localEntries={localScores}
            highlightedScoreId={submittedScoreId}
            personalBest={personalBest}
          />
        </div>
      </div>
    </div>
  );
}
