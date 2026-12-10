"use client";

import { useMemo, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { getLessonBySlug } from "@/lib/learning";
import {
  LessonPlayer,
  type InteractiveLessonStep,
} from "@/components/learning/lesson-player";

function fmt(n: number): string {
  if (Number.isInteger(n)) return String(n);
  return n.toFixed(1).replace(".", ",");
}

/** Shared coordinate plane helper for parabolas */
function ParabolaCanvas({
  xMin = -5,
  xMax = 5,
  yMin = -5,
  yMax = 6,
  fn,
  refFn,
  stroke = "#059669",
  vertex,
  targetVertex,
  roots = [],
  symmetryX,
  probeX,
  caption,
}: {
  xMin?: number;
  xMax?: number;
  yMin?: number;
  yMax?: number;
  fn: (x: number) => number;
  refFn?: (x: number) => number;
  stroke?: string;
  vertex?: { x: number; y: number };
  targetVertex?: { x: number; y: number };
  roots?: number[];
  symmetryX?: number;
  probeX?: number;
  caption?: string;
}) {
  const w = 420;
  const h = 280;
  const padL = 34;
  const padR = 20;
  const padT = 18;
  const padB = 28;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const toX = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
  const toY = (y: number) => padT + ((yMax - y) / (yMax - yMin)) * plotH;

  function buildPath(f: (x: number) => number): string {
    const samples = 120;
    const pts: string[] = [];
    for (let i = 0; i <= samples; i++) {
      const x = xMin + (i / samples) * (xMax - xMin);
      const y = f(x);
      if (y < yMin - 1.5 || y > yMax + 1.5) continue;
      const cmd = pts.length === 0 ? "M" : "L";
      pts.push(`${cmd} ${toX(x).toFixed(1)} ${toY(y).toFixed(1)}`);
    }
    return pts.join(" ");
  }

  const xTicks: number[] = [];
  for (let x = Math.ceil(xMin); x <= Math.floor(xMax); x++) xTicks.push(x);
  const yTicks: number[] = [];
  for (let y = Math.ceil(yMin); y <= Math.floor(yMax); y++) yTicks.push(y);

  const probeY = probeX !== undefined ? fn(probeX) : null;

  return (
    <div className="rounded-2xl border border-stone-200/80 bg-[#FAF9F6] p-3 sm:p-4">
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="mx-auto h-auto w-full max-w-[430px] select-none"
        role="img"
        aria-label={caption ?? "Graf kvadratne funkcije"}
      >
        <defs>
          <clipPath id="parabola-plot-clip">
            <rect x={padL} y={padT} width={plotW} height={plotH} />
          </clipPath>
        </defs>

        <rect
          x={padL}
          y={padT}
          width={plotW}
          height={plotH}
          fill="#FFFFFF"
          rx={6}
        />

        {/* Grid lines */}
        {xTicks.map((gx) => (
          <g key={`gx-${gx}`}>
            <line
              x1={toX(gx)}
              y1={padT}
              x2={toX(gx)}
              y2={padT + plotH}
              stroke={gx === 0 ? "#475569" : "#E7E5E4"}
              strokeWidth={gx === 0 ? 1.7 : 1}
            />
            {gx !== 0 && (
              <text
                x={toX(gx)}
                y={toY(0) + 14}
                textAnchor="middle"
                className="fill-stone-400 font-mono text-[9px]"
              >
                {gx}
              </text>
            )}
          </g>
        ))}

        {yTicks.map((gy) => (
          <g key={`gy-${gy}`}>
            <line
              x1={padL}
              y1={toY(gy)}
              x2={padL + plotW}
              y2={toY(gy)}
              stroke={gy === 0 ? "#475569" : "#E7E5E4"}
              strokeWidth={gy === 0 ? 1.7 : 1}
            />
            {gy !== 0 && gy % 2 === 0 && (
              <text
                x={padL - 8}
                y={toY(gy) + 3}
                textAnchor="end"
                className="fill-stone-400 font-mono text-[9px]"
              >
                {gy}
              </text>
            )}
          </g>
        ))}

        <g clipPath="url(#parabola-plot-clip)">
          {/* Reference curve y = x^2 */}
          {refFn && (
            <path
              d={buildPath(refFn)}
              fill="none"
              stroke="#94A3B8"
              strokeWidth={1.7}
              strokeDasharray="5 4"
            />
          )}

          {/* Axis of symmetry */}
          {symmetryX !== undefined && (
            <line
              x1={toX(symmetryX)}
              y1={padT}
              x2={toX(symmetryX)}
              y2={padT + plotH}
              stroke="#7C3AED"
              strokeWidth={1.8}
              strokeDasharray="6 4"
            />
          )}

          {/* Main parabola */}
          <path
            d={buildPath(fn)}
            fill="none"
            stroke={stroke}
            strokeWidth={3}
            strokeLinecap="round"
          />

          {/* Target vertex marker */}
          {targetVertex && (
            <g>
              <circle
                cx={toX(targetVertex.x)}
                cy={toY(targetVertex.y)}
                r={10}
                fill="#FEF3C7"
                stroke="#D97706"
                strokeWidth={2}
                strokeDasharray="3 2"
              />
              <text
                x={toX(targetVertex.x) + 14}
                y={toY(targetVertex.y) + 4}
                className="fill-amber-800 font-mono text-[11px] font-bold"
              >
                Cilj T({targetVertex.x}, {targetVertex.y})
              </text>
            </g>
          )}

          {/* Roots */}
          {roots.map((rx, idx) => (
            <g key={`root-${idx}`}>
              <circle
                cx={toX(rx)}
                cy={toY(0)}
                r={5.5}
                fill="#059669"
                stroke="#FFFFFF"
                strokeWidth={2}
              />
              <text
                x={toX(rx)}
                y={toY(0) - 10}
                textAnchor="middle"
                className="fill-emerald-900 font-mono text-[11px] font-bold"
              >
                x={fmt(rx)}
              </text>
            </g>
          ))}

          {/* Current vertex */}
          {vertex && (
            <g>
              <circle
                cx={toX(vertex.x)}
                cy={toY(vertex.y)}
                r={5.5}
                fill="#0F172A"
                stroke="#FFFFFF"
                strokeWidth={2}
              />
            </g>
          )}

          {/* Probe point */}
          {probeX !== undefined && probeY !== null && probeY >= yMin && probeY <= yMax && (
            <g>
              <line
                x1={toX(probeX)}
                y1={toY(0)}
                x2={toX(probeX)}
                y2={toY(probeY)}
                stroke="#2563EB"
                strokeWidth={1.6}
                strokeDasharray="3 3"
              />
              <circle
                cx={toX(probeX)}
                cy={toY(probeY)}
                r={6}
                fill="#1D4ED8"
                stroke="#FFFFFF"
                strokeWidth={2}
              />
            </g>
          )}
        </g>

        {/* Axis names */}
        <text
          x={padL + plotW - 6}
          y={toY(0) - 6}
          textAnchor="end"
          className="fill-slate-600 font-mono text-[11px] font-bold"
        >
          x
        </text>
        <text
          x={toX(0) + 8}
          y={padT + 12}
          className="fill-slate-600 font-mono text-[11px] font-bold"
        >
          y
        </text>
      </svg>

      {caption && (
        <div className="mt-2 text-center font-mono text-xs font-bold text-slate-700">
          {caption}
        </div>
      )}
    </div>
  );
}

/** Step 6 Visual: Basketball parabolic trajectory h(t) = -5t^2 + 10t + 2 */
function BasketballArcVisual({
  timeT,
  onChangeTime,
}: {
  timeT: number;
  onChangeTime: (v: number) => void;
}) {
  const hFn = (t: number) => -5 * t * t + 10 * t + 2;
  const currentH = Math.max(0, hFn(timeT));

  const w = 420;
  const h = 250;
  const padL = 42;
  const padR = 24;
  const padT = 22;
  const padB = 34;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const tMax = 2.25;
  const hMax = 8;
  const toX = (t: number) => padL + (t / tMax) * plotW;
  const toY = (y: number) => padT + ((hMax - y) / hMax) * plotH;

  const arcPoints: string[] = [];
  for (let i = 0; i <= 80; i++) {
    const t = (i / 80) * 2.18;
    const y = Math.max(0, hFn(t));
    arcPoints.push(`${i === 0 ? "M" : "L"} ${toX(t).toFixed(1)} ${toY(y).toFixed(1)}`);
  }

  const isPeak = Math.abs(timeT - 1) < 0.01;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-stone-200/80 bg-[#FAF9F6] p-3 sm:p-4">
        <svg
          viewBox={`0 0 ${w} ${h}`}
          className="mx-auto h-auto w-full max-w-[430px] select-none"
          role="img"
          aria-label="Parabolični let košarkarske žoge h(t) = -5t² + 10t + 2"
        >
          <rect x={padL} y={padT} width={plotW} height={plotH} fill="#FFFFFF" rx={6} />

          {/* Horizontal height guides */}
          {[0, 2, 4, 6, 7, 8].map((gy) => (
            <g key={`hy-${gy}`}>
              <line
                x1={padL}
                y1={toY(gy)}
                x2={padL + plotW}
                y2={toY(gy)}
                stroke={gy === 0 ? "#475569" : "#E7E5E4"}
                strokeWidth={gy === 0 ? 2 : 1}
              />
              <text
                x={padL - 8}
                y={toY(gy) + 3.5}
                textAnchor="end"
                className="fill-stone-500 font-mono text-[10px]"
              >
                {gy} m
              </text>
            </g>
          ))}

          {/* Time labels */}
          {[0, 0.5, 1, 1.5, 2].map((gt) => (
            <text
              key={`gt-${gt}`}
              x={toX(gt)}
              y={toY(0) + 16}
              textAnchor="middle"
              className="fill-stone-500 font-mono text-[10px]"
            >
              {fmt(gt)} s
            </text>
          ))}

          {/* Full trajectory arc */}
          <path
            d={arcPoints.join(" ")}
            fill="none"
            stroke="#EA580C"
            strokeWidth={2.5}
            strokeDasharray="6 4"
            strokeOpacity={0.6}
          />

          {/* Height drop line */}
          <line
            x1={toX(timeT)}
            y1={toY(0)}
            x2={toX(timeT)}
            y2={toY(currentH)}
            stroke={isPeak ? "#059669" : "#1D4ED8"}
            strokeWidth={2}
            strokeDasharray="4 3"
          />

          {/* Basketball */}
          <circle
            cx={toX(timeT)}
            cy={toY(currentH)}
            r={9}
            fill={isPeak ? "#059669" : "#EA580C"}
            stroke="#FFFFFF"
            strokeWidth={2}
          />

          {/* Live readout badge */}
          <g transform={`translate(${Math.min(w - 145, Math.max(padL + 8, toX(timeT) - 55))}, ${Math.max(padT + 8, toY(currentH) - 34)})`}>
            <rect width={118} height={24} rx={8} fill="#0F172A" />
            <text
              x={59}
              y={15}
              textAnchor="middle"
              className="fill-white font-mono text-[11px] font-bold"
            >
              h({fmt(timeT)}) = {fmt(currentH)} m
            </text>
          </g>
        </svg>
      </div>

      <label className="block rounded-2xl border border-stone-200/90 bg-stone-50/70 p-4">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="text-slate-700">Premikaj čas leta žoge (t):</span>
          <span className="rounded-lg bg-white px-2.5 py-1 font-mono text-sm text-emerald-700 shadow-2xs">
            t = {fmt(timeT)} s → h = {fmt(currentH)} m
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={2.1}
          step={0.1}
          value={timeT}
          onChange={(e) => onChangeTime(Number(e.target.value))}
          className="mt-3 h-2 w-full cursor-pointer accent-emerald-600"
        />
      </label>
    </div>
  );
}

export function QuadraticLesson() {
  const lesson = getLessonBySlug("kvadratna-funkcija")!;

  // Step 1: Parameter a explorer
  const [paramA, setParamA] = useState(1);
  const [step1Choice, setStep1Choice] = useState<string | null>(null);

  // Step 2: Vertex form (x - p)^2 + q -> hit T(2, -3)
  const [vertexP, setVertexP] = useState(0);
  const [vertexQ, setVertexQ] = useState(0);

  // Step 3: Discriminant c slider in x^2 - 4x + c -> target c = 4 (D = 0)
  const [paramC, setParamC] = useState(1);

  // Step 4: Factored form probe
  const [probeX, setProbeX] = useState(1);
  const [step4Choice, setStep4Choice] = useState<string | null>(null);

  // Step 5: Axis of symmetry
  const [showSymmetry, setShowSymmetry] = useState(false);
  const [step5Choice, setStep5Choice] = useState<string | null>(null);

  // Step 6: Basketball max height
  const [ballTime, setBallTime] = useState(0.3);
  const [step6Choice, setStep6Choice] = useState<string | null>(null);

  function resetAllState() {
    setParamA(1);
    setStep1Choice(null);
    setVertexP(0);
    setVertexQ(0);
    setParamC(1);
    setProbeX(1);
    setStep4Choice(null);
    setShowSymmetry(false);
    setStep5Choice(null);
    setBallTime(0.3);
    setStep6Choice(null);
  }

  const steps: InteractiveLessonStep[] = useMemo(
    () => [
      {
        id: "param-a",
        badge: "Korak 1 · Oblika parabole",
        title: "Kako koeficient a obrne in zoži parabolo?",
        prompt:
          "Premikaj drsnik za koeficient a pri funkciji f(x) = a·x² in jo primerjaj s črtkano osnovno parabolo y = x². Katera vrednost a naredi parabolo obrnjeno NAVZDOL in OŽJO od y = x²?",
        hint: "Opazuj, kaj se zgodi, ko gre a pod 0 (parabola se obrne navzdol) in kaj se zgodi, ko je |a| večji od 1 (parabola postane strmejša in ožja).",
        render: ({ solved }) => (
          <div className="space-y-4">
            <ParabolaCanvas
              fn={(x) => paramA * x * x}
              refFn={(x) => x * x}
              vertex={{ x: 0, y: 0 }}
              caption={`f(x) = ${fmt(paramA)}x²   (črtkano: y = x²)`}
            />

            <label className="block rounded-2xl border border-stone-200/80 bg-stone-50/70 p-3.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-emerald-800">Koeficient a</span>
                <span className="font-mono text-sm text-slate-900">
                  a = {fmt(paramA)}
                </span>
              </div>
              <input
                type="range"
                min={-2.5}
                max={2.5}
                step={0.5}
                value={paramA}
                onChange={(e) => setParamA(Number(e.target.value))}
                className="mt-2 h-2 w-full cursor-pointer accent-emerald-600"
              />
            </label>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {[
                { id: "a_2", label: "a = 2" },
                { id: "a_05", label: "a = 0,5" },
                { id: "a_-05", label: "a = −0,5" },
                { id: "a_-2", label: "a = −2" },
              ].map((opt) => {
                const selected = step1Choice === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={solved}
                    onClick={() => setStep1Choice(opt.id)}
                    className={`cursor-pointer rounded-2xl border px-4 py-3 text-center font-mono text-sm font-bold transition-all disabled:cursor-default ${
                      selected
                        ? solved
                          ? "border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20"
                          : "border-emerald-600 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-600/20"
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
          if (step1Choice === "a_-2") {
            return {
              correct: true,
              feedbackTitle: "Točno! a = −2 jo obrne navzdol in zoži.",
              feedbackBody:
                "Predznak (−) obrne parabolo navzdol, ker so vse vrednosti negativne, absolutna vrednost |−2| = 2 > 1 pa jo potegne navpično in naredi ožjo od y = x².",
            };
          }
          return {
            correct: false,
            feedbackBody:
              "Nastavi drsnik na vsako od ponujenih vrednosti: negativni a obrne parabolo navzdol, |a| > 1 pa jo zoži (pri |a| < 1 postane širša).",
          };
        },
      },
      {
        id: "vertex-shift",
        badge: "Korak 2 · Temenska oblika",
        title: "Premakni teme parabole v ciljno točko T(2, −3)",
        prompt:
          "Uporabi drsnika za p in q v temenski obliki f(x) = (x − p)² + q, da bo teme tvoje parabole natanko v ciljni točki T(2, −3). Pozorno spremljaj predznak v oklepaju!",
        hint: "V zapisu (x − p)² + q je p vodoravni premik (pozitiven p premakne v DESNO), q pa navpični premik (negativen q premakne NAVZDOL).",
        checkLabel: "Preveri položaj temena",
        render: ({ solved }) => {
          const pExpr =
            vertexP === 0
              ? "x²"
              : vertexP > 0
                ? `(x − ${vertexP})²`
                : `(x + ${Math.abs(vertexP)})²`;
          const qExpr =
            vertexQ === 0
              ? ""
              : vertexQ > 0
                ? ` + ${vertexQ}`
                : ` − ${Math.abs(vertexQ)}`;

          return (
            <div className="space-y-4">
              <ParabolaCanvas
                fn={(x) => (x - vertexP) * (x - vertexP) + vertexQ}
                vertex={{ x: vertexP, y: vertexQ }}
                targetVertex={{ x: 2, y: -3 }}
                caption={`f(x) = ${pExpr}${qExpr}   →   T(${vertexP}, ${vertexQ})`}
              />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="rounded-2xl border border-stone-200/80 bg-stone-50/70 p-3.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-blue-800">Vodoravni premik p</span>
                    <span className="font-mono text-sm text-slate-900">
                      p = {vertexP}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-4}
                    max={4}
                    step={1}
                    disabled={solved}
                    value={vertexP}
                    onChange={(e) => setVertexP(Number(e.target.value))}
                    className="mt-2 h-2 w-full cursor-pointer accent-blue-700"
                  />
                </label>

                <label className="rounded-2xl border border-stone-200/80 bg-stone-50/70 p-3.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-emerald-800">Navpični premik q</span>
                    <span className="font-mono text-sm text-slate-900">
                      q = {vertexQ}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-4}
                    max={4}
                    step={1}
                    disabled={solved}
                    value={vertexQ}
                    onChange={(e) => setVertexQ(Number(e.target.value))}
                    className="mt-2 h-2 w-full cursor-pointer accent-emerald-600"
                  />
                </label>
              </div>
            </div>
          );
        },
        canCheck: () => true,
        check: () => {
          if (vertexP === 2 && vertexQ === -3) {
            return {
              correct: true,
              feedbackTitle: "Zadetek! f(x) = (x − 2)² − 3.",
              feedbackBody:
                "Ko je x = 2, je oklepaj (2 − 2)² = 0 (najmanjša možna vrednost kvadrata!), zato funkcija ravno tam doseže minimum y = −3. Zato minus v (x − 2)² premakne graf v DESNO.",
            };
          }
          return {
            correct: false,
            feedbackBody: `Tvoje teme je trenutno v T(${vertexP}, ${vertexQ}), cilj pa je T(2, −3). Nastavi p = 2 in q = −3!`,
          };
        },
      },
      {
        id: "discriminant-roots",
        badge: "Korak 3 · Diskriminanta",
        title: "Ujemi natanko eno dvojno ničlo (D = 0)",
        prompt:
          "Opazuj parabolo f(x) = x² − 4x + c in njene preseke z x-osjo. Premakni drsnik za c tako, da se parabola NATANKO dotika x-osi v eni sami točki!",
        hint: "Diskriminanta je D = b² − 4ac = (−4)² − 4·1·c = 16 − 4c. Ena sama ničla nastopi natanko takrat, ko je D = 0.",
        checkLabel: "Preveri c",
        render: ({ solved }) => {
          const disc = 16 - 4 * paramC;
          const roots =
            disc > 0
              ? [(4 - Math.sqrt(disc)) / 2, (4 + Math.sqrt(disc)) / 2]
              : disc === 0
                ? [2]
                : [];

          return (
            <div className="space-y-4">
              <ParabolaCanvas
                xMin={-2}
                xMax={6}
                yMin={-4}
                yMax={6}
                fn={(x) => x * x - 4 * x + paramC}
                vertex={{ x: 2, y: paramC - 4 }}
                roots={roots}
                caption={`f(x) = x² − 4x + ${paramC}`}
              />

              <div
                className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-xs sm:text-sm ${
                  disc === 0
                    ? "border-emerald-300 bg-emerald-50 text-emerald-950"
                    : "border-stone-200 bg-white text-slate-800"
                }`}
              >
                <span className="font-mono font-bold">
                  D = (−4)² − 4·1·{paramC} = {disc}
                </span>
                <span className="rounded-full bg-stone-100 px-2.5 py-0.5 font-semibold text-slate-700">
                  {disc > 0
                    ? "2 realni ničli (D > 0)"
                    : disc === 0
                      ? "1 dvojna ničla (D = 0)!"
                      : "Brez realnih ničel (D < 0)"}
                </span>
              </div>

              <label className="block rounded-2xl border border-stone-200/80 bg-stone-50/70 p-4">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-700">Prosti člen c:</span>
                  <span className="font-mono text-sm text-emerald-700">
                    c = {paramC}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={7}
                  step={1}
                  disabled={solved}
                  value={paramC}
                  onChange={(e) => setParamC(Number(e.target.value))}
                  className="mt-2.5 h-2 w-full cursor-pointer accent-emerald-600"
                />
              </label>
            </div>
          );
        },
        canCheck: () => true,
        check: () => {
          if (paramC === 4) {
            return {
              correct: true,
              feedbackTitle: "Natančno! Pri c = 4 je D = 0.",
              feedbackBody:
                "Funkcija f(x) = x² − 4x + 4 je popoln kvadrat (x − 2)². Teme leži točno na x-osi v (2, 0), zato ima eno dvojno ničlo!",
            };
          }
          return {
            correct: false,
            feedbackBody:
              paramC < 4
                ? `Pri c = ${paramC} je D = ${16 - 4 * paramC} > 0, zato parabola seka x-os v dveh točkah. Dvigni jo višje (povečaj c)!`
                : `Pri c = ${paramC} je D = ${16 - 4 * paramC} < 0, zato lebdi nad x-osjo brez ničel. Spusti jo nižje (zmanjšaj c)!`,
          };
        },
      },
      {
        id: "factored-form",
        badge: "Korak 4 · Ničelna oblika",
        title: "Preberi ničle in zapiši produkt",
        prompt:
          "Premakni modro točko vzdolž parabole f(x) = x² − 5x + 6 in poglej, kje je f(x) = 0. Katera razcepljena (ničelna) oblika pripada tej paraboli?",
        hint: "Produkt (x − x₁)(x − x₂) je enak 0 natanko takrat, ko je x = x₁ ali x = x₂. Kje na grafu parabola seka x-os?",
        render: ({ solved }) => {
          const val = probeX * probeX - 5 * probeX + 6;
          return (
            <div className="space-y-4">
              <ParabolaCanvas
                xMin={-1}
                xMax={6}
                yMin={-2}
                yMax={7}
                fn={(x) => x * x - 5 * x + 6}
                roots={[2, 3]}
                probeX={probeX}
                caption={`f(${fmt(probeX)}) = ${fmt(val)}`}
              />

              <label className="block rounded-2xl border border-stone-200/80 bg-stone-50/70 p-3.5">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-blue-800">Preizkusi vrednost x:</span>
                  <span className="font-mono text-sm text-slate-900">
                    x = {fmt(probeX)} → f(x) = {fmt(val)}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={5}
                  step={0.5}
                  value={probeX}
                  onChange={(e) => setProbeX(Number(e.target.value))}
                  className="mt-2 h-2 w-full cursor-pointer accent-blue-700"
                />
              </label>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {[
                  { id: "m2m3", label: "f(x) = (x − 2)(x − 3)" },
                  { id: "p2p3", label: "f(x) = (x + 2)(x + 3)" },
                  { id: "m1m6", label: "f(x) = (x − 1)(x − 6)" },
                  { id: "m2p3", label: "f(x) = (x − 2)(x + 3)" },
                ].map((opt) => {
                  const selected = step4Choice === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={solved}
                      onClick={() => setStep4Choice(opt.id)}
                      className={`cursor-pointer rounded-2xl border px-4 py-3 text-left font-mono text-sm font-bold transition-all disabled:cursor-default ${
                        selected
                          ? solved
                            ? "border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20"
                            : "border-emerald-600 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-600/20"
                          : "border-stone-200 bg-white text-slate-800 hover:bg-stone-50"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        },
        canCheck: () => step4Choice !== null,
        check: () => {
          if (step4Choice === "m2m3") {
            return {
              correct: true,
              feedbackTitle: "Odlično! f(x) = (x − 2)(x − 3).",
              feedbackBody:
                "Pri x = 2 postane prvi oklepaj 0, pri x = 3 pa drugi oklepaj 0. Če razmnožimo (x − 2)(x − 3), res dobimo x² − 5x + 6!",
            };
          }
          return {
            correct: false,
            feedbackBody:
              "Vstavi x = 2 v svoj izbrani izraz: ali dobiš 0? Pri (x + 2) bi dobil 4 namesto 0!",
          };
        },
      },
      {
        id: "symmetry-axis",
        badge: "Korak 5 · Simetrija",
        title: "Poišči x-koordinato temena brez formule",
        prompt:
          "Parabola seka x-os v točkah x₁ = −1 in x₂ = 5. Ker je vsaka parabola popolnoma simetrična, kje leži x-koordinata njenega temena p?",
        hint: "Teme leži natanko na polovici poti med −1 in 5. Izračunaj povprečje: (−1 + 5) / 2.",
        render: ({ solved }) => (
          <div className="space-y-4">
            <ParabolaCanvas
              xMin={-3}
              xMax={7}
              yMin={-5}
              yMax={5}
              fn={(x) => 0.45 * (x + 1) * (x - 5)}
              roots={[-1, 5]}
              symmetryX={showSymmetry || solved ? 2 : undefined}
              vertex={showSymmetry || solved ? { x: 2, y: -4.05 } : undefined}
              caption="Ničli: x₁ = −1 in x₂ = 5"
            />

            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setShowSymmetry((v) => !v)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 shadow-2xs transition-colors hover:border-violet-300 hover:text-violet-700"
              >
                {showSymmetry ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" />
                    Skrij os simetrije
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" />
                    Prikaži os simetrije
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {["1", "2", "3", "4"].map((val) => {
                const selected = step5Choice === val;
                return (
                  <button
                    key={val}
                    type="button"
                    disabled={solved}
                    onClick={() => setStep5Choice(val)}
                    className={`cursor-pointer rounded-2xl border px-4 py-3 text-center font-mono text-base font-extrabold transition-all disabled:cursor-default ${
                      selected
                        ? solved
                          ? "border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20"
                          : "border-emerald-600 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-600/20"
                        : "border-stone-200 bg-white text-slate-800 hover:bg-stone-50"
                    }`}
                  >
                    p = {val}
                  </button>
                );
              })}
            </div>
          </div>
        ),
        canCheck: () => step5Choice !== null,
        check: () => {
          if (step5Choice === "2") {
            return {
              correct: true,
              feedbackTitle: "Brezhibno! Os simetrije je x = 2.",
              feedbackBody:
                "Razdalja od −1 do 2 je 3 enote, ravno toliko kot od 2 do 5. Zato je p = (−1 + 5) / 2 = 2 — najhitrejša pot do temena!",
            };
          }
          return {
            correct: false,
            feedbackBody:
              "Prikaži os simetrije ali izračunaj sredino med −1 in 5: (−1 + 5) / 2.",
          };
        },
      },
      {
        id: "basketball-peak",
        badge: "Korak 6 · Uporaba v fiziki",
        title: "Najvišja točka leta košarkarske žoge",
        prompt:
          "Višino žoge po metu opisuje kvadratna funkcija h(t) = −5t² + 10t + 2 (v metrih). Premakni drsnik za čas t in ugotovi: ob katerem času in na kakšni višini je žoga NAJVIŠJE?",
        hint: "Premakni drsnik do vrha oranžnega loka — ali uporabi formulo za teme p = −b / (2a) = −10 / (2·(−5)) = 1 s, nato izračunaj h(1).",
        render: ({ solved }) => (
          <div className="space-y-4">
            <BasketballArcVisual
              timeT={ballTime}
              onChangeTime={setBallTime}
            />

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {[
                { id: "t1_h7", label: "t = 1 s, največja višina h = 7 m" },
                { id: "t1_h5", label: "t = 1 s, največja višina h = 5 m" },
                { id: "t2_h2", label: "t = 2 s, največja višina h = 2 m" },
                { id: "t05_h6", label: "t = 0,5 s, največja višina h = 5,8 m" },
              ].map((opt) => {
                const selected = step6Choice === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={solved}
                    onClick={() => setStep6Choice(opt.id)}
                    className={`cursor-pointer rounded-2xl border px-4 py-3 text-left font-mono text-xs font-bold transition-all disabled:cursor-default sm:text-sm ${
                      selected
                        ? solved
                          ? "border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20"
                          : "border-emerald-600 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-600/20"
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
          if (step6Choice === "t1_h7") {
            return {
              correct: true,
              feedbackTitle: "Zadetek! Vrh loka je pri t = 1 s in h = 7 m.",
              feedbackBody:
                "Če funkcijo zapišemo v temenski obliki h(t) = −5(t − 1)² + 7, takoj vidimo, da žoga po 1 sekundi doseže najvišjo točko 7 metrov!",
            };
          }
          return {
            correct: false,
            feedbackBody:
              "Povleci drsnik t do samega vrha krivulje (t = 1,0 s) in preberi vrednost h(1) = −5(1)² + 10(1) + 2.",
          };
        },
      },
    ],
    [
      paramA,
      step1Choice,
      vertexP,
      vertexQ,
      paramC,
      probeX,
      step4Choice,
      showSymmetry,
      step5Choice,
      ballTime,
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
