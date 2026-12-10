"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, Sparkles, Eye, EyeOff } from "lucide-react";
import { getLessonBySlug } from "@/lib/learning";
import {
  LessonPlayer,
  type InteractiveLessonStep,
} from "@/components/learning/lesson-player";

function formatNumber(n: number): string {
  if (Number.isInteger(n)) return String(n);
  return n.toFixed(2).replace(".", ",");
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x;
}

/** Step 1 Visual: Dynamic right triangle with live squares on all 3 sides */
function SquaresExplorerVisual({
  a,
  b,
  onChangeA,
  onChangeB,
}: {
  a: number;
  b: number;
  onChangeA: (v: number) => void;
  onChangeB: (v: number) => void;
}) {
  const cSquared = a * a + b * b;
  const c = Math.sqrt(cSquared);
  const isTriple = Number.isInteger(c);

  const viewW = 460;
  const viewH = 310;
  const pad = 28;
  const scale = Math.min(
    (viewW - pad * 2) / (a + 2 * b),
    (viewH - pad * 2) / (2 * a + b)
  );

  const totalW = (a + 2 * b) * scale;
  const totalH = (2 * a + b) * scale;
  const originX = (viewW - totalW) / 2 + b * scale;
  const originY = (viewH - totalH) / 2 + (a + b) * scale;

  const Cx = originX;
  const Cy = originY;
  const Ax = originX + a * scale;
  const Ay = originY;
  const Bx = originX;
  const By = originY - b * scale;

  // Hypotenuse square outward normal n = (b*scale, -a*scale)
  const P3x = Ax + b * scale;
  const P3y = Ay - a * scale;
  const P4x = Bx + b * scale;
  const P4y = By - a * scale;

  const hypAngleDeg = (Math.atan2(Ay - By, Ax - Bx) * 180) / Math.PI;
  const cLenPx = c * scale;
  const tileCountC = Math.floor(c);
  const rightAngleSize = Math.max(8, Math.min(16, scale * 0.45));

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-stone-200/80 bg-[#FAF9F6] p-3 sm:p-4">
        <svg
          viewBox={`0 0 ${viewW} ${viewH}`}
          className="mx-auto h-auto w-full max-w-[460px] select-none"
          role="img"
          aria-label={`Pravokotni trikotnik s katetama ${a} in ${b} ter hipotenuzo ${formatNumber(c)}`}
        >
          {/* Square on leg b (amber, left) */}
          <g>
            <rect
              x={Cx - b * scale}
              y={By}
              width={b * scale}
              height={b * scale}
              fill="#FEF3C7"
              stroke="#D97706"
              strokeWidth={1.75}
              rx={2}
            />
            {Array.from({ length: b - 1 }).map((_, idx) => {
              const offset = (idx + 1) * scale;
              return (
                <g key={`b-grid-${idx}`} stroke="#F59E0B" strokeOpacity={0.35} strokeWidth={1}>
                  <line x1={Cx - b * scale + offset} y1={By} x2={Cx - b * scale + offset} y2={Cy} />
                  <line x1={Cx - b * scale} y1={By + offset} x2={Cx} y2={By + offset} />
                </g>
              );
            })}
            <text
              x={Cx - (b * scale) / 2}
              y={By + (b * scale) / 2 + 5}
              textAnchor="middle"
              className="fill-amber-900 font-mono text-[13px] font-bold"
            >
              b² = {b * b}
            </text>
          </g>

          {/* Square on leg a (blue, bottom) */}
          <g>
            <rect
              x={Cx}
              y={Cy}
              width={a * scale}
              height={a * scale}
              fill="#DBEAFE"
              stroke="#1D4ED8"
              strokeWidth={1.75}
              rx={2}
            />
            {Array.from({ length: a - 1 }).map((_, idx) => {
              const offset = (idx + 1) * scale;
              return (
                <g key={`a-grid-${idx}`} stroke="#3B82F6" strokeOpacity={0.35} strokeWidth={1}>
                  <line x1={Cx + offset} y1={Cy} x2={Cx + offset} y2={Cy + a * scale} />
                  <line x1={Cx} y1={Cy + offset} x2={Ax} y2={Cy + offset} />
                </g>
              );
            })}
            <text
              x={Cx + (a * scale) / 2}
              y={Cy + (a * scale) / 2 + 5}
              textAnchor="middle"
              className="fill-blue-900 font-mono text-[13px] font-bold"
            >
              a² = {a * a}
            </text>
          </g>

          {/* Square on hypotenuse c (emerald, outward) */}
          <g>
            <polygon
              points={`${Bx},${By} ${Ax},${Ay} ${P3x},${P3y} ${P4x},${P4y}`}
              fill="#D1FAE5"
              stroke="#059669"
              strokeWidth={1.75}
              strokeLinejoin="round"
            />
            <g transform={`translate(${Bx}, ${By}) rotate(${hypAngleDeg})`}>
              {Array.from({ length: tileCountC }).map((_, idx) => {
                const offset = (idx + 1) * scale;
                if (offset >= cLenPx - 1) return null;
                return (
                  <g
                    key={`c-grid-${idx}`}
                    stroke="#10B981"
                    strokeOpacity={0.35}
                    strokeWidth={1}
                  >
                    <line x1={offset} y1={0} x2={offset} y2={-cLenPx} />
                    <line x1={0} y1={-offset} x2={cLenPx} y2={-offset} />
                  </g>
                );
              })}
            </g>
            <text
              x={(Bx + P3x) / 2}
              y={(By + P3y) / 2 + 5}
              textAnchor="middle"
              className="fill-emerald-950 font-mono text-[13px] font-bold"
            >
              c² = {cSquared}
            </text>
          </g>

          {/* Right triangle itself */}
          <polygon
            points={`${Cx},${Cy} ${Ax},${Ay} ${Bx},${By}`}
            fill="#FFFFFF"
            stroke="#0F172A"
            strokeWidth={2.2}
            strokeLinejoin="round"
          />

          {/* Right angle square marker */}
          <path
            d={`M ${Cx + rightAngleSize} ${Cy} L ${Cx + rightAngleSize} ${Cy - rightAngleSize} L ${Cx} ${Cy - rightAngleSize}`}
            fill="none"
            stroke="#0F172A"
            strokeWidth={1.5}
          />

          {/* Side labels */}
          <text
            x={(Cx + Ax) / 2}
            y={Cy - 6}
            textAnchor="middle"
            className="fill-blue-800 font-mono text-[12px] font-bold"
          >
            a = {a}
          </text>
          <text
            x={Cx + 8}
            y={(Cy + By) / 2 + 4}
            textAnchor="start"
            className="fill-amber-800 font-mono text-[12px] font-bold"
          >
            b = {b}
          </text>
        </svg>

        {/* Live Equation Bar */}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2.5 font-mono text-sm font-bold">
          <span className="rounded-md bg-blue-50 px-2 py-0.5 text-blue-800">
            a² = {a * a}
          </span>
          <span className="text-stone-400">+</span>
          <span className="rounded-md bg-amber-50 px-2 py-0.5 text-amber-800">
            b² = {b * b}
          </span>
          <span className="text-stone-400">=</span>
          <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-emerald-800">
            c² = {cSquared}
          </span>
          <span className="text-stone-300">|</span>
          <span className="text-slate-800">
            c = {formatNumber(c)}
            {isTriple && (
              <span className="ml-1.5 inline-flex items-center rounded-full bg-emerald-100 px-2 py-0.5 font-sans text-[11px] font-bold text-emerald-800">
                Celo število!
              </span>
            )}
          </span>
        </div>
      </div>

      {/* Interactive Sliders */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="rounded-2xl border border-stone-200/80 bg-stone-50/60 p-3.5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-blue-800">Kateta a</span>
            <span className="font-mono text-sm text-slate-900">{a}</span>
          </div>
          <input
            type="range"
            min={1}
            max={7}
            step={1}
            value={a}
            onChange={(e) => onChangeA(Number(e.target.value))}
            className="mt-2 h-2 w-full cursor-pointer accent-blue-700"
          />
        </label>

        <label className="rounded-2xl border border-stone-200/80 bg-stone-50/60 p-3.5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-amber-800">Kateta b</span>
            <span className="font-mono text-sm text-slate-900">{b}</span>
          </div>
          <input
            type="range"
            min={1}
            max={7}
            step={1}
            value={b}
            onChange={(e) => onChangeB(Number(e.target.value))}
            className="mt-2 h-2 w-full cursor-pointer accent-amber-600"
          />
        </label>
      </div>
    </div>
  );
}

/** Step 2 Visual: Zero-overlap 2-phase gliding proof inside (a+b) x (a+b) square */
function ProofRearrangementVisual({
  progress,
  onChangeProgress,
}: {
  progress: number;
  onChangeProgress: (v: number) => void;
}) {
  const [playing, setPlaying] = useState(false);
  const rafRef = useRef<number | null>(null);
  const progressRef = useRef(progress);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  useEffect(() => {
    if (!playing) {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      return;
    }

    let lastTime = performance.now();
    const direction = progressRef.current >= 0.98 ? -1 : 1;
    let current = progressRef.current >= 0.98 ? 1 : progressRef.current;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      current += direction * dt * 0.55;

      if (direction > 0 && current >= 1) {
        onChangeProgress(1);
        setPlaying(false);
        return;
      }
      if (direction < 0 && current <= 0) {
        onChangeProgress(0);
        setPlaying(false);
        return;
      }
      onChangeProgress(current);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [playing, onChangeProgress]);

  // Exact square geometry: a = 96, b = 156, S = 252
  const a = 96;
  const b = 156;
  const S = a + b;
  const pad = 34;

  // Phase 1 (0 -> 0.5): T2 glides smoothly along T1's hypotenuse by (-b, +a)
  // Phase 2 (0.5 -> 1.0): T1 glides smoothly along T2's hypotenuse by (+a, +b)
  const ease = (x: number) => x * x * (3 - 2 * x);
  const p1 = ease(Math.min(1, Math.max(0, progress * 2)));
  const p2 = ease(Math.min(1, Math.max(0, (progress - 0.5) * 2)));

  const t2Dx = -b * p1;
  const t2Dy = a * p1;
  const t1Dx = a * p2;
  const t1Dy = b * p2;

  const showCSquareLabel = Math.max(0, 1 - progress * 3.5);
  const showABSquareLabels = Math.max(0, (progress - 0.72) / 0.28);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-stone-200/80 bg-[#FAF9F6] p-4">
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center sm:justify-around">
          <svg
            viewBox={`0 0 ${S + pad * 2} ${S + pad * 2}`}
            className="h-auto w-full max-w-[310px] select-none"
            role="img"
            aria-label="Interaktivni vizualni dokaz Pitagorovega izreka s premikom štirih trikotnikov"
          >
            <g transform={`translate(${pad}, ${pad})`}>
              {/* Outer square background */}
              <rect
                x={0}
                y={0}
                width={S}
                height={S}
                fill="#FFFFFF"
                stroke="#0F172A"
                strokeWidth={2.2}
                rx={3}
              />

              {/* Highlighted c² region at start */}
              <polygon
                points={`${b},0 ${S},${b} ${a},${S} 0,${a}`}
                fill="#D1FAE5"
                fillOpacity={showCSquareLabel * 0.9}
              />
              {showCSquareLabel > 0.05 && (
                <text
                  x={S / 2}
                  y={S / 2 + 7}
                  textAnchor="middle"
                  opacity={showCSquareLabel}
                  className="fill-emerald-900 font-mono text-[22px] font-extrabold"
                >
                  c²
                </text>
              )}

              {/* Highlighted a² and b² regions at end */}
              <rect
                x={0}
                y={0}
                width={a}
                height={a}
                fill="#DBEAFE"
                fillOpacity={showABSquareLabels * 0.9}
              />
              <rect
                x={a}
                y={0}
                width={b}
                height={b}
                fill="#FEF3C7"
                fillOpacity={showABSquareLabels * 0.9}
              />
              {showABSquareLabels > 0.05 && (
                <>
                  <text
                    x={a / 2}
                    y={a / 2 + 7}
                    textAnchor="middle"
                    opacity={showABSquareLabels}
                    className="fill-blue-900 font-mono text-[20px] font-extrabold"
                  >
                    a²
                  </text>
                  <text
                    x={a + b / 2}
                    y={b / 2 + 7}
                    textAnchor="middle"
                    opacity={showABSquareLabels}
                    className="fill-amber-900 font-mono text-[20px] font-extrabold"
                  >
                    b²
                  </text>
                </>
              )}

              {/* T3: fixed bottom-right */}
              <polygon
                points={`${S},${S} ${a},${S} ${S},${b}`}
                fill="#3B82F6"
                fillOpacity={0.28}
                stroke="#1D4ED8"
                strokeWidth={1.8}
                strokeLinejoin="round"
              />

              {/* T4: fixed bottom-left */}
              <polygon
                points={`0,${S} 0,${a} ${a},${S}`}
                fill="#3B82F6"
                fillOpacity={0.28}
                stroke="#1D4ED8"
                strokeWidth={1.8}
                strokeLinejoin="round"
              />

              {/* T2: glides in phase 1 */}
              <g transform={`translate(${t2Dx}, ${t2Dy})`}>
                <polygon
                  points={`${S},0 ${S},${b} ${b},0`}
                  fill="#2563EB"
                  fillOpacity={0.42}
                  stroke="#1E40AF"
                  strokeWidth={1.8}
                  strokeLinejoin="round"
                />
              </g>

              {/* T1: glides in phase 2 */}
              <g transform={`translate(${t1Dx}, ${t1Dy})`}>
                <polygon
                  points={`0,0 ${b},0 0,${a}`}
                  fill="#2563EB"
                  fillOpacity={0.42}
                  stroke="#1E40AF"
                  strokeWidth={1.8}
                  strokeLinejoin="round"
                />
              </g>

              {/* Outer side labels */}
              <text
                x={S / 2}
                y={-12}
                textAnchor="middle"
                className="fill-stone-500 font-mono text-[12px] font-semibold"
              >
                stranica = a + b
              </text>
              <text
                x={S / 2}
                y={S + 20}
                textAnchor="middle"
                className="fill-stone-500 font-mono text-[12px] font-semibold"
              >
                4 skladni trikotniki (ploščina se ne spremeni)
              </text>
            </g>
          </svg>

          <div className="flex w-full max-w-[230px] flex-col gap-3">
            <div className="rounded-xl border border-stone-200 bg-white p-3.5 text-xs leading-relaxed text-stone-600">
              <div className="font-bold text-slate-900">
                {progress < 0.2
                  ? "1. Začetna postavitev"
                  : progress < 0.8
                    ? "Premikanje trikotnikov..."
                    : "2. Nova postavitev"}
              </div>
              <p className="mt-1">
                {progress < 0.2
                  ? "Štirje modri trikotniki v sredini pustijo en nagnjen kvadrat s ploščino c²."
                  : progress < 0.8
                    ? "Opazuj, kako se oba zgornja trikotnika samo drsno premakneta brez spreminjanja velikosti!"
                    : "Isti štirje trikotniki zdaj tvorijo dva pravokotnika in pustijo prosta kvadrata a² ter b²."}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-blue-700"
            >
              {playing ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  Ustavi animacijo
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  {progress >= 0.98 ? "Predvajaj nazaj" : "Animiraj dokaz"}
                </>
              )}
            </button>
          </div>
        </div>

        {/* Manual Scrubber */}
        <div className="mt-4 rounded-xl border border-stone-200/80 bg-white px-4 py-3">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-600">
            <span className={progress < 0.2 ? "font-bold text-emerald-700" : ""}>
              Prazno: c²
            </span>
            <span className="font-mono text-stone-400">
              {Math.round(progress * 100)} %
            </span>
            <span className={progress > 0.8 ? "font-bold text-blue-700" : ""}>
              Prazno: a² + b²
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(progress * 100)}
            onChange={(e) => {
              setPlaying(false);
              onChangeProgress(Number(e.target.value) / 100);
            }}
            className="mt-2 h-2 w-full cursor-pointer accent-blue-700"
          />
        </div>
      </div>
    </div>
  );
}

