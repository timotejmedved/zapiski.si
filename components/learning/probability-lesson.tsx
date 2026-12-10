"use client";

import { useMemo, useState } from "react";
import { Filter, RefreshCw, Shuffle } from "lucide-react";
import { getLessonBySlug } from "@/lib/learning";
import {
  LessonPlayer,
  type InteractiveLessonStep,
} from "@/components/learning/lesson-player";

type TreePath = "MM" | "MR" | "RM" | "RR";

const TREE_PATHS: Record<
  TreePath,
  { label: string; expr: string; pct: string }
> = {
  MM: { label: "Modra → Modra", expr: "3/5 · 2/4 = 6/20 = 3/10", pct: "30 %" },
  MR: { label: "Modra → Rdeča", expr: "3/5 · 2/4 = 6/20 = 3/10", pct: "30 %" },
  RM: { label: "Rdeča → Modra", expr: "2/5 · 3/4 = 6/20 = 3/10", pct: "30 %" },
  RR: { label: "Rdeča → Rdeča", expr: "2/5 · 1/4 = 2/20 = 1/10", pct: "10 %" },
};

/** Step 1 Visual: Interactive SVG Probability Tree (3 blue, 2 red without replacement) */
function ProbabilityTreeVisual({
  activePath,
  onSelectPath,
}: {
  activePath: TreePath;
  onSelectPath: (p: TreePath) => void;
}) {
  const isM1 = activePath === "MM" || activePath === "MR";
  const isR1 = activePath === "RM" || activePath === "RR";

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-stone-200/80 bg-[#FAF9F6] p-3 sm:p-4">
        <svg
          viewBox="0 0 430 230"
          className="mx-auto h-auto w-full max-w-[430px] select-none"
          role="img"
          aria-label="Drevesni diagram za žrebanje dveh kroglic brez vračanja"
        >
          {/* Level 1 edges */}
          <line
            x1={42}
            y1={115}
            x2={165}
            y2={62}
            stroke={isM1 ? "#1D4ED8" : "#CBD5E1"}
            strokeWidth={isM1 ? 3.2 : 2}
          />
          <line
            x1={42}
            y1={115}
            x2={165}
            y2={168}
            stroke={isR1 ? "#DC2626" : "#CBD5E1"}
            strokeWidth={isR1 ? 3.2 : 2}
          />

          {/* Level 2 edges */}
          <line
            x1={165}
            y1={62}
            x2={310}
            y2={32}
            stroke={activePath === "MM" ? "#1D4ED8" : "#CBD5E1"}
            strokeWidth={activePath === "MM" ? 3.2 : 2}
          />
          <line
            x1={165}
            y1={62}
            x2={310}
            y2={92}
            stroke={activePath === "MR" ? "#1D4ED8" : "#CBD5E1"}
            strokeWidth={activePath === "MR" ? 3.2 : 2}
          />
          <line
            x1={165}
            y1={168}
            x2={310}
            y2={138}
            stroke={activePath === "RM" ? "#DC2626" : "#CBD5E1"}
            strokeWidth={activePath === "RM" ? 3.2 : 2}
          />
          <line
            x1={165}
            y1={168}
            x2={310}
            y2={198}
            stroke={activePath === "RR" ? "#DC2626" : "#CBD5E1"}
            strokeWidth={activePath === "RR" ? 3.2 : 2}
          />

          {/* Edge labels Level 1 */}
          <text x={96} y={77} className="fill-blue-800 font-mono text-[12px] font-bold">
            3/5
          </text>
          <text x={96} y={162} className="fill-rose-700 font-mono text-[12px] font-bold">
            2/5
          </text>

          {/* Edge labels Level 2 */}
          <text x={232} y={39} className="fill-blue-800 font-mono text-[11px] font-bold">
            2/4
          </text>
          <text x={232} y={91} className="fill-rose-700 font-mono text-[11px] font-bold">
            2/4
          </text>
          <text x={232} y={145} className="fill-blue-800 font-mono text-[11px] font-bold">
            3/4
          </text>
          <text x={232} y={197} className="fill-rose-700 font-mono text-[11px] font-bold">
            1/4
          </text>

          {/* Start node */}
          <circle cx={42} cy={115} r={14} fill="#0F172A" />
          <text x={42} y={119} textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
            5
          </text>

          {/* Level 1 nodes */}
          <circle cx={165} cy={62} r={15} fill="#2563EB" stroke="#FFFFFF" strokeWidth={2} />
          <text x={165} y={66} textAnchor="middle" className="fill-white font-mono text-[11px] font-bold">
            M
          </text>

          <circle cx={165} cy={168} r={15} fill="#DC2626" stroke="#FFFFFF" strokeWidth={2} />
          <text x={165} y={172} textAnchor="middle" className="fill-white font-mono text-[11px] font-bold">
            R
          </text>

          {/* Clickable leaf outcomes */}
          {(
            [
              { id: "MM" as const, y: 32, badge: "M, M", color: "#2563EB" },
              { id: "MR" as const, y: 92, badge: "M, R", color: "#DC2626" },
              { id: "RM" as const, y: 138, badge: "R, M", color: "#2563EB" },
              { id: "RR" as const, y: 198, badge: "R, R", color: "#DC2626" },
            ] as const
          ).map((leaf) => {
            const active = activePath === leaf.id;
            return (
              <g
                key={leaf.id}
                onClick={() => onSelectPath(leaf.id)}
                className="cursor-pointer"
              >
                <circle
                  cx={310}
                  cy={leaf.y}
                  r={14}
                  fill={leaf.color}
                  stroke={active ? "#0F172A" : "#FFFFFF"}
                  strokeWidth={active ? 2.5 : 2}
                />
                <text
                  x={310}
                  y={leaf.y + 4}
                  textAnchor="middle"
                  className="fill-white font-mono text-[10px] font-bold"
                >
                  {leaf.id[1]}
                </text>
                <rect
                  x={334}
                  y={leaf.y - 14}
                  width={84}
                  height={28}
                  rx={8}
                  fill={active ? "#0F172A" : "#FFFFFF"}
                  stroke={active ? "#0F172A" : "#CBD5E1"}
                  strokeWidth={1.5}
                />
                <text
                  x={376}
                  y={leaf.y + 4}
                  textAnchor="middle"
                  className={`font-mono text-[11px] font-bold ${
                    active ? "fill-white" : "fill-slate-700"
                  }`}
                >
                  {leaf.badge}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-xs">
          <span className="font-bold text-slate-800">
            Izbrana veja: {TREE_PATHS[activePath].label}
          </span>
          <span className="font-mono font-bold text-blue-700">
            P = {TREE_PATHS[activePath].expr}
          </span>
        </div>
      </div>
    </div>
  );
}

/** Step 3 Visual: 10x10 Grid for Conditional Probability P(Sleep < 7h | Coffee) */
function HundredGridConditionalVisual({
  filtered,
  onToggleFilter,
}: {
  filtered: boolean;
  onToggleFilter: () => void;
}) {
  // 100 students:
  // 0..44 (45): Coffee + <7h sleep (blue/emerald highlight)
  // 45..59 (15): Coffee + >=7h sleep (light blue)
  // 60..74 (15): No Coffee + <7h sleep (amber)
  // 75..99 (25): No Coffee + >=7h sleep (stone)
  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-stone-200/80 bg-[#FAF9F6] p-4">
        <div className="mx-auto grid max-w-[310px] grid-cols-10 gap-1.5">
          {Array.from({ length: 100 }).map((_, idx) => {
            const drinksCoffee = idx < 60;
            const shortSleep = idx < 45 || (idx >= 60 && idx < 75);
            const dimmed = filtered && !drinksCoffee;

            let colorClass = "bg-stone-200 border-stone-300";
            if (drinksCoffee && shortSleep) {
              colorClass = "bg-blue-600 border-blue-700";
            } else if (drinksCoffee && !shortSleep) {
              colorClass = "bg-blue-200 border-blue-300";
            } else if (!drinksCoffee && shortSleep) {
              colorClass = "bg-amber-400 border-amber-500";
            }

            return (
              <div
                key={idx}
                className={`aspect-square rounded-[5px] border transition-all duration-300 ${colorClass} ${
                  dimmed ? "scale-90 opacity-15" : "opacity-100"
                }`}
              />
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-[11px] font-semibold text-stone-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-xs bg-blue-600" />
            Kava + &lt;7h spanja (45)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-xs bg-blue-200 ring-1 ring-blue-300" />
            Kava + ≥7h (15)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-xs bg-amber-400" />
            Brez kave + &lt;7h (15)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-xs bg-stone-200 ring-1 ring-stone-300" />
            Brez kave + ≥7h (25)
          </span>
        </div>

        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={onToggleFilter}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold transition-all ${
              filtered
                ? "border-blue-600 bg-blue-600 text-white shadow-xs"
                : "border-stone-200 bg-white text-slate-800 hover:border-blue-300"
            }`}
          >
            <Filter className="h-3.5 w-3.5" />
            {filtered
              ? "Prikazano samo 60 pivcev kave (klikni za vseh 100)"
              : "Pogoj: filtriraj samo tiste, ki pijejo kavo (60)"}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Step 4 Visual: Medical Test Paradox (1000 people natural frequencies) */
function BayesParadoxVisual({
  onlyPositives,
  onTogglePositives,
}: {
  onlyPositives: boolean;
  onTogglePositives: () => void;
}) {
  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-stone-200/80 bg-[#FAF9F6] p-4">
        <div className="text-center text-xs font-bold uppercase tracking-wider text-stone-500">
          Vzorec 1.000 ljudi (1 % bolnih · 90 % točnost testa)
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {/* Sick branch */}
          <div className="rounded-2xl border border-rose-200 bg-white p-4">
            <div className="flex items-center justify-between text-xs font-bold text-rose-800">
              <span>Bolni (1 %)</span>
              <span className="font-mono">10 ljudi</span>
            </div>
            <div className="mt-3 space-y-2">
              <div className="flex items-center justify-between rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-950">
                <span>Pozitiven test (+)</span>
                <span className="font-mono text-sm">9 ljudi</span>
              </div>
              <div
                className={`flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-stone-500 transition-opacity ${
                  onlyPositives ? "opacity-25" : "opacity-100"
                }`}
              >
                <span>Negativen test (−)</span>
                <span className="font-mono">1 oseba</span>
              </div>
            </div>
          </div>

          {/* Healthy branch */}
          <div className="rounded-2xl border border-blue-200 bg-white p-4">
            <div className="flex items-center justify-between text-xs font-bold text-blue-800">
              <span>Zdravi (99 %)</span>
              <span className="font-mono">990 ljudi</span>
            </div>
            <div className="mt-3 space-y-2">
              <div className="flex items-center justify-between rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-950">
                <span>Lažno pozitiven (+)</span>
                <span className="font-mono text-sm">99 ljudi</span>
              </div>
              <div
                className={`flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-stone-500 transition-opacity ${
                  onlyPositives ? "opacity-25" : "opacity-100"
                }`}
              >
                <span>Negativen test (−)</span>
                <span className="font-mono">891 ljudi</span>
              </div>
            </div>
          </div>
        </div>

        {/* Positive tests visual proportion bar */}
        <div className="mt-4 rounded-xl border border-stone-200 bg-white p-3.5">
          <div className="flex items-center justify-between text-xs font-bold text-slate-800">
            <span>Vsi pozitivni testi skupaj: 9 + 99 = 108</span>
            <button
              type="button"
              onClick={onTogglePositives}
              className="cursor-pointer font-semibold text-amber-700 underline underline-offset-2"
            >
              {onlyPositives ? "Prikaži vse 1000" : "Osredotoči se na 108 (+)"}
            </button>
          </div>
          <div className="mt-2 flex h-5 overflow-hidden rounded-full bg-stone-100">
            <div
              className="flex items-center justify-center bg-emerald-600 font-mono text-[10px] font-bold text-white"
              style={{ width: `${(9 / 108) * 100}%` }}
            >
              9
            </div>
            <div
              className="flex items-center justify-center bg-amber-400 font-mono text-[10px] font-bold text-amber-950"
              style={{ width: `${(99 / 108) * 100}%` }}
            >
              99 lažno pozitivnih
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function randomInt(max: number): number {
  return Math.floor(Math.random() * max);
}

/** Step 6 Visual: Interactive Monty Hall 3-Door Simulator */
function MontyHallSimulator() {
  const [prizeDoor, setPrizeDoor] = useState<number>(1);
  const [pickedDoor, setPickedDoor] = useState<number | null>(null);
  const [revealedDoor, setRevealedDoor] = useState<number | null>(null);
  const [finalDoor, setFinalDoor] = useState<number | null>(null);

  const [switchWins, setSwitchWins] = useState(0);
  const [switchTotal, setSwitchTotal] = useState(0);
  const [stayWins, setStayWins] = useState(0);
  const [stayTotal, setStayTotal] = useState(0);

  function handleStartNewRound() {
    setPrizeDoor(randomInt(3));
    setPickedDoor(null);
    setRevealedDoor(null);
    setFinalDoor(null);
  }

  function handlePickInitialDoor(doorIdx: number) {
    if (pickedDoor !== null) return;
    setPickedDoor(doorIdx);
    const goatDoors = [0, 1, 2].filter((d) => d !== doorIdx && d !== prizeDoor);
    const openDoor = goatDoors[randomInt(goatDoors.length)];
    setRevealedDoor(openDoor);
  }

  function handleMakeDecision(switchDoor: boolean) {
    if (pickedDoor === null || revealedDoor === null || finalDoor !== null) return;
    const chosen = switchDoor
      ? ([0, 1, 2].find((d) => d !== pickedDoor && d !== revealedDoor) ?? pickedDoor)
      : pickedDoor;
    setFinalDoor(chosen);
    const won = chosen === prizeDoor;
    if (switchDoor) {
      setSwitchTotal((t) => t + 1);
      if (won) setSwitchWins((w) => w + 1);
    } else {
      setStayTotal((t) => t + 1);
      if (won) setStayWins((w) => w + 1);
    }
  }

  function handleSimulate100() {
    let swW = 0;
    let stW = 0;
    for (let i = 0; i < 100; i++) {
      const prize = randomInt(3);
      const pick = randomInt(3);
      if (pick === prize) stW++;
      else swW++;
    }
    setSwitchTotal((t) => t + 100);
    setSwitchWins((w) => w + swW);
    setStayTotal((t) => t + 100);
    setStayWins((w) => w + stW);
  }

  const switchPct =
    switchTotal > 0 ? Math.round((switchWins / switchTotal) * 100) : 0;
  const stayPct = stayTotal > 0 ? Math.round((stayWins / stayTotal) * 100) : 0;

  return (
    <div className="space-y-4 rounded-2xl border border-stone-200/80 bg-[#FAF9F6] p-4">
      {/* 3 Doors */}
      <div className="grid grid-cols-3 gap-3">
        {[0, 1, 2].map((doorIdx) => {
          const isRevealedGoat = revealedDoor === doorIdx;
          const isFinalOpen = finalDoor !== null;
          const hasPrize = prizeDoor === doorIdx;
          const isPicked = pickedDoor === doorIdx;
          const isFinalChosen = finalDoor === doorIdx;

          return (
            <button
              key={doorIdx}
              type="button"
              disabled={pickedDoor !== null}
              onClick={() => handlePickInitialDoor(doorIdx)}
              className={`flex flex-col items-center justify-center rounded-2xl border-2 px-3 py-5 text-center transition-all ${
                isFinalOpen && isFinalChosen && hasPrize
                  ? "border-emerald-500 bg-emerald-50"
                  : isFinalOpen && isFinalChosen && !hasPrize
                    ? "border-rose-400 bg-rose-50"
                    : isRevealedGoat
                      ? "border-stone-200 bg-stone-100 opacity-75"
                      : isPicked
                        ? "border-amber-500 bg-amber-50"
                        : "cursor-pointer border-stone-300 bg-white hover:border-blue-400 hover:bg-blue-50/40"
              }`}
            >
              <span className="font-mono text-xs font-bold text-stone-500">
                Vrata {doorIdx + 1}
              </span>
              <span className="mt-2 text-2xl">
                {isFinalOpen
                  ? hasPrize
                    ? "🏆"
                    : "🐐"
                  : isRevealedGoat
                    ? "🐐"
                    : "🚪"}
              </span>
              <span className="mt-1.5 text-[11px] font-bold text-slate-700">
                {isFinalOpen
                  ? hasPrize
                    ? "Nagrada!"
                    : "Prazno"
                  : isRevealedGoat
                    ? "Voditelj odprl"
                    : isPicked
                      ? "Tvoja izbira"
                      : "Izberi"}
              </span>
            </button>
          );
        })}
      </div>

      {/* Round Controls */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {pickedDoor !== null && finalDoor === null && (
          <>
            <button
              type="button"
              onClick={() => handleMakeDecision(true)}
              className="cursor-pointer rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
            >
              Zamenjaj vrata
            </button>
            <button
              type="button"
              onClick={() => handleMakeDecision(false)}
              className="cursor-pointer rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:bg-stone-50"
            >
              Ostani pri svoji izbiri
            </button>
          </>
        )}

        {finalDoor !== null && (
          <button
            type="button"
            onClick={handleStartNewRound}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Nova igra
          </button>
        )}

        <button
          type="button"
          onClick={handleSimulate100}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100"
        >
          <Shuffle className="h-3.5 w-3.5" />
          Simuliraj +100 iger
        </button>
      </div>

      {/* Live Win Rate Bars */}
      {(switchTotal > 0 || stayTotal > 0) && (
        <div className="space-y-2 rounded-xl border border-stone-200 bg-white p-3.5 text-xs">
          <div>
            <div className="flex justify-between font-semibold">
              <span className="text-emerald-800">
                Strategija ZAMENJAJ ({switchWins}/{switchTotal})
              </span>
              <span className="font-mono font-bold text-emerald-700">
                {switchPct} %
              </span>
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-stone-100">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all"
                style={{ width: `${switchPct}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between font-semibold">
              <span className="text-stone-600">
                Strategija OSTANI ({stayWins}/{stayTotal})
              </span>
              <span className="font-mono font-bold text-stone-700">
                {stayPct} %
              </span>
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-stone-100">
              <div
                className="h-full rounded-full bg-stone-400 transition-all"
                style={{ width: `${stayPct}%` }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function ProbabilityLesson() {
  const lesson = getLessonBySlug("verjetnost-in-drevesa")!;

  // Step 1: Tree diagram
  const [activePath, setActivePath] = useState<TreePath>("MR");
  const [step1Choice, setStep1Choice] = useState<string | null>(null);

  // Step 2: Replacement vs No replacement
  const [withReplacement, setWithReplacement] = useState(false);
  const [step2Choice, setStep2Choice] = useState<string | null>(null);

  // Step 3: 100-tile conditional grid
  const [coffeeFiltered, setCoffeeFiltered] = useState(false);
  const [step3Choice, setStep3Choice] = useState<string | null>(null);

  // Step 4: Bayes medical test paradox
  const [onlyPositives, setOnlyPositives] = useState(false);
  const [step4Choice, setStep4Choice] = useState<string | null>(null);

  // Step 5: Base-rate slider to reach 50% PPV (target: prevalence = 10%)
  const [prevalencePct, setPrevalencePct] = useState(2);

  // Step 6: Monty Hall
  const [step6Choice, setStep6Choice] = useState<string | null>(null);

  function resetAllState() {
    setActivePath("MR");
    setStep1Choice(null);
    setWithReplacement(false);
    setStep2Choice(null);
    setCoffeeFiltered(false);
    setStep3Choice(null);
    setOnlyPositives(false);
    setStep4Choice(null);
    setPrevalencePct(2);
    setStep6Choice(null);
  }

  const steps: InteractiveLessonStep[] = useMemo(
    () => [
      {
        id: "tree-without-replacement",
        badge: "Korak 1 · Drevesni diagram",
        title: "Dve kroglici brez vračanja",
        prompt:
          "V vreči so 3 modre (M) in 2 rdeči (R) kroglici. Naključno izvlečeš 2 kroglici eno za drugo BREZ vračanja. Klikni veje na drevesnem diagramu in poišči verjetnost, da sta OBE modri!",
        hint: "Vzdolž veje M → M pomnoži verjetnost prvega vleka (3/5) z verjetnostjo drugega vleka (2/4, ker v vreči ostanejo le še 4 kroglice, od tega 2 modri).",
        render: ({ solved }) => (
          <div className="space-y-4">
            <ProbabilityTreeVisual
              activePath={activePath}
              onSelectPath={setActivePath}
            />
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {[
                { id: "3_10", label: "3/10 (30 %)" },
                { id: "9_25", label: "9/25 (36 %)" },
                { id: "1_2", label: "1/2 (50 %)" },
                { id: "3_5", label: "3/5 (60 %)" },
              ].map((opt) => {
                const selected = step1Choice === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={solved}
                    onClick={() => setStep1Choice(opt.id)}
                    className={`cursor-pointer rounded-2xl border px-3 py-3 text-center font-mono text-xs font-extrabold transition-all disabled:cursor-default sm:text-sm ${
                      selected
                        ? solved
                          ? "border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20"
                          : "border-amber-600 bg-amber-50 text-amber-950 ring-2 ring-amber-600/20"
                        : "border-stone-200 bg-white text-slate-800 hover:bg-stone-50"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        ),
        canCheck: () => step1Choice !== null,
        check: () => {
          if (step1Choice === "3_10") {
            return {
              correct: true,
              feedbackTitle: "Točno! P(M, M) = 3/5 · 2/4 = 3/10.",
              feedbackBody:
                "Ko izvlečemo prvo modro kroglico, v vreči ostaneta le še 2 modri med 4 kroglicami. Verjetnost vzdolž poti zato pomnožimo: 3/5 · 2/4 = 6/20 = 3/10 (30 %).",
            };
          }
          if (step1Choice === "9_25") {
            return {
              correct: false,
              feedbackBody:
                "9/25 = 3/5 · 3/5 bi veljalo, če bi prvo kroglico VRNILI v vrečo. Tokrat vlečemo BREZ vračanja!",
            };
          }
          return {
            correct: false,
            feedbackBody:
              "Klikni zgornjo vejo M, M na diagramu in pomnoži ulomka 3/5 ter 2/4.",
          };
        },
      },
      {
        id: "dependent-vs-independent",
        badge: "Korak 2 · Odvisnost dogodkov",
        title: "Zakaj vračanje spremeni verjetnost?",
        prompt:
          "Preklapljaj med »Z vračanjem« in »Brez vračanja« spodaj, potem ko smo že izvlekli 1 modro kroglico. Kdaj sta prvi in drugi vlek NEODVISNA dogodka?",
        hint: "Dogodka sta neodvisna, kadar izid prvega vleka NE spremeni verjetnosti pri drugem vleku.",
        render: ({ solved }) => (
          <div className="space-y-4">
            <div className="rounded-2xl border border-stone-200/80 bg-[#FAF9F6] p-4">
              <div className="flex justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setWithReplacement(true)}
                  className={`cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors ${
                    withReplacement
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-stone-200 bg-white text-stone-700"
                  }`}
                >
                  Z vračanjem
                </button>
                <button
                  type="button"
                  onClick={() => setWithReplacement(false)}
                  className={`cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors ${
                    !withReplacement
                      ? "border-amber-600 bg-amber-600 text-white"
                      : "border-stone-200 bg-white text-stone-700"
                  }`}
                >
                  Brez vračanja
                </button>
              </div>

              <div className="mt-4 flex flex-col items-center gap-3">
                <div className="text-xs font-semibold text-stone-600">
                  Vsebina vreče pred 2. vlekom (po 1. izvlečeni modri):
                </div>
                <div className="flex items-center gap-2.5">
                  {Array.from({ length: withReplacement ? 3 : 2 }).map((_, i) => (
                    <span
                      key={`b-${i}`}
                      className="h-9 w-9 rounded-full bg-blue-600 shadow-xs ring-2 ring-white"
                    />
                  ))}
                  <span className="h-9 w-9 rounded-full bg-rose-600 shadow-xs ring-2 ring-white" />
                  <span className="h-9 w-9 rounded-full bg-rose-600 shadow-xs ring-2 ring-white" />
                </div>
                <div className="rounded-xl border border-stone-200 bg-white px-4 py-2 font-mono text-xs font-bold text-slate-800">
                  {withReplacement
                    ? "P(2. modra) = 3/5 = 60 %  (enako kot na začetku!)"
                    : "P(2. modra | 1. modra) = 2/4 = 50 %  (spremenjeno!)"}
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              {[
                {
                  id: "with_rep",
                  label:
                    "Pri vlečenju Z VRAČANJEM — ker je v vreči vedno znova enaka sestava kroglic (P ostane 3/5).",
                },
                {
                  id: "without_rep",
                  label:
                    "Pri vlečenju BREZ VRAČANJA — ker se število kroglic zmanjša na 4.",
                },
                {
                  id: "always",
                  label:
                    "Vlek kroglic iz vreče je vedno neodvisen, ne glede na vračanje.",
                },
              ].map((opt) => {
                const selected = step2Choice === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={solved}
                    onClick={() => setStep2Choice(opt.id)}
                    className={`w-full cursor-pointer rounded-2xl border px-4 py-3.5 text-left text-sm font-medium transition-all disabled:cursor-default ${
                      selected
                        ? solved
                          ? "border-emerald-500 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-500/20"
                          : "border-amber-600 bg-amber-50 text-amber-950 ring-2 ring-amber-600/20"
                        : "border-stone-200 bg-white text-slate-700 hover:bg-stone-50"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        ),
        canCheck: () => step2Choice !== null,
        check: () => {
          if (step2Choice === "with_rep") {
            return {
              correct: true,
              feedbackTitle: "Pravilno! Vračanje zagotavlja neodvisnost.",
              feedbackBody:
                "Pri neodvisnih dogodkih velja P(B | A) = P(B): znanje o prvem dogodku ne spremeni naših pričakovanj o drugem.",
            };
          }
          return {
            correct: false,
            feedbackBody:
              "Poglej obe možnosti zgoraj: samo pri vlečenju Z VRAČANJEM ostane verjetnost za modro kroglico nespremenjena (3/5).",
          };
        },
      },
      {
        id: "conditional-grid",
        badge: "Korak 3 · Pogojna verjetnost P(A | B)",
        title: "Zoži svet na pogoj: 100 dijakov in kava",
        prompt:
          "Anketirali smo 100 dijakov: 60 jih pije kavo, od tega jih 45 spi manj kot 7 ur. Če naključno izbrani dijak PIJE KAVO, kolikšna je verjetnost, da spi manj kot 7 ur?",
        hint: "Klikni gumb »Pogoj: filtriraj samo tiste, ki pijejo kavo«. Zdaj je tvoj imenovalec 60 (ne 100!). Koliko od teh 60 je temno modrih?",
        render: ({ solved }) => (
          <div className="space-y-4">
            <HundredGridConditionalVisual
              filtered={coffeeFiltered}
              onToggleFilter={() => setCoffeeFiltered((v) => !v)}
            />

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {[
                { id: "45", label: "45 % (45/100)" },
                { id: "60", label: "60 % (60/100)" },
                { id: "75", label: "75 % (45/60)" },
                { id: "33", label: "33 % (15/45)" },
              ].map((opt) => {
                const selected = step3Choice === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={solved}
                    onClick={() => setStep3Choice(opt.id)}
                    className={`cursor-pointer rounded-2xl border px-3 py-3 text-center font-mono text-xs font-extrabold transition-all disabled:cursor-default ${
                      selected
                        ? solved
                          ? "border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20"
                          : "border-amber-600 bg-amber-50 text-amber-950 ring-2 ring-amber-600/20"
                        : "border-stone-200 bg-white text-slate-800 hover:bg-stone-50"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        ),
        canCheck: () => step3Choice !== null,
        check: () => {
          if (step3Choice === "75") {
            return {
              correct: true,
              feedbackTitle: "Odlično! P(<7h | kava) = 45 / 60 = 75 %.",
              feedbackBody:
                "To je bistvo pogojne verjetnosti P(A | B) = P(A ∩ B) / P(B): pogoj B (pije kavo) odreže preostalih 40 dijakov, tako da štejemo delež 45 znotraj 60.",
            };
          }
          return {
            correct: false,
            feedbackBody:
              "45/100 je delež med VSEMI 100 dijaki. Vendar že vemo, da izbrani dijak PIJE KAVO — zato delimo s 60!",
          };
        },
      },
      {
        id: "bayes-paradox",
        badge: "Korak 4 · Bayesov paradoks",
        title: "90 % natančen test — pa si res bolan?",
        prompt:
          "Redko bolezen ima 1 % ljudi. Test je 90 % natančen (90 % bolnih je pozitivnih, 10 % zdravih pa lažno pozitivnih). Če dobiš POZITIVEN test, kolikšna je verjetnost, da imaš bolezen?",
        hint: "Poglej spodnji stolpec pozitivnih testov: med vsemi 108 pozitivnimi ljudmi jih je res bolnih le 9, kar 99 pa je zdravih! Izračunaj 9 / 108.",
        render: ({ solved }) => (
          <div className="space-y-4">
            <BayesParadoxVisual
              onlyPositives={onlyPositives}
              onTogglePositives={() => setOnlyPositives((v) => !v)}
            />

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {[
                { id: "90", label: "≈ 90 %" },
                { id: "50", label: "≈ 50 %" },
                { id: "8", label: "≈ 8,3 % (9/108)" },
                { id: "1", label: "≈ 1 %" },
              ].map((opt) => {
                const selected = step4Choice === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={solved}
                    onClick={() => setStep4Choice(opt.id)}
                    className={`cursor-pointer rounded-2xl border px-3 py-3 text-center font-mono text-xs font-extrabold transition-all disabled:cursor-default sm:text-sm ${
                      selected
                        ? solved
                          ? "border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20"
                          : "border-amber-600 bg-amber-50 text-amber-950 ring-2 ring-amber-600/20"
                        : "border-stone-200 bg-white text-slate-800 hover:bg-stone-50"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        ),
        canCheck: () => step4Choice !== null,
        check: () => {
          if (step4Choice === "8") {
            return {
              correct: true,
              feedbackTitle: "Neverjetno, a resnično: le 8,3 %!",
              feedbackBody:
                "Ker je zdravih ljudi 99-krat več kot bolnih, že 10 % lažno pozitivnih (99 oseb) močno preglasi 9 resnično bolnih. Zato zdravniki pri redkih boleznih pozitiven presejalni test vedno ponovijo!",
            };
          }
          return {
            correct: false,
            feedbackBody:
              "90 % je P(+ | bolan), mi pa iščemo obratno smer P(bolan | +)! Poglej razmerje med 9 resnično pozitivnimi in vsemi 108 pozitivnimi testi.",
          };
        },
      },
      {
        id: "bayes-prevalence",
        badge: "Korak 5 · Osnovna stopnja",
        title: "Kdaj pozitiven test pomeni natanko 50 % možnosti?",
        prompt:
          "Obdrži isti 90-odstotni test in povleci drsnik za razširjenost bolezni (prevalenco), dokler verjetnost P(bolan | +) ne doseže NATANKO 50 %!",
        hint: "50 % dosežemo takrat, ko je število resnično pozitivnih enako številu lažno pozitivnih: 0,9 · p = 0,1 · (1 − p).",
        checkLabel: "Preveri prevalenco",
        render: ({ solved }) => {
          const sick = prevalencePct * 10; // out of 1000
          const healthy = 1000 - sick;
          const tp = Math.round(sick * 0.9);
          const fp = Math.round(healthy * 0.1);
          const ppv = tp + fp > 0 ? (tp / (tp + fp)) * 100 : 0;
          const isExact50 = prevalencePct === 10;

          return (
            <div className="space-y-4">
              <div className="rounded-2xl border border-stone-200/80 bg-[#FAF9F6] p-4">
                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="rounded-xl border border-emerald-200 bg-white p-3">
                    <div className="font-mono text-2xl font-extrabold text-emerald-700">
                      {tp}
                    </div>
                    <div className="text-xs font-semibold text-stone-500">
                      Resnično pozitivni
                    </div>
                  </div>
                  <div className="rounded-xl border border-amber-200 bg-white p-3">
                    <div className="font-mono text-2xl font-extrabold text-amber-600">
                      {fp}
                    </div>
                    <div className="text-xs font-semibold text-stone-500">
                      Lažno pozitivni
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-800">P(bolan | pozitiven test)</span>
                    <span
                      className={`font-mono text-base ${
                        isExact50 ? "text-emerald-700" : "text-slate-900"
                      }`}
                    >
                      {ppv.toFixed(1).replace(".", ",")} %
                    </span>
                  </div>
                  <div className="mt-2 flex h-5 overflow-hidden rounded-full bg-stone-200">
                    <div
                      className="bg-emerald-600 transition-all"
                      style={{ width: `${ppv}%` }}
                    />
                    <div
                      className="bg-amber-400 transition-all"
                      style={{ width: `${100 - ppv}%` }}
                    />
                  </div>
                </div>
              </div>

              <label className="block rounded-2xl border border-stone-200/80 bg-stone-50/70 p-4">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-700">
                    Razširjenost bolezni v populaciji (prevalenca):
                  </span>
                  <span className="rounded-lg bg-white px-2.5 py-1 font-mono text-sm text-amber-800 shadow-2xs">
                    {prevalencePct} %
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={40}
                  step={1}
                  disabled={solved}
                  value={prevalencePct}
                  onChange={(e) => setPrevalencePct(Number(e.target.value))}
                  className="mt-3 h-2 w-full cursor-pointer accent-amber-600"
                />
              </label>
            </div>
          );
        },
        canCheck: () => true,
        check: () => {
          if (prevalencePct === 10) {
            return {
              correct: true,
              feedbackTitle: "Natanko 10 % prevalenca da 50 % verjetnost!",
              feedbackBody:
                "Pri 10 % prevalenci (100 bolnih in 900 zdravih) dobimo 90 resnično pozitivnih in 90 lažno pozitivnih — popolno ravnovesje 90 / 180 = 50 %!",
            };
          }
          return {
            correct: false,
            feedbackBody:
              prevalencePct < 10
                ? `Pri ${prevalencePct} % prevalenci je lažno pozitivnih še vedno več kot resnično pozitivnih. Povečaj prevalenco!`
                : `Pri ${prevalencePct} % prevalenci je P(bolan | +) že nad 50 %. Zmanjšaj prevalenco, da se števili izenačita!`,
          };
        },
      },
      {
        id: "monty-hall",
        badge: "Korak 6 · Slavni paradoks",
        title: "Monty Hall: ostati ali zamenjati vrata?",
        prompt:
          "Za enimi od treh vrat je nagrada. Ko izbereš vrata, voditelj odpre ena druga PRAZNA vrata. Preizkusi simulator (klikni +100 iger!) in ugotovi: kolikšna je verjetnost zmage, če ZAMENJAŠ vrata?",
        hint: "Na začetku si z verjetnostjo 2/3 izbral/a PRAZNA vrata. V vseh teh primerih voditelj razkrije edina druga prazna vrata, zato te menjava VEDNO pripelje do nagrade!",
        render: ({ solved }) => (
          <div className="space-y-4">
            <MontyHallSimulator />

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {[
                { id: "1_3", label: "1/3 (≈ 33 %)" },
                { id: "1_2", label: "1/2 (50 %)" },
                { id: "2_3", label: "2/3 (≈ 67 %)" },
              ].map((opt) => {
                const selected = step6Choice === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={solved}
                    onClick={() => setStep6Choice(opt.id)}
                    className={`cursor-pointer rounded-2xl border px-4 py-3.5 text-center font-mono text-sm font-extrabold transition-all disabled:cursor-default ${
                      selected
                        ? solved
                          ? "border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20"
                          : "border-amber-600 bg-amber-50 text-amber-950 ring-2 ring-amber-600/20"
                        : "border-stone-200 bg-white text-slate-800 hover:bg-stone-50"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        ),
        canCheck: () => step6Choice !== null,
        check: () => {
          if (step6Choice === "2_3") {
            return {
              correct: true,
              feedbackTitle: "Točno! Z menjavo zmagaš v 2/3 primerov.",
              feedbackBody:
                "Voditelj ne odpira vrat naključno — s tem ko namenoma pokaže prazna vrata, ti preda novo informacijo. Vsa 2/3 verjetnost drugih dveh vrat se zgošča v edina preostala zaprta vrata!",
            };
          }
          return {
            correct: false,
            feedbackBody:
              "Klikni gumb »Simuliraj +100 iger« parkrat in poglej, proti kateremu odstotku se približa zelena vrstica za strategijo ZAMENJAJ!",
          };
        },
      },
    ],
    [
      activePath,
      step1Choice,
      withReplacement,
      step2Choice,
      coffeeFiltered,
      step3Choice,
      onlyPositives,
      step4Choice,
      prevalencePct,
      step6Choice,
    ]
  );

  return (
    <LessonPlayer
      lesson={lesson}
      steps={steps}
      onRestartAll={resetAllState}
    />
  );
}
