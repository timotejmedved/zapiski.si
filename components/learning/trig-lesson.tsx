"use client";

import { useMemo, useState } from "react";
import { getLessonBySlug } from "@/lib/learning";
import {
  LessonPlayer,
  type InteractiveLessonStep,
} from "@/components/learning/lesson-player";

function fmtDec(n: number): string {
  const clean = Math.abs(n) < 0.0005 ? 0 : n;
  return clean.toFixed(2).replace(".", ",");
}

function degToRadLabel(deg: number): string {
  const map: Record<number, string> = {
    0: "0",
    30: "π/6",
    45: "π/4",
    60: "π/3",
    90: "π/2",
    120: "2π/3",
    135: "3π/4",
    150: "5π/6",
    180: "π",
    210: "7π/6",
    225: "5π/4",
    240: "4π/3",
    270: "3π/2",
    300: "5π/3",
    315: "7π/4",
    330: "11π/6",
    360: "2π",
  };
  if (map[deg]) return map[deg];
  return `${((deg * Math.PI) / 180).toFixed(2).replace(".", ",")} rad`;
}

/** Interactive Unit Circle SVG */
function UnitCircleVisual({
  angleDeg,
  highlightArc = false,
  showSquaresBar = false,
}: {
  angleDeg: number;
  highlightArc?: boolean;
  showSquaresBar?: boolean;
}) {
  const rad = (angleDeg * Math.PI) / 180;
  const cosVal = Math.cos(rad);
  const sinVal = Math.sin(rad);

  const cx = 140;
  const cy = 135;
  const r = 92;

  const px = cx + cosVal * r;
  const py = cy - sinVal * r;

  // Arc path for angle / radian visualization
  const arcR = highlightArc ? r : 24;
  const arcEndX = cx + Math.cos(rad) * arcR;
  const arcEndY = cy - Math.sin(rad) * arcR;
  const largeArc = angleDeg > 180 ? 1 : 0;
  const arcPath =
    angleDeg >= 360
      ? `M ${cx + arcR} ${cy} A ${arcR} ${arcR} 0 1 0 ${cx + arcR - 0.01} ${cy + 0.01}`
      : angleDeg > 0
        ? `M ${cx + arcR} ${cy} A ${arcR} ${arcR} 0 ${largeArc} 0 ${arcEndX} ${arcEndY}`
        : "";

  const cosSq = cosVal * cosVal;
  const sinSq = sinVal * sinVal;

  return (
    <div className="rounded-2xl border border-stone-200/80 bg-[#FAF9F6] p-4">
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-around">
        <svg
          viewBox="0 0 280 270"
          className="h-auto w-full max-w-[265px] select-none"
          role="img"
          aria-label={`Enotska krožnica pri kotu ${angleDeg}°`}
        >
          {/* Axes */}
          <line x1={22} y1={cy} x2={258} y2={cy} stroke="#CBD5E1" strokeWidth={1.6} />
          <line x1={cx} y1={18} x2={cx} y2={252} stroke="#CBD5E1" strokeWidth={1.6} />

          {/* Unit Circle */}
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="#FFFFFF"
            stroke="#94A3B8"
            strokeWidth={2}
          />

          {/* Angle / Radian Arc */}
          {arcPath && (
            <path
              d={arcPath}
              fill="none"
              stroke={highlightArc ? "#059669" : "#7C3AED"}
              strokeWidth={highlightArc ? 4.5 : 2.2}
              strokeLinecap="round"
            />
          )}

          {/* Shaded right triangle */}
          <polygon
            points={`${cx},${cy} ${px},${cy} ${px},${py}`}
            fill="#DBEAFE"
            fillOpacity={0.35}
          />

          {/* cos segment (horizontal, blue) */}
          <line
            x1={cx}
            y1={cy}
            x2={px}
            y2={cy}
            stroke="#1D4ED8"
            strokeWidth={3.5}
            strokeLinecap="round"
          />

          {/* sin segment (vertical, amber) */}
          <line
            x1={px}
            y1={cy}
            x2={px}
            y2={py}
            stroke="#D97706"
            strokeWidth={3.5}
            strokeLinecap="round"
          />

          {/* Radius r = 1 */}
          <line
            x1={cx}
            y1={cy}
            x2={px}
            y2={py}
            stroke="#0F172A"
            strokeWidth={2.2}
            strokeLinecap="round"
          />

          {/* Origin and Point P */}
          <circle cx={cx} cy={cy} r={3.5} fill="#0F172A" />
          <circle cx={px} cy={py} r={6} fill="#0F172A" stroke="#FFFFFF" strokeWidth={2} />

          {/* Axis markers */}
          <text x={cx + r + 8} y={cy + 4} className="fill-stone-400 font-mono text-[10px]">
            1
          </text>
          <text x={cx - r - 15} y={cy + 4} className="fill-stone-400 font-mono text-[10px]">
            −1
          </text>
          <text x={cx + 5} y={cy - r - 6} className="fill-stone-400 font-mono text-[10px]">
            1
          </text>
          <text x={cx + 5} y={cy + r + 13} className="fill-stone-400 font-mono text-[10px]">
            −1
          </text>
        </svg>

        {/* Live Coordinate Telemetry */}
        <div className="w-full max-w-[230px] space-y-2.5">
          <div className="rounded-xl border border-stone-200 bg-white p-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
              Kot α
            </div>
            <div className="mt-0.5 flex items-baseline justify-between font-mono">
              <span className="text-xl font-extrabold text-slate-900">
                {angleDeg}°
              </span>
              <span className="text-sm font-bold text-emerald-700">
                {degToRadLabel(angleDeg)}
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-blue-200/80 bg-blue-50/70 p-3">
            <div className="text-[11px] font-bold text-blue-800">
              Vodoravna koordinata (x)
            </div>
            <div className="mt-0.5 font-mono text-lg font-extrabold text-blue-900">
              cos({angleDeg}°) = {fmtDec(cosVal)}
            </div>
          </div>

          <div className="rounded-xl border border-amber-200/80 bg-amber-50/70 p-3">
            <div className="text-[11px] font-bold text-amber-800">
              Navpična koordinata (y)
            </div>
            <div className="mt-0.5 font-mono text-lg font-extrabold text-amber-900">
              sin({angleDeg}°) = {fmtDec(sinVal)}
            </div>
          </div>
        </div>
      </div>

      {showSquaresBar && (
        <div className="mt-4 rounded-xl border border-stone-200 bg-white p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs font-bold">
            <span className="text-blue-800">cos²α = {fmtDec(cosSq)}</span>
            <span className="text-stone-400">+</span>
            <span className="text-amber-800">sin²α = {fmtDec(sinSq)}</span>
            <span className="text-stone-400">=</span>
            <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-emerald-800">
              1,00 (vedno!)
            </span>
          </div>
          <div className="mt-2 flex h-3.5 overflow-hidden rounded-full bg-stone-100">
            <div
              className="bg-blue-600 transition-all"
              style={{ width: `${cosSq * 100}%` }}
            />
            <div
              className="bg-amber-500 transition-all"
              style={{ width: `${sinSq * 100}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

/** Step 6 Visual: Linked Unit Circle -> Live Sine Wave SVG */
function CircleToSineWaveVisual({
  angleDeg,
  onChangeAngle,
}: {
  angleDeg: number;
  onChangeAngle: (v: number) => void;
}) {
  const rad = (angleDeg * Math.PI) / 180;
  const cx = 84;
  const cy = 115;
  const r = 64;

  const px = cx + Math.cos(rad) * r;
  const py = cy - Math.sin(rad) * r;

  const waveX0 = 186;
  const waveW = 240;
  const waveXAtDeg = (d: number) => waveX0 + (d / 360) * waveW;
  const waveYAtDeg = (d: number) => cy - Math.sin((d * Math.PI) / 180) * r;

  // Full faint wave + active traced wave
  const fullWavePts: string[] = [];
  const tracedWavePts: string[] = [];
  for (let d = 0; d <= 360; d += 4) {
    const pt = `${d === 0 ? "M" : "L"} ${waveXAtDeg(d).toFixed(1)} ${waveYAtDeg(d).toFixed(1)}`;
    fullWavePts.push(pt);
    if (d <= angleDeg) {
      tracedWavePts.push(pt);
    }
  }

  const curWaveX = waveXAtDeg(angleDeg);
  const curWaveY = waveYAtDeg(angleDeg);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-stone-200/80 bg-[#FAF9F6] p-3 sm:p-4">
        <svg
          viewBox="0 0 450 225"
          className="mx-auto h-auto w-full max-w-[450px] select-none"
          role="img"
          aria-label="Povezava med enotsko krožnico in sinusnim valom"
        >
          {/* Circle axes */}
          <line x1={14} y1={cy} x2={154} y2={cy} stroke="#CBD5E1" strokeWidth={1.4} />
          <line x1={cx} y1={35} x2={cx} y2={195} stroke="#CBD5E1" strokeWidth={1.4} />
          <circle cx={cx} cy={cy} r={r} fill="#FFFFFF" stroke="#94A3B8" strokeWidth={1.8} />

          {/* Wave axes */}
          <line x1={waveX0} y1={cy} x2={waveX0 + waveW + 10} y2={cy} stroke="#94A3B8" strokeWidth={1.5} />
          <line x1={waveX0} y1={35} x2={waveX0} y2={195} stroke="#94A3B8" strokeWidth={1.5} />

          {/* Degree tick marks on wave */}
          {[90, 180, 270, 360].map((d) => (
            <g key={`tick-${d}`}>
              <line
                x1={waveXAtDeg(d)}
                y1={cy - 4}
                x2={waveXAtDeg(d)}
                y2={cy + 4}
                stroke="#64748B"
                strokeWidth={1.4}
              />
              <text
                x={waveXAtDeg(d)}
                y={cy + 18}
                textAnchor="middle"
                className="fill-stone-500 font-mono text-[10px]"
              >
                {d}°
              </text>
            </g>
          ))}

          {/* +1 and -1 guides */}
          <line x1={waveX0} y1={cy - r} x2={waveX0 + waveW} y2={cy - r} stroke="#E7E5E4" strokeDasharray="3 3" />
          <line x1={waveX0} y1={cy + r} x2={waveX0 + waveW} y2={cy + r} stroke="#E7E5E4" strokeDasharray="3 3" />
          <text x={waveX0 - 7} y={cy - r + 4} textAnchor="end" className="fill-stone-400 font-mono text-[10px]">
            +1
          </text>
          <text x={waveX0 - 7} y={cy + r + 4} textAnchor="end" className="fill-stone-400 font-mono text-[10px]">
            −1
          </text>

          {/* Full faint sine wave */}
          <path
            d={fullWavePts.join(" ")}
            fill="none"
            stroke="#E2E8F0"
            strokeWidth={2.5}
          />

          {/* Traced sine wave */}
          {tracedWavePts.length > 1 && (
            <path
              d={tracedWavePts.join(" ")}
              fill="none"
              stroke="#D97706"
              strokeWidth={3}
              strokeLinecap="round"
            />
          )}

          {/* Horizontal projection line connecting circle point to wave */}
          <line
            x1={px}
            y1={py}
            x2={curWaveX}
            y2={curWaveY}
            stroke="#D97706"
            strokeWidth={1.6}
            strokeDasharray="4 4"
          />

          {/* Radius & sin bar on circle */}
          <line x1={cx} y1={cy} x2={px} y2={py} stroke="#0F172A" strokeWidth={2} />
          <line x1={px} y1={cy} x2={px} y2={py} stroke="#D97706" strokeWidth={3} />
          <circle cx={px} cy={py} r={5} fill="#0F172A" stroke="#FFFFFF" strokeWidth={1.8} />

          {/* Current point on wave */}
          <circle cx={curWaveX} cy={curWaveY} r={5.5} fill="#D97706" stroke="#FFFFFF" strokeWidth={2} />
        </svg>

        <div className="mt-2 text-center font-mono text-xs font-bold text-slate-800">
          α = {angleDeg}° ({degToRadLabel(angleDeg)}) → sin({angleDeg}°) ={" "}
          <span className="text-amber-700">{fmtDec(Math.sin(rad))}</span>
        </div>
      </div>

      <label className="block rounded-2xl border border-stone-200/90 bg-stone-50/70 p-4">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="text-slate-700">Zavrti točko in izriši val:</span>
          <span className="font-mono text-sm text-amber-800">{angleDeg}°</span>
        </div>
        <input
          type="range"
          min={0}
          max={360}
          step={5}
          value={angleDeg}
          onChange={(e) => onChangeAngle(Number(e.target.value))}
          className="mt-2.5 h-2 w-full cursor-pointer accent-amber-600"
        />
      </label>
    </div>
  );
}

export function TrigLesson() {
  const lesson = getLessonBySlug("trigonometricni-krog")!;

  // Step 1: Explorer
  const [step1Angle, setStep1Angle] = useState(30);
  const [step1Choice, setStep1Choice] = useState<string | null>(null);

  // Step 2: Find angle where sin = cos (45°)
  const [step2Angle, setStep2Angle] = useState(20);

  // Step 3: Quadrants
  const [selectedQuad, setSelectedQuad] = useState<"I" | "II" | "III" | "IV" | null>(null);

  // Step 4: Degrees & Radians
  const [step4Angle, setStep4Angle] = useState(180);
  const [step4Choice, setStep4Choice] = useState<string | null>(null);

  // Step 5: sin^2 + cos^2 = 1
  const [step5Angle, setStep5Angle] = useState(53);
  const [step5Choice, setStep5Choice] = useState<string | null>(null);

  // Step 6: Sine wave minimum
  const [step6Angle, setStep6Angle] = useState(90);
  const [step6Choice, setStep6Choice] = useState<string | null>(null);

  function resetAllState() {
    setStep1Angle(30);
    setStep1Choice(null);
    setStep2Angle(20);
    setSelectedQuad(null);
    setStep4Angle(180);
    setStep4Choice(null);
    setStep5Angle(53);
    setStep5Choice(null);
    setStep6Angle(90);
    setStep6Choice(null);
  }

  const steps: InteractiveLessonStep[] = useMemo(
    () => [
      {
        id: "unit-circle-coords",
        badge: "Korak 1 · Enotska krožnica",
        title: "Kaj zares pomenita sin α in cos α?",
        prompt:
          "Zavrti točko po krožnici s polmerom r = 1 in opazuj modro ter rumeno daljico. Katera koordinata točke na krožnici je cos α in katera je sin α?",
        hint: "Poglej vrednosti pri α = 0° (točka (1, 0)) in pri α = 90° (točka (0, 1)). Katera funkcija je enaka 1 pri 90°?",
        render: ({ solved }) => (
          <div className="space-y-4">
            <UnitCircleVisual angleDeg={step1Angle} />

            <div className="rounded-2xl border border-stone-200/80 bg-stone-50/70 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                <span className="text-slate-700">Kot α = {step1Angle}°</span>
                <div className="flex flex-wrap gap-1.5">
                  {[0, 30, 45, 60, 90, 180, 270].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setStep1Angle(d)}
                      className={`cursor-pointer rounded-lg px-2 py-1 font-mono text-[11px] font-bold ${
                        step1Angle === d
                          ? "bg-blue-700 text-white"
                          : "bg-white text-stone-600 ring-1 ring-stone-200 hover:bg-stone-100"
                      }`}
                    >
                      {d}°
                    </button>
                  ))}
                </div>
              </div>
              <input
                type="range"
                min={0}
                max={360}
                step={5}
                value={step1Angle}
                onChange={(e) => setStep1Angle(Number(e.target.value))}
                className="mt-3 h-2 w-full cursor-pointer accent-blue-700"
              />
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {[
                { id: "cos_x_sin_y", label: "cos α je x-koordinata, sin α je y-koordinata" },
                { id: "sin_x_cos_y", label: "sin α je x-koordinata, cos α je y-koordinata" },
              ].map((opt) => {
                const selected = step1Choice === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={solved}
                    onClick={() => setStep1Choice(opt.id)}
                    className={`cursor-pointer rounded-2xl border px-4 py-3.5 text-left text-sm font-bold transition-all disabled:cursor-default ${
                      selected
                        ? solved
                          ? "border-emerald-500 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-500/20"
                          : "border-blue-600 bg-blue-50 text-blue-950 ring-2 ring-blue-600/20"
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
          if (step1Choice === "cos_x_sin_y") {
            return {
              correct: true,
              feedbackTitle: "Točno! Točka na enotski krožnici je (cos α, sin α).",
              feedbackBody:
                "Ko si zapomniš le abecedni vrstni red (c pred s → x pred y), nikoli več ne pomešaš: cos α meri vodoravni odmik (x), sin α pa višino (y)!",
            };
          }
          return {
            correct: false,
            feedbackBody:
              "Klikni 90°: točka je na vrhu kroga pri (0, 1). Tam je cos(90°) = 0 (x) in sin(90°) = 1 (y)!",
          };
        },
      },
      {
        id: "equal-sin-cos",
        badge: "Korak 2 · Posebni koti",
        title: "Nastavi kot, pri katerem sta sin α in cos α enaka",
        prompt:
          "V prvem kvadrantu (med 0° in 90°) povleci drsnik tako, da bosta modra (cos α) in rumena (sin α) kateta popolnoma enako dolgi!",
        hint: "Kdaj ima pravokotni trikotnik obe kateti enaki? Ko razpoloviš pravi kot 90°!",
        checkLabel: "Preveri kot",
        render: ({ solved }) => (
          <div className="space-y-4">
            <UnitCircleVisual angleDeg={step2Angle} />

            <label className="block rounded-2xl border border-stone-200/80 bg-stone-50/70 p-4">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-700">Nastavi kot α v I. kvadrantu:</span>
                <span className="rounded-lg bg-white px-2.5 py-1 font-mono text-sm text-blue-700 shadow-2xs">
                  α = {step2Angle}°
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={90}
                step={5}
                disabled={solved}
                value={step2Angle}
                onChange={(e) => setStep2Angle(Number(e.target.value))}
                className="mt-3 h-2 w-full cursor-pointer accent-blue-700"
              />
            </label>
          </div>
        ),
        canCheck: () => true,
        check: () => {
          if (step2Angle === 45) {
            return {
              correct: true,
              feedbackTitle: "Natanko pri α = 45° (π/4)!",
              feedbackBody:
                "Pri 45° dobimo enakokraki pravokotni trikotnik, kjer velja sin(45°) = cos(45°) = √2 / 2 ≈ 0,71.",
            };
          }
          return {
            correct: false,
            feedbackBody: `Pri ${step2Angle}° je cos = ${fmtDec(Math.cos((step2Angle * Math.PI) / 180))} in sin = ${fmtDec(Math.sin((step2Angle * Math.PI) / 180))}. Premakni drsnik, dokler vrednosti ne postaneta enaki!`,
          };
        },
      },
      {
        id: "quadrant-signs",
        badge: "Korak 3 · Kvadranti",
        title: "Kje velja sin α > 0 in cos α < 0?",
        prompt:
          "Izberi kvadrant na enotski krožnici, v katerem je točka NAD x-osjo (sin α > 0) in hkrati LEVO od y-osi (cos α < 0).",
        hint: "y-koordinata (sin) je pozitivna zgoraj (I. in II. kvadrant). x-koordinata (cos) pa je negativna na levi strani (II. in III. kvadrant).",
        checkLabel: "Preveri kvadrant",
        render: ({ solved }) => {
          const quadMeta = [
            { id: "II" as const, title: "II. kvadrant", range: "90° – 180°", signs: "cos < 0, sin > 0" },
            { id: "I" as const, title: "I. kvadrant", range: "0° – 90°", signs: "cos > 0, sin > 0" },
            { id: "III" as const, title: "III. kvadrant", range: "180° – 270°", signs: "cos < 0, sin < 0" },
            { id: "IV" as const, title: "IV. kvadrant", range: "270° – 360°", signs: "cos > 0, sin < 0" },
          ];

          return (
            <div className="space-y-4">
              <div className="mx-auto grid max-w-md grid-cols-2 gap-3 rounded-3xl border border-stone-200/80 bg-[#FAF9F6] p-4">
                {quadMeta.map((q) => {
                  const active = selectedQuad === q.id;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      disabled={solved}
                      onClick={() => setSelectedQuad(q.id)}
                      className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 p-5 text-center transition-all disabled:cursor-default ${
                        active
                          ? solved
                            ? "border-emerald-500 bg-emerald-50 text-emerald-950"
                            : "border-blue-600 bg-blue-50 text-blue-950"
                          : "border-stone-200 bg-white text-slate-800 hover:border-blue-300"
                      }`}
                    >
                      <span className="text-base font-extrabold">{q.title}</span>
                      <span className="mt-1 font-mono text-xs text-stone-500">
                        {q.range}
                      </span>
                      {(active || solved) && (
                        <span className="mt-2 rounded-full bg-white/90 px-2.5 py-0.5 font-mono text-[11px] font-bold text-slate-700 ring-1 ring-stone-200">
                          {q.signs}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        },
        canCheck: () => selectedQuad !== null,
        check: () => {
          if (selectedQuad === "II") {
            return {
              correct: true,
              feedbackTitle: "Pravilno! V II. kvadrantu (zgoraj levo).",
              feedbackBody:
                "V II. kvadrantu (med 90° in 180°) leži točka levo od y-osi (cos α < 0) in nad x-osjo (sin α > 0) — npr. pri 120° je cos = −0,50 in sin ≈ +0,87.",
            };
          }
          return {
            correct: false,
            feedbackBody:
              "Iščemo območje, ki je ZGORAJ (y = sin > 0) in hkrati LEVO (x = cos < 0).",
          };
        },
      },
      {
        id: "radians",
        badge: "Korak 4 · Radiani",
        title: "Pretvori 120° v radiane",
        prompt:
          "Radian meri dejansko dolžino zelenega loka na enotski krožnici: pol kroga (180°) ima dolžino π. Raziskuj drsnik in izberi točen zapis za kot 120° v radianih!",
        hint: "120° je dve tretjini od 180° (120 / 180 = 2 / 3). Koliko je torej 2/3 od π?",
        render: ({ solved }) => (
          <div className="space-y-4">
            <UnitCircleVisual angleDeg={step4Angle} highlightArc />

            <div className="flex flex-wrap justify-center gap-1.5">
              {[30, 45, 60, 90, 180, 270, 360].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setStep4Angle(d)}
                  className={`cursor-pointer rounded-xl border px-3 py-1.5 font-mono text-xs font-bold transition-colors ${
                    step4Angle === d
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-stone-200 bg-white text-slate-700 hover:bg-stone-50"
                  }`}
                >
                  {d}° = {degToRadLabel(d)}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {[
                { id: "pi_3", label: "π / 3" },
                { id: "2pi_3", label: "2π / 3" },
                { id: "3pi_4", label: "3π / 4" },
                { id: "5pi_6", label: "5π / 6" },
              ].map((opt) => {
                const selected = step4Choice === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={solved}
                    onClick={() => setStep4Choice(opt.id)}
                    className={`cursor-pointer rounded-2xl border px-4 py-3 text-center font-mono text-base font-extrabold transition-all disabled:cursor-default ${
                      selected
                        ? solved
                          ? "border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20"
                          : "border-blue-600 bg-blue-50 text-blue-900 ring-2 ring-blue-600/20"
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
          if (step4Choice === "2pi_3") {
            return {
              correct: true,
              feedbackTitle: "Odlično! 120° = 2π / 3.",
              feedbackBody:
                "Ker je 60° = π/3, je dvakrat večji kot 120° natanko 2π/3. Splošno pravilo: radiani = stopinje · (π / 180°).",
            };
          }
          return {
            correct: false,
            feedbackBody:
              "Poglej, koliko je 60° (π/3): 120° je natanko dvakrat več kot 60°!",
          };
        },
      },
      {
        id: "pythagorean-identity",
        badge: "Korak 5 · Osnovna identiteta",
        title: "Pitagorov izrek na krožnici: sin²α + cos²α = 1",
        prompt:
          "Vrti kot α in opazuj spodnjo vrstico: modri (cos²α) in rumeni (sin²α) del se VEDNO seštejeta v 1, ker je hipotenuza polmer r = 1! Če je v I. kvadrantu cos α = 0,6, koliko je sin α?",
        hint: "Vstavi cos α = 0,6 v enačbo sin²α + 0,6² = 1 → sin²α = 1 − 0,36 = 0,64. Nato koreni!",
        render: ({ solved }) => (
          <div className="space-y-4">
            <UnitCircleVisual angleDeg={step5Angle} showSquaresBar />

            <input
              type="range"
              min={0}
              max={360}
              step={5}
              value={step5Angle}
              onChange={(e) => setStep5Angle(Number(e.target.value))}
              className="h-2 w-full cursor-pointer accent-blue-700"
              aria-label="Zavrti kot za preverjanje identitete"
            />

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {["0,4", "0,64", "0,8", "1,0"].map((val) => {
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
                          : "border-blue-600 bg-blue-50 text-blue-900 ring-2 ring-blue-600/20"
                        : "border-stone-200 bg-white text-slate-800 hover:bg-stone-50"
                    }`}
                  >
                    sin α = {val}
                  </button>
                );
              })}
            </div>
          </div>
        ),
        canCheck: () => step5Choice !== null,
        check: () => {
          if (step5Choice === "0,8") {
            return {
              correct: true,
              feedbackTitle: "Zadetek! sin α = 0,8.",
              feedbackBody:
                "0,6² + 0,8² = 0,36 + 0,64 = 1! Opazi tudi skrito pitagorejsko trojico (3, 4, 5), pomanjšano za faktor 5 na (0,6; 0,8; 1,0).",
            };
          }
          if (step5Choice === "0,64") {
            return {
              correct: false,
              feedbackBody:
                "0,64 je vrednost sin²α (1 − 0,36). Ne pozabi še koreniti: √0,64 = ?",
            };
          }
          return {
            correct: false,
            feedbackBody:
              "Uporabi sin²α + cos²α = 1: ker je 0,6² = 0,36, je sin²α = 1 − 0,36 = 0,64.",
          };
        },
      },
      {
        id: "sine-wave",
        badge: "Korak 6 · Sinusni val",
        title: "Kako kroženje ustvari sinusni val",
        prompt:
          "Zavrti točko po krogu od 0° do 360° in opazuj, kako njena višina na desni izriše sinusni val! Pri katerem kotu doseže sin α svojo NAJMANJŠO vrednost (−1)?",
        hint: "Kdaj je točka na enotski krožnici na samem DNU kroga? Povleci drsnik in opazuj dolino vala.",
        render: ({ solved }) => (
          <div className="space-y-4">
            <CircleToSineWaveVisual
              angleDeg={step6Angle}
              onChangeAngle={setStep6Angle}
            />

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {[
                { id: "90", label: "90° (π/2)" },
                { id: "180", label: "180° (π)" },
                { id: "270", label: "270° (3π/2)" },
                { id: "360", label: "360° (2π)" },
              ].map((opt) => {
                const selected = step6Choice === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={solved}
                    onClick={() => setStep6Choice(opt.id)}
                    className={`cursor-pointer rounded-2xl border px-3 py-3 text-center font-mono text-xs font-extrabold transition-all disabled:cursor-default sm:text-sm ${
                      selected
                        ? solved
                          ? "border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20"
                          : "border-blue-600 bg-blue-50 text-blue-900 ring-2 ring-blue-600/20"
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
          if (step6Choice === "270") {
            return {
              correct: true,
              feedbackTitle: "Popolno! Minimum sin(270°) = −1.",
              feedbackBody:
                "Pri 90° je točka na vrhu (+1), pri 180° prečka 0, pri 270° (3π/2) pa doseže dno kroga pri y = −1 — natanko tam nastane najnižja dolina sinusnega vala!",
            };
          }
          return {
            correct: false,
            feedbackBody:
              "Povleci drsnik do najnižje točke rumenega vala (kjer je y = −1) in preberi kot α.",
          };
        },
      },
    ],
    [
      step1Angle,
      step1Choice,
      step2Angle,
      selectedQuad,
      step4Angle,
      step4Choice,
      step5Angle,
      step5Choice,
      step6Angle,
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