/** Step 4 Visual: Interactive Ladder leaning against a wall */
function LadderVisual({
  wallHeight,
  onChangeWallHeight,
  solved,
}: {
  wallHeight: number;
  onChangeWallHeight: (v: number) => void;
  solved: boolean;
}) {
  const base = 5;
  const ladderLen = Math.sqrt(base * base + wallHeight * wallHeight);
  const isExactTarget = Math.abs(ladderLen - 13) < 0.001;

  // Map meters to SVG coords: wall at x = 90, ground at y = 245, scale = 13.5px/m
  const wallX = 92;
  const groundY = 246;
  const pxPerM = 13.5;
  const footX = wallX + base * pxPerM;
  const topY = groundY - wallHeight * pxPerM;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-stone-200/80 bg-[#FAF9F6] p-4">
        <svg
          viewBox="0 0 420 280"
          className="mx-auto h-auto w-full max-w-[420px] select-none"
          role="img"
          aria-label={`Lestev ob steni: oddaljenost 5 m, višina ${wallHeight} m, dolžina lestve ${formatNumber(ladderLen)} m`}
        >
          {/* Sky/Grid subtle background */}
          <rect x={wallX} y={18} width={295} height={groundY - 18} fill="#FFFFFF" rx={4} />

          {/* Brick wall */}
          <rect
            x={30}
            y={18}
            width={wallX - 30}
            height={groundY - 18}
            fill="#E7E5E4"
            stroke="#A8A29E"
            strokeWidth={1.5}
          />
          {Array.from({ length: 10 }).map((_, idx) => (
            <line
              key={`brick-${idx}`}
              x1={30}
              y1={38 + idx * 22}
              x2={wallX}
              y2={38 + idx * 22}
              stroke="#D6D3D1"
              strokeWidth={1}
            />
          ))}

          {/* Ground */}
          <line
            x1={20}
            y1={groundY}
            x2={395}
            y2={groundY}
            stroke="#57534E"
            strokeWidth={3}
            strokeLinecap="round"
          />

          {/* Shaded right triangle */}
          <polygon
            points={`${wallX},${groundY} ${footX},${groundY} ${wallX},${topY}`}
            fill={isExactTarget ? "#D1FAE5" : "#DBEAFE"}
            fillOpacity={0.55}
          />

          {/* Right angle marker */}
          <path
            d={`M ${wallX + 12} ${groundY} L ${wallX + 12} ${groundY - 12} L ${wallX} ${groundY - 12}`}
            fill="none"
            stroke="#0F172A"
            strokeWidth={1.5}
          />

          {/* Ladder line (thick stylized rails) */}
          <line
            x1={footX}
            y1={groundY}
            x2={wallX}
            y2={topY}
            stroke={isExactTarget ? "#059669" : "#1D4ED8"}
            strokeWidth={6}
            strokeLinecap="round"
          />
          <line
            x1={footX}
            y1={groundY}
            x2={wallX}
            y2={topY}
            stroke="#FFFFFF"
            strokeWidth={2}
            strokeDasharray="3 9"
          />

          {/* Endpoints */}
          <circle
            cx={wallX}
            cy={topY}
            r={5.5}
            fill={isExactTarget ? "#059669" : "#1D4ED8"}
            stroke="#FFFFFF"
            strokeWidth={2}
          />
          <circle cx={footX} cy={groundY} r={4.5} fill="#0F172A" />

          {/* Dimension labels */}
          <text
            x={(wallX + footX) / 2}
            y={groundY + 20}
            textAnchor="middle"
            className="fill-slate-800 font-mono text-[13px] font-bold"
          >
            a = 5 m
          </text>

          <text
            x={wallX - 10}
            y={(groundY + topY) / 2 + 4}
            textAnchor="end"
            className="fill-amber-800 font-mono text-[13px] font-bold"
          >
            b = {wallHeight} m
          </text>

          {/* Live ladder badge */}
          <g
            transform={`translate(${Math.min(260, (wallX + footX) / 2 + 24)}, ${Math.max(54, (groundY + topY) / 2 - 12)})`}
          >
            <rect
              x={0}
              y={-18}
              width={132}
              height={34}
              rx={10}
              fill={isExactTarget ? "#059669" : "#0F172A"}
            />
            <text
              x={66}
              y={3}
              textAnchor="middle"
              className="fill-white font-mono text-[12px] font-bold"
            >
              c = {formatNumber(ladderLen)} m
            </text>
          </g>

          {/* Target indicator */}
          <text
            x={380}
            y={38}
            textAnchor="end"
            className="fill-stone-500 font-mono text-[11px] font-semibold"
          >
            Cilj: dolžina lestve c = 13 m
          </text>
        </svg>
      </div>

      <label className="block rounded-2xl border border-stone-200/90 bg-stone-50/70 p-4">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="text-slate-700">
            Premakni vrh lestve po steni (višina b):
          </span>
          <span className="rounded-lg bg-white px-2.5 py-1 font-mono text-sm text-blue-700 shadow-2xs">
            b = {wallHeight} m
          </span>
        </div>
        <input
          type="range"
          min={3}
          max={15}
          step={1}
          disabled={solved}
          value={wallHeight}
          onChange={(e) => onChangeWallHeight(Number(e.target.value))}
          className="mt-3 h-2 w-full cursor-pointer accent-blue-700 disabled:cursor-not-allowed"
        />
        <div className="mt-1.5 flex justify-between font-mono text-[11px] text-stone-400">
          <span>3 m</span>
          <span>9 m</span>
          <span>15 m</span>
        </div>
      </label>
    </div>
  );
}

/** Step 5 Visual: Interactive Pythagorean Triple Builder */
function TripleBuilderVisual({
  a,
  b,
  onChangeA,
  onChangeB,
  solved,
}: {
  a: number;
  b: number;
  onChangeA: (v: number) => void;
  onChangeB: (v: number) => void;
  solved: boolean;
}) {
  const cSq = a * a + b * b;
  const c = Math.sqrt(cSq);
  const isInteger = Number.isInteger(c);
  const isStarter345 = (a === 3 && b === 4) || (a === 4 && b === 3);

  const scale = Math.min(220 / Math.max(a, 5), 165 / Math.max(b, 5));
  const originX = 72;
  const originY = 215;
  const Ax = originX + a * scale;
  const By = originY - b * scale;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-stone-200/80 bg-[#FAF9F6] p-4">
        <svg
          viewBox="0 0 380 250"
          className="mx-auto h-auto w-full max-w-[380px] select-none"
          role="img"
          aria-label={`Graditelj trikotnika: a=${a}, b=${b}, c=${formatNumber(c)}`}
        >
          <polygon
            points={`${originX},${originY} ${Ax},${originY} ${originX},${By}`}
            fill={isInteger && !isStarter345 ? "#D1FAE5" : "#DBEAFE"}
            stroke={isInteger && !isStarter345 ? "#059669" : "#1D4ED8"}
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          <path
            d={`M ${originX + 12} ${originY} L ${originX + 12} ${originY - 12} L ${originX} ${originY - 12}`}
            fill="none"
            stroke="#0F172A"
            strokeWidth={1.5}
          />
          <text
            x={(originX + Ax) / 2}
            y={originY + 20}
            textAnchor="middle"
            className="fill-blue-800 font-mono text-[13px] font-bold"
          >
            a = {a}
          </text>
          <text
            x={originX - 10}
            y={(originY + By) / 2 + 4}
            textAnchor="end"
            className="fill-amber-800 font-mono text-[13px] font-bold"
          >
            b = {b}
          </text>
          <text
            x={(originX + Ax) / 2 + 16}
            y={(originY + By) / 2 - 8}
            textAnchor="start"
            className={`font-mono text-[14px] font-extrabold ${
              isInteger ? "fill-emerald-700" : "fill-slate-700"
            }`}
          >
            c = {formatNumber(c)}
          </text>
        </svg>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-xs">
          <div className="font-mono font-bold text-slate-800">
            {a}² + {b}² = {a * a} + {b * b} = {cSq} → c = √{cSq} ={" "}
            <span className={isInteger ? "text-emerald-700" : "text-slate-700"}>
              {formatNumber(c)}
            </span>
          </div>
          {isInteger ? (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-bold ${
                isStarter345
                  ? "bg-amber-100 text-amber-800"
                  : "bg-emerald-100 text-emerald-800"
              }`}
            >
              <Sparkles className="h-3 w-3" />
              {isStarter345 ? "To je 3-4-5, poišči novo!" : "Pitagorejska trojica!"}
            </span>
          ) : (
            <span className="font-medium text-stone-400">
              Ni celo število
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="rounded-2xl border border-stone-200/80 bg-stone-50/60 p-3.5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-blue-800">Kateta a</span>
            <span className="font-mono text-sm text-slate-900">{a}</span>
          </div>
          <input
            type="range"
            min={1}
            max={15}
            step={1}
            disabled={solved}
            value={a}
            onChange={(e) => onChangeA(Number(e.target.value))}
            className="mt-2 h-2 w-full cursor-pointer accent-blue-700"
          />
        </label>

        <label className="rounded-2xl border border-stone-200/80 bg-stone-50/60 p-3.5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-amber-800">Kateta b</span>
            <span className="font-mono text-sm text-slate-900">{b}</span>
          </div>
          <input
            type="range"
            min={1}
            max={15}
            step={1}
            disabled={solved}
            value={b}
            onChange={(e) => onChangeB(Number(e.target.value))}
            className="mt-2 h-2 w-full cursor-pointer accent-amber-600"
          />
        </label>
      </div>
    </div>
  );
}

/** Step 6 Visual: Coordinate plane distance with toggleable hidden right triangle */
function CoordinateDistanceVisual({
  showTriangle,
  onToggleTriangle,
}: {
  showTriangle: boolean;
  onToggleTriangle: () => void;
}) {
  // Grid x: 0..12, y: 0..9. Point A(2, 1), Point B(10, 7)
  const padL = 38;
  const padB = 34;
  const padT = 20;
  const padR = 22;
  const cell = 28;
  const maxX = 12;
  const maxY = 8;
  const w = padL + maxX * cell + padR;
  const h = padT + maxY * cell + padB;

  const toX = (x: number) => padL + x * cell;
  const toY = (y: number) => padT + (maxY - y) * cell;

  const Ax = toX(2);
  const Ay = toY(1);
  const Bx = toX(10);
  const By = toY(7);
  const Cx = toX(10);
  const Cy = toY(1);

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-stone-200/80 bg-[#FAF9F6] p-3 sm:p-4">
        <svg
          viewBox={`0 0 ${w} ${h}`}
          className="mx-auto h-auto w-full max-w-[440px] select-none"
          role="img"
          aria-label="Koordinatna ravnina s točkama A(2, 1) in B(10, 7)"
        >
          {/* Grid */}
          {Array.from({ length: maxX + 1 }).map((_, gx) => (
            <g key={`gx-${gx}`}>
              <line
                x1={toX(gx)}
                y1={toY(0)}
                x2={toX(gx)}
                y2={toY(maxY)}
                stroke={gx === 0 ? "#475569" : "#E7E5E4"}
                strokeWidth={gx === 0 ? 1.8 : 1}
              />
              {gx % 2 === 0 && (
                <text
                  x={toX(gx)}
                  y={toY(0) + 16}
                  textAnchor="middle"
                  className="fill-stone-500 font-mono text-[10px]"
                >
                  {gx}
                </text>
              )}
            </g>
          ))}
          {Array.from({ length: maxY + 1 }).map((_, gy) => (
            <g key={`gy-${gy}`}>
              <line
                x1={toX(0)}
                y1={toY(gy)}
                x2={toX(maxX)}
                y2={toY(gy)}
                stroke={gy === 0 ? "#475569" : "#E7E5E4"}
                strokeWidth={gy === 0 ? 1.8 : 1}
              />
              {gy % 2 === 0 && (
                <text
                  x={toX(0) - 10}
                  y={toY(gy) + 3.5}
                  textAnchor="end"
                  className="fill-stone-500 font-mono text-[10px]"
                >
                  {gy}
                </text>
              )}
            </g>
          ))}

          {/* Hidden Right Triangle */}
          {showTriangle && (
            <g>
              <polygon
                points={`${Ax},${Ay} ${Cx},${Cy} ${Bx},${By}`}
                fill="#DBEAFE"
                fillOpacity={0.45}
              />
              <line
                x1={Ax}
                y1={Ay}
                x2={Cx}
                y2={Cy}
                stroke="#1D4ED8"
                strokeWidth={2}
                strokeDasharray="5 4"
              />
              <line
                x1={Cx}
                y1={Cy}
                x2={Bx}
                y2={By}
                stroke="#D97706"
                strokeWidth={2}
                strokeDasharray="5 4"
              />
              <path
                d={`M ${Cx - 10} ${Cy} L ${Cx - 10} ${Cy - 10} L ${Cx} ${Cy - 10}`}
                fill="none"
                stroke="#0F172A"
                strokeWidth={1.5}
              />
              <text
                x={(Ax + Cx) / 2}
                y={Cy + 15}
                textAnchor="middle"
                className="fill-blue-800 font-mono text-[11px] font-bold"
              >
                Δx = 10 − 2 = 8
              </text>
              <text
                x={Cx + 8}
                y={(Cy + By) / 2 + 4}
                textAnchor="start"
                className="fill-amber-800 font-mono text-[11px] font-bold"
              >
                Δy = 6
              </text>
            </g>
          )}

          {/* Direct segment AB */}
          <line
            x1={Ax}
            y1={Ay}
            x2={Bx}
            y2={By}
            stroke="#059669"
            strokeWidth={3}
            strokeLinecap="round"
          />

          {/* Points A and B */}
          <circle cx={Ax} cy={Ay} r={5.5} fill="#0F172A" stroke="#FFFFFF" strokeWidth={2} />
          <circle cx={Bx} cy={By} r={5.5} fill="#0F172A" stroke="#FFFFFF" strokeWidth={2} />

          <text
            x={Ax - 6}
            y={Ay - 10}
            textAnchor="start"
            className="fill-slate-900 font-mono text-[12px] font-bold"
          >
            A(2, 1)
          </text>
          <text
            x={Bx - 6}
            y={By - 10}
            textAnchor="end"
            className="fill-slate-900 font-mono text-[12px] font-bold"
          >
            B(10, 7)
          </text>
          <text
            x={(Ax + Bx) / 2 - 14}
            y={(Ay + By) / 2 - 8}
            textAnchor="end"
            className="fill-emerald-700 font-mono text-[13px] font-extrabold"
          >
            d = ?
          </text>
        </svg>

        <div className="mt-2 flex justify-center">
          <button
            type="button"
            onClick={onToggleTriangle}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 shadow-2xs transition-colors hover:border-blue-300 hover:text-blue-700"
          >
            {showTriangle ? (
              <>
                <EyeOff className="h-3.5 w-3.5" />
                Skrij skriti pravokotni trikotnik
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" />
                Razkrij skriti pravokotni trikotnik
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export function PythagoreanLesson() {
  const lesson = getLessonBySlug("pitagorov-izrek")!;

  // Step 1 state
  const [step1A, setStep1A] = useState(3);
  const [step1B, setStep1B] = useState(4);
  const [step1Choice, setStep1Choice] = useState<string | null>(null);

  // Step 2 state
  const [proofProgress, setProofProgress] = useState(0);
  const [step2Choice, setStep2Choice] = useState<string | null>(null);

  // Step 3 state
  const [step3Answer, setStep3Answer] = useState<string>("");

  // Step 4 state
  const [ladderHeight, setLadderHeight] = useState(7);

  // Step 5 state
  const [builderA, setBuilderA] = useState(3);
  const [builderB, setBuilderB] = useState(4);

  // Step 6 state
  const [showCoordTriangle, setShowCoordTriangle] = useState(false);
  const [step6Choice, setStep6Choice] = useState<string | null>(null);

  function resetAllState() {
    setStep1A(3);
    setStep1B(4);
    setStep1Choice(null);
    setProofProgress(0);
    setStep2Choice(null);
    setStep3Answer("");
    setLadderHeight(7);
    setBuilderA(3);
    setBuilderB(4);
    setShowCoordTriangle(false);
    setStep6Choice(null);
  }

  const steps: InteractiveLessonStep[] = useMemo(
    () => [
      {
        id: "squares-discovery",
        badge: "Korak 1 · Raziskovanje",
        title: "Skrita povezava med tremi kvadrati",
        prompt:
          "Premakni drsnika za kateti a in b ter opazuj ploščine vseh treh kvadratov. Katera povezava drži za vsak pravokotni trikotnik?",
        hint: "Poglej barvno enačbo pod sliko za več različnih vrednosti (npr. a = 3, b = 4 ali a = 2, b = 5). Primerjaj vsoto modrega in rumenega kvadrata z zelenim.",
        render: ({ solved }) => (
          <div className="space-y-5">
            <SquaresExplorerVisual
              a={step1A}
              b={step1B}
              onChangeA={setStep1A}
              onChangeB={setStep1B}
            />
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {[
                { id: "a_plus_b", label: "a + b = c" },
                { id: "a2_plus_b2", label: "a² + b² = c²" },
                { id: "a2_times_b2", label: "a² · b² = c²" },
                { id: "2a_plus_2b", label: "2a + 2b = c²" },
              ].map((opt) => {
                const selected = step1Choice === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={solved}
                    onClick={() => setStep1Choice(opt.id)}
                    className={`cursor-pointer rounded-2xl border px-4 py-3.5 text-left font-mono text-sm font-bold transition-all disabled:cursor-default ${
                      selected
                        ? solved
                          ? "border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20"
                          : "border-blue-600 bg-blue-50 text-blue-900 ring-2 ring-blue-600/20"
                        : "border-stone-200 bg-white text-slate-800 hover:border-stone-300 hover:bg-stone-50"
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
          if (step1Choice === "a2_plus_b2") {
            return {
              correct: true,
              feedbackTitle: "Točno! To je Pitagorov izrek.",
              feedbackBody:
                "Čeprav se dolžine a + b ne seštejejo v c, se ploščini kvadratov nad katetama (a² in b²) vedno natančno seštejeta v ploščino kvadrata nad hipotenuzo (c²).",
            };
          }
          return {
            correct: false,
            feedbackBody:
              "Preizkusi za a = 3 in b = 4: dolžina hipotenuze je c = 5, ploščine kvadratov pa so 9, 16 in 25. Kako iz 9 in 16 dobiš 25?",
          };
        },
      },
      {
        id: "visual-proof",
        badge: "Korak 2 · Vizualni dokaz",
        title: "Zakaj to vedno drži? Premakni štiri trikotnike",
        prompt:
          "Povleci drsnik (ali klikni Animiraj dokaz) in opazuj, kako se 4 skladni pravokotni trikotniki premaknejo znotraj istega velikega kvadrata. Zakaj ta animacija dokaže a² + b² = c²?",
        hint: "Velikost zunanjega kvadrata (a + b)² in skupna ploščina 4 modrih trikotnikov se med premikom ne spremenita. Kaj to pomeni za preostali beli del?",
        render: ({ solved }) => (
          <div className="space-y-5">
            <ProofRearrangementVisual
              progress={proofProgress}
              onChangeProgress={setProofProgress}
            />
            <div className="space-y-2.5">
              {[
                {
                  id: "same_remaining",
                  label:
                    "Veliki kvadrat in 4 trikotniki ohranijo enako ploščino, zato mora biti tudi preostali prazni del (c² in a² + b²) popolnoma enak.",
                },
                {
                  id: "shrink_triangles",
                  label:
                    "Med premikom se modri trikotniki zmanjšajo, da nastane prostor za kvadrata a² in b².",
                },
                {
                  id: "only_for_345",
                  label:
                    "Dokaz deluje samo takrat, kadar je stranica b natanko dvakrat daljša od a.",
                },
              ].map((opt) => {
                const selected = step2Choice === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={solved}
                    onClick={() => setStep2Choice(opt.id)}
                    className={`w-full cursor-pointer rounded-2xl border px-4 py-3.5 text-left text-sm font-medium leading-relaxed transition-all disabled:cursor-default ${
                      selected
                        ? solved
                          ? "border-emerald-500 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-500/20"
                          : "border-blue-600 bg-blue-50 text-blue-950 ring-2 ring-blue-600/20"
                        : "border-stone-200 bg-white text-slate-700 hover:border-stone-300 hover:bg-stone-50"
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
          if (step2Choice === "same_remaining") {
            return {
              correct: true,
              feedbackTitle: "Brezhiben geometrijski uvid!",
              feedbackBody:
                "Brez ene same algebraične enačbe smo videli: (veliki kvadrat − 4 trikotniki) je na začetku c², na koncu pa a² + b². Zato velja c² = a² + b² za vsak pravokotni trikotnik!",
            };
          }
          return {
            correct: false,
            feedbackBody:
              "Povleci drsnik od 0 % do 100 %: modri trikotniki le drsijo brez spreminjanja velikosti, zunanji okvir pa ostane enak. Kaj velja za nepokriti del?",
          };
        },
      },
      {
        id: "find-hypotenuse",
        badge: "Korak 3 · Prvi izračun",
        title: "Poišči dolžino hipotenuze",
        prompt:
          "Pravokotni trikotnik ima kateti dolžine a = 6 in b = 8. Kolikšna je dolžina hipotenuze c?",
        hint: "Izračunaj a² + b² = 6² + 8² = 36 + 64 = 100. Nato poišči število c, za katero velja c² = 100.",
        render: ({ solved }) => (
          <div className="space-y-5">
            <div className="rounded-2xl border border-stone-200/80 bg-[#FAF9F6] p-5">
              <svg
                viewBox="0 0 360 210"
                className="mx-auto h-auto w-full max-w-[340px]"
                role="img"
                aria-label="Pravokotni trikotnik s katetama 6 in 8 ter neznano hipotenuzo c"
              >
                <polygon
                  points="85,175 265,175 85,40"
                  fill="#DBEAFE"
                  fillOpacity={0.55}
                  stroke="#0F172A"
                  strokeWidth={2.5}
                  strokeLinejoin="round"
                />
                <path
                  d="M 99 175 L 99 161 L 85 161"
                  fill="none"
                  stroke="#0F172A"
                  strokeWidth={1.6}
                />
                <text
                  x={175}
                  y={197}
                  textAnchor="middle"
                  className="fill-blue-800 font-mono text-[15px] font-bold"
                >
                  a = 6
                </text>
                <text
                  x={72}
                  y={112}
                  textAnchor="end"
                  className="fill-amber-800 font-mono text-[15px] font-bold"
                >
                  b = 8
                </text>
                <text
                  x={194}
                  y={98}
                  textAnchor="start"
                  className="fill-emerald-700 font-mono text-[16px] font-extrabold"
                >
                  c = {solved ? "10" : "?"}
                </text>
              </svg>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {["10", "12", "14", "100"].map((val) => {
                const selected = step3Answer === val;
                return (
                  <button
                    key={val}
                    type="button"
                    disabled={solved}
                    onClick={() => setStep3Answer(val)}
                    className={`cursor-pointer rounded-2xl border px-4 py-3.5 text-center font-mono text-base font-extrabold transition-all disabled:cursor-default ${
                      selected
                        ? solved
                          ? "border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20"
                          : "border-blue-600 bg-blue-50 text-blue-900 ring-2 ring-blue-600/20"
                        : "border-stone-200 bg-white text-slate-800 hover:border-stone-300 hover:bg-stone-50"
                    }`}
                  >
                    c = {val}
                  </button>
                );
              })}
            </div>
          </div>
        ),
        canCheck: () => step3Answer !== "",
        check: () => {
          if (step3Answer === "10") {
            return {
              correct: true,
              feedbackTitle: "Zadetek v polno! c = 10.",
              feedbackBody:
                "6² + 8² = 36 + 64 = 100, torej je c = √100 = 10. Opazi tudi lep trik: (6, 8, 10) je natanko dvakrat povečan trikotnik (3, 4, 5)!",
            };
          }
          if (step3Answer === "100") {
            return {
              correct: false,
              feedbackBody:
                "100 je ploščina kvadrata c² (6² + 8² = 100). Ne pozabi koreniti, da dobiš dolžino stranice c!",
            };
          }
          return {
            correct: false,
            feedbackBody:
              "Uporabi c² = 6² + 8² = 36 + 64 = 100, nato izračunaj √100.",
          };
        },
      },
      {
        id: "ladder-leg",
        badge: "Korak 4 · Iskanje katete",
        title: "Lestev ob steni",
        prompt:
          "13 metrov dolga lestev je prislonjena ob steno, njeno dno pa je 5 metrov stran od stene. Povleci drsnik in nastavi točno višino b, do katere sega lestev!",
        hint: "Tokrat poznamo hipotenuzo c = 13 in kateto a = 5. Zato odštevamo: b² = 13² − 5² = 169 − 25 = 144.",
        checkLabel: "Preveri višino",
        render: ({ solved }) => (
          <LadderVisual
            wallHeight={ladderHeight}
            onChangeWallHeight={setLadderHeight}
            solved={solved}
          />
        ),
        canCheck: () => true,
        check: () => {
          if (ladderHeight === 12) {
            return {
              correct: true,
              feedbackTitle: "Natančno! Lestev sega 12 metrov visoko.",
              feedbackBody:
                "Ker iščemo kateto, odštejemo: b = √(13² − 5²) = √(169 − 25) = √144 = 12 m. Trojica (5, 12, 13) je ena najbolj znanih pitagorejskih trojic!",
            };
          }
          return {
            correct: false,
            feedbackBody:
              ladderHeight < 12
                ? `Pri višini ${ladderHeight} m je lestev prekratka (${formatNumber(Math.sqrt(25 + ladderHeight * ladderHeight))} m < 13 m). Dvigni vrh lestve višje!`
                : `Pri višini ${ladderHeight} m bi morala biti lestev predolga (${formatNumber(Math.sqrt(25 + ladderHeight * ladderHeight))} m > 13 m). Spusti vrh lestve nižje!`,
          };
        },
      },
      {
        id: "triple-builder",
        badge: "Korak 5 · Interaktivni izziv",
        title: "Zgradi svojo pitagorejsko trojico",
        prompt:
          "Pravokotni trikotnik, pri katerem so vse tri stranice cela števila, imenujemo pitagorejska trojica. Z drsnikoma sestavi poljubno pitagorejsko trojico, ki NI 3-4-5!",
        hint: "Lahko povečaš 3-4-5 za dvakrat ali trikrat (npr. 6-8-10 ali 9-12-15), ali pa poiščeš popolnoma novo osnovno trojico, kot je 5-12-13 ali 8-15-17!",
        checkLabel: "Preveri moj trikotnik",
        render: ({ solved }) => (
          <TripleBuilderVisual
            a={builderA}
            b={builderB}
            onChangeA={setBuilderA}
            onChangeB={setBuilderB}
            solved={solved}
          />
        ),
        canCheck: () => true,
        check: () => {
          const c = Math.sqrt(builderA * builderA + builderB * builderB);
          const isStarter =
            (builderA === 3 && builderB === 4) ||
            (builderA === 4 && builderB === 3);

          if (isStarter) {
            return {
              correct: false,
              feedbackBody:
                "3-4-5 že poznamo! Premakni drsnika in sestavi drugo celoštevilsko trojico (npr. poskusi a = 5, b = 12 ali večkratnik 3-4-5).",
            };
          }
          if (Number.isInteger(c)) {
            const isPrimitive = gcd(builderA, builderB) === 1;
            const sorted = [builderA, builderB].sort((x, y) => x - y);
            return {
              correct: true,
              feedbackTitle: `Bravo! Našel/a si trojico (${sorted[0]}, ${sorted[1]}, ${c}).`,
              feedbackBody: isPrimitive
                ? `${sorted[0]}² + ${sorted[1]}² = ${c}²! Še bolje — to je PRIMITIVNA pitagorejska trojica, ker števila nimajo skupnega delitelja večjega od 1.`
                : `${sorted[0]}² + ${sorted[1]}² = ${c}²! To je večkratnik osnovne trojice, ki ga dobimo s skaliranjem vseh stranic z istim faktorjem.`,
            };
          }
          return {
            correct: false,
            feedbackBody: `Za a = ${builderA} in b = ${builderB} je c = ${formatNumber(c)}, kar ni celo število. Išči tak par, pri katerem se pojavi zelena značka »Pitagorejska trojica!«.`,
          };
        },
      },
      {
        id: "coordinate-distance",
        badge: "Korak 6 · Uporaba v praksi",
        title: "Razdalja med točkama na ravnini",
        prompt:
          "Kakšna je zračna razdalja d med točkama A(2, 1) in B(10, 7)? Namig: klikni gumb pod grafom, da razkriješ skriti pravokotni trikotnik!",
        hint: "Vodoravni premik je Δx = 10 − 2 = 8, navpični premik pa Δy = 7 − 1 = 6. Nato uporabi Pitagorov izrek: d = √(8² + 6²).",
        render: ({ solved }) => (
          <div className="space-y-5">
            <CoordinateDistanceVisual
              showTriangle={showCoordTriangle}
              onToggleTriangle={() => setShowCoordTriangle((v) => !v)}
            />
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {["8", "10", "12", "14"].map((val) => {
                const selected = step6Choice === val;
                return (
                  <button
                    key={val}
                    type="button"
                    disabled={solved}
                    onClick={() => setStep6Choice(val)}
                    className={`cursor-pointer rounded-2xl border px-4 py-3.5 text-center font-mono text-base font-extrabold transition-all disabled:cursor-default ${
                      selected
                        ? solved
                          ? "border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20"
                          : "border-blue-600 bg-blue-50 text-blue-900 ring-2 ring-blue-600/20"
                        : "border-stone-200 bg-white text-slate-800 hover:border-stone-300 hover:bg-stone-50"
                    }`}
                  >
                    d = {val}
                  </button>
                );
              })}
            </div>
          </div>
        ),
        canCheck: () => step6Choice !== null,
        check: () => {
          if (step6Choice === "10") {
            return {
              correct: true,
              feedbackTitle: "Popolno! Formula za razdaljo je Pitagorov izrek.",
              feedbackBody:
                "Vodoravna kateta je Δx = 8, navpična pa Δy = 6, zato je d = √(8² + 6²) = √100 = 10. Zdaj veš, od kod prihaja formula d = √((x₂ − x₁)² + (y₂ − y₁)²)!",
            };
          }
          return {
            correct: false,
            feedbackBody:
              "Razkrij skriti pravokotni trikotnik: vodoravna razdalja je 8 enot, navpična pa 6 enot. Koliko je √(8² + 6²)?",
          };
        },
      },
    ],
    [
      step1A,
      step1B,
      step1Choice,
      proofProgress,
      step2Choice,
      step3Answer,
      ladderHeight,
      builderA,
      builderB,
      showCoordTriangle,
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
