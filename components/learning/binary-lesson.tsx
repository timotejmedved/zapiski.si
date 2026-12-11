"use client";

import { useMemo, useState } from "react";
import { Lightbulb } from "lucide-react";
import { getLessonBySlug } from "@/lib/learning";
import {
  LessonPlayer,
  type InteractiveLessonStep,
} from "@/components/learning/lesson-player";

type GateType = "AND" | "OR" | "XOR";

function evalGate(gate: GateType, a: boolean, b: boolean): boolean {
  if (gate === "AND") return a && b;
  if (gate === "OR") return a || b;
  return a !== b;
}

/** Step 4 Visual: Interactive single logic gate circuit with glowing wires */
function SingleGateCircuit({
  gate,
  onSelectGate,
  a,
  b,
  onToggleA,
  onToggleB,
}: {
  gate: GateType;
  onSelectGate: (g: GateType) => void;
  a: boolean;
  b: boolean;
  onToggleA: () => void;
  onToggleB: () => void;
}) {
  const out = evalGate(gate, a, b);
  const onColor = "#E11D48";
  const offColor = "#CBD5E1";

  return (
    <div className="space-y-3 rounded-2xl border border-stone-200/80 bg-[#FAF9F6] p-4">
      {/* Gate selector */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {(["AND", "OR", "XOR"] as GateType[]).map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => onSelectGate(g)}
            className={`cursor-pointer rounded-xl border px-4 py-1.5 font-mono text-xs font-extrabold transition-colors ${
              gate === g
                ? "border-rose-600 bg-rose-600 text-white shadow-2xs"
                : "border-stone-200 bg-white text-slate-700 hover:bg-stone-50"
            }`}
          >
            Vrata {g}
          </button>
        ))}
      </div>

      <svg
        viewBox="0 0 420 175"
        className="mx-auto h-auto w-full max-w-[420px] select-none"
        role="img"
        aria-label={`Logično vezje ${gate} z vhodoma A=${a ? 1 : 0} in B=${b ? 1 : 0}`}
      >
        {/* Wire A */}
        <path
          d="M 88 55 L 175 55"
          stroke={a ? onColor : offColor}
          strokeWidth={a ? 4 : 2.5}
          strokeLinecap="round"
        />
        {/* Wire B */}
        <path
          d="M 88 120 L 175 120"
          stroke={b ? onColor : offColor}
          strokeWidth={b ? 4 : 2.5}
          strokeLinecap="round"
        />
        {/* Output Wire */}
        <path
          d="M 265 88 L 332 88"
          stroke={out ? "#059669" : offColor}
          strokeWidth={out ? 4.5 : 2.5}
          strokeLinecap="round"
        />

        {/* Clickable Switch A */}
        <g onClick={onToggleA} className="cursor-pointer">
          <rect
            x={20}
            y={35}
            width={68}
            height={40}
            rx={12}
            fill={a ? "#FFF1F2" : "#FFFFFF"}
            stroke={a ? onColor : "#94A3B8"}
            strokeWidth={2}
          />
          <text
            x={54}
            y={60}
            textAnchor="middle"
            className={`font-mono text-[14px] font-extrabold ${
              a ? "fill-rose-700" : "fill-slate-700"
            }`}
          >
            A = {a ? 1 : 0}
          </text>
        </g>

        {/* Clickable Switch B */}
        <g onClick={onToggleB} className="cursor-pointer">
          <rect
            x={20}
            y={100}
            width={68}
            height={40}
            rx={12}
            fill={b ? "#FFF1F2" : "#FFFFFF"}
            stroke={b ? onColor : "#94A3B8"}
            strokeWidth={2}
          />
          <text
            x={54}
            y={125}
            textAnchor="middle"
            className={`font-mono text-[14px] font-extrabold ${
              b ? "fill-rose-700" : "fill-slate-700"
            }`}
          >
            B = {b ? 1 : 0}
          </text>
        </g>

        {/* Logic Gate Box */}
        <rect
          x={175}
          y={40}
          width={90}
          height={96}
          rx={18}
          fill="#0F172A"
        />
        <text
          x={220}
          y={94}
          textAnchor="middle"
          className="fill-white font-mono text-[18px] font-extrabold"
        >
          {gate}
        </text>

        {/* Output Bulb */}
        <circle
          cx={364}
          cy={88}
          r={28}
          fill={out ? "#D1FAE5" : "#F5F5F4"}
          stroke={out ? "#059669" : "#CBD5E1"}
          strokeWidth={2.5}
        />
        <text
          x={364}
          y={95}
          textAnchor="middle"
          className={`font-mono text-[20px] font-extrabold ${
            out ? "fill-emerald-800" : "fill-stone-400"
          }`}
        >
          {out ? "1" : "0"}
        </text>
      </svg>

      <div className="text-center text-xs text-stone-500">
        Klikni stikali <strong>A</strong> in <strong>B</strong> ter preklapljaj med vrati AND, OR in XOR!
      </div>
    </div>
  );
}

/** Step 5 Visual: Two-stage circuit (A AND B) OR C */
function TwoStageCircuit({
  a,
  b,
  c,
  onToggleA,
  onToggleB,
  onToggleC,
  disabled,
}: {
  a: boolean;
  b: boolean;
  c: boolean;
  onToggleA: () => void;
  onToggleB: () => void;
  onToggleC: () => void;
  disabled: boolean;
}) {
  const andOut = a && b;
  const finalOut = andOut || c;
  const onWire = "#E11D48";
  const offWire = "#CBD5E1";

  return (
    <div className="rounded-2xl border border-stone-200/80 bg-[#FAF9F6] p-4">
      <svg
        viewBox="0 0 440 200"
        className="mx-auto h-auto w-full max-w-[440px] select-none"
        role="img"
        aria-label="Dvostopenjsko logično vezje (A AND B) OR C"
      >
        {/* Wires to AND */}
        <path d="M 80 42 L 145 42" stroke={a ? onWire : offWire} strokeWidth={a ? 3.5 : 2.2} />
        <path d="M 80 96 L 145 96" stroke={b ? onWire : offWire} strokeWidth={b ? 3.5 : 2.2} />

        {/* Wire from AND to OR */}
        <path
          d="M 215 69 L 245 69 L 245 96 L 270 96"
          fill="none"
          stroke={andOut ? onWire : offWire}
          strokeWidth={andOut ? 3.5 : 2.2}
        />

        {/* Wire C to OR */}
        <path
          d="M 80 156 L 270 156"
          stroke={c ? onWire : offWire}
          strokeWidth={c ? 3.5 : 2.2}
        />

        {/* Output wire */}
        <path
          d="M 340 126 L 378 126"
          stroke={finalOut ? "#059669" : offWire}
          strokeWidth={finalOut ? 4 : 2.5}
        />

        {/* Switches A, B, C */}
        {[
          { label: "A", y: 24, val: a, onClick: onToggleA },
          { label: "B", y: 78, val: b, onClick: onToggleB },
          { label: "C", y: 138, val: c, onClick: onToggleC },
        ].map((sw) => (
          <g
            key={sw.label}
            onClick={() => !disabled && sw.onClick()}
            className={disabled ? "" : "cursor-pointer"}
          >
            <rect
              x={14}
              y={sw.y}
              width={66}
              height={36}
              rx={10}
              fill={sw.val ? "#FFF1F2" : "#FFFFFF"}
              stroke={sw.val ? onWire : "#94A3B8"}
              strokeWidth={2}
            />
            <text
              x={47}
              y={sw.y + 23}
              textAnchor="middle"
              className={`font-mono text-[13px] font-extrabold ${
                sw.val ? "fill-rose-700" : "fill-slate-700"
              }`}
            >
              {sw.label} = {sw.val ? 1 : 0}
            </text>
          </g>
        ))}

        {/* AND gate */}
        <rect x={145} y={32} width={70} height={74} rx={14} fill="#0F172A" />
        <text x={180} y={74} textAnchor="middle" className="fill-white font-mono text-[14px] font-extrabold">
          AND
        </text>

        {/* OR gate */}
        <rect x={270} y={84} width={70} height={82} rx={14} fill="#0F172A" />
        <text x={305} y={130} textAnchor="middle" className="fill-white font-mono text-[14px] font-extrabold">
          OR
        </text>

        {/* Output Bulb */}
        <circle
          cx={404}
          cy={126}
          r={24}
          fill={finalOut ? "#D1FAE5" : "#F5F5F4"}
          stroke={finalOut ? "#059669" : "#94A3B8"}
          strokeWidth={2.5}
        />
        <text
          x={404}
          y={132}
          textAnchor="middle"
          className={`font-mono text-[18px] font-extrabold ${
            finalOut ? "fill-emerald-800" : "fill-slate-500"
          }`}
        >
          {finalOut ? "1" : "0"}
        </text>
      </svg>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2 font-mono text-xs font-bold">
        <span>
          ({a ? 1 : 0} AND {b ? 1 : 0}) OR {c ? 1 : 0} ={" "}
          <span className={finalOut ? "text-emerald-700" : "text-slate-700"}>
            {finalOut ? 1 : 0}
          </span>
        </span>
        <span className="text-stone-500">Cilj: A = 1 in izhod = 0</span>
      </div>
    </div>
  );
}

/** Step 6 Visual: Interactive Half-Adder (XOR -> Sum, AND -> Carry) */
function HalfAdderVisual({
  a,
  b,
  onToggleA,
  onToggleB,
}: {
  a: boolean;
  b: boolean;
  onToggleA: () => void;
  onToggleB: () => void;
}) {
  const sum = a !== b;
  const carry = a && b;
  const decSum = (a ? 1 : 0) + (b ? 1 : 0);
  const onWire = "#E11D48";
  const offWire = "#CBD5E1";

  return (
    <div className="rounded-2xl border border-stone-200/80 bg-[#FAF9F6] p-4">
      <svg
        viewBox="0 0 430 190"
        className="mx-auto h-auto w-full max-w-[430px] select-none"
        role="img"
        aria-label="Polovični seštevalnik z vrati XOR in AND"
      >
        {/* Split wires from A */}
        <path d="M 80 55 L 185 55" stroke={a ? onWire : offWire} strokeWidth={a ? 3.5 : 2} />
        <path d="M 122 55 L 122 124 L 185 124" fill="none" stroke={a ? onWire : offWire} strokeWidth={a ? 3.5 : 2} />

        {/* Split wires from B */}
        <path d="M 80 145 L 145 145 L 145 81 L 185 81" fill="none" stroke={b ? onWire : offWire} strokeWidth={b ? 3.5 : 2} />
        <path d="M 80 145 L 185 145" stroke={b ? onWire : offWire} strokeWidth={b ? 3.5 : 2} />

        {/* Outputs */}
        <path d="M 265 68 L 325 68" stroke={sum ? "#059669" : offWire} strokeWidth={sum ? 4 : 2.2} />
        <path d="M 265 135 L 325 135" stroke={carry ? "#1D4ED8" : offWire} strokeWidth={carry ? 4 : 2.2} />

        {/* Switches */}
        <g onClick={onToggleA} className="cursor-pointer">
          <rect x={14} y={37} width={66} height={36} rx={10} fill={a ? "#FFF1F2" : "#FFFFFF"} stroke={a ? onWire : "#94A3B8"} strokeWidth={2} />
          <text x={47} y={60} textAnchor="middle" className={`font-mono text-[13px] font-extrabold ${a ? "fill-rose-700" : "fill-slate-700"}`}>
            A = {a ? 1 : 0}
          </text>
        </g>

        <g onClick={onToggleB} className="cursor-pointer">
          <rect x={14} y={127} width={66} height={36} rx={10} fill={b ? "#FFF1F2" : "#FFFFFF"} stroke={b ? onWire : "#94A3B8"} strokeWidth={2} />
          <text x={47} y={150} textAnchor="middle" className={`font-mono text-[13px] font-extrabold ${b ? "fill-rose-700" : "fill-slate-700"}`}>
            B = {b ? 1 : 0}
          </text>
        </g>

        {/* XOR (Sum) */}
        <rect x={185} y={40} width={80} height={56} rx={12} fill="#0F172A" />
        <text x={225} y={73} textAnchor="middle" className="fill-white font-mono text-[14px] font-extrabold">
          XOR
        </text>

        {/* AND (Carry) */}
        <rect x={185} y={108} width={80} height={56} rx={12} fill="#0F172A" />
        <text x={225} y={141} textAnchor="middle" className="fill-white font-mono text-[14px] font-extrabold">
          AND
        </text>

        {/* Output S */}
        <rect x={325} y={48} width={90} height={40} rx={10} fill={sum ? "#D1FAE5" : "#FFFFFF"} stroke={sum ? "#059669" : "#CBD5E1"} strokeWidth={2} />
        <text x={370} y={73} textAnchor="middle" className={`font-mono text-[13px] font-extrabold ${sum ? "fill-emerald-900" : "fill-stone-500"}`}>
          Vsota S = {sum ? 1 : 0}
        </text>

        {/* Output C */}
        <rect x={325} y={115} width={90} height={40} rx={10} fill={carry ? "#DBEAFE" : "#FFFFFF"} stroke={carry ? "#1D4ED8" : "#CBD5E1"} strokeWidth={2} />
        <text x={370} y={140} textAnchor="middle" className={`font-mono text-[13px] font-extrabold ${carry ? "fill-blue-900" : "fill-stone-500"}`}>
          Prenos C = {carry ? 1 : 0}
        </text>
      </svg>

      <div className="mt-2 text-center font-mono text-xs font-bold text-slate-800">
        {a ? 1 : 0} + {b ? 1 : 0} ={" "}
        <span className="text-blue-700">{carry ? 1 : 0}</span>
        <span className="text-emerald-700">{sum ? 1 : 0}</span>₂ (desetiško: {decSum})
      </div>
    </div>
  );
}

const BIT_WEIGHTS = [16, 8, 4, 2, 1];

export function BinaryLesson() {
  const lesson = getLessonBySlug("binarna-stevila")!;

  // Step 1: 5-bit lamp board -> target 21 (10101)
  const [bits, setBits] = useState<boolean[]>([false, false, false, false, false]);

  // Step 2: Bit width capacity explorer
  const [bitWidth, setBitWidth] = useState(3);
  const [step2Choice, setStep2Choice] = useState<string | null>(null);

  // Step 3: Binary to decimal (11010 = 26)
  const [step3Choice, setStep3Choice] = useState<string | null>(null);

  // Step 4: Single logic gate playground
  const [gateType, setGateType] = useState<GateType>("AND");
  const [gateA, setGateA] = useState(true);
  const [gateB, setGateB] = useState(false);
  const [step4Choice, setStep4Choice] = useState<string | null>(null);

  // Step 5: Two-stage circuit (A AND B) OR C -> A=1 and output=0
  const [c5A, setC5A] = useState(true);
  const [c5B, setC5B] = useState(true);
  const [c5C, setC5C] = useState(true);

  // Step 6: Half adder (1 + 1 -> C=1, S=0)
  const [haA, setHaA] = useState(true);
  const [haB, setHaB] = useState(false);
  const [step6Choice, setStep6Choice] = useState<string | null>(null);

  function resetAllState() {
    setBits([false, false, false, false, false]);
    setBitWidth(3);
    setStep2Choice(null);
    setStep3Choice(null);
    setGateType("AND");
    setGateA(true);
    setGateB(false);
    setStep4Choice(null);
    setC5A(true);
    setC5B(true);
    setC5C(true);
    setHaA(true);
    setHaB(false);
    setStep6Choice(null);
  }

  const decimalValue = bits.reduce(
    (sum, on, idx) => sum + (on ? BIT_WEIGHTS[idx] : 0),
    0
  );

  const steps: InteractiveLessonStep[] = useMemo(
    () => [
      {
        id: "binary-lamps",
        badge: "Korak 1 · Potence števila 2",
        title: "Sestavi število 21 z bitnimi stikali",
        prompt:
          "Vsaka žarnica predstavlja potenco števila 2 (16, 8, 4, 2, 1). Klikaj na bitna stikala, da prižgeš natanko tiste žarnice, katerih vsota je 21!",
        hint: "Začni z največjo žarnico, ki je manjša od 21: prižgi 16. Do 21 ti manjka še 5 — kateri dve žarnici skupaj dasta 5?",
        checkLabel: "Preveri binarno število",
        render: ({ solved }) => (
          <div className="space-y-4">
            <div className="rounded-2xl border border-stone-200/80 bg-[#FAF9F6] p-3 sm:p-5">
              <div className="grid grid-cols-5 gap-1.5 sm:gap-3">
                {BIT_WEIGHTS.map((weight, idx) => {
                  const isOn = bits[idx];
                  return (
                    <button
                      key={weight}
                      type="button"
                      disabled={solved}
                      onClick={() =>
                        setBits((prev) =>
                          prev.map((v, i) => (i === idx ? !v : v))
                        )
                      }
                      className={`flex cursor-pointer flex-col items-center rounded-2xl border-2 px-1 py-3 transition-all disabled:cursor-default sm:px-2 sm:py-4 ${
                        isOn
                          ? "border-amber-400 bg-amber-50 shadow-xs"
                          : "border-stone-200 bg-white hover:border-stone-300"
                      }`}
                    >
                      <span className="font-mono text-[10px] font-bold text-stone-400 sm:text-[11px]">
                        2^{4 - idx}
                      </span>
                      <Lightbulb
                        className={`mt-1.5 h-5 w-5 transition-colors sm:h-6 sm:w-6 ${
                          isOn
                            ? "fill-amber-400 text-amber-500"
                            : "text-stone-300"
                        }`}
                      />
                      <span
                        className={`mt-1.5 font-mono text-base font-extrabold sm:mt-2 sm:text-lg ${
                          isOn ? "text-slate-900" : "text-stone-400"
                        }`}
                      >
                        {isOn ? "1" : "0"}
                      </span>
                      <span className="mt-1 rounded-md bg-stone-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-700 sm:px-2 sm:text-[11px]">
                        {weight}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200 bg-white px-4 py-3 font-mono text-sm font-bold">
                <span className="text-slate-600">
                  Dvojiško:{" "}
                  <strong className="text-slate-900">
                    {bits.map((b) => (b ? "1" : "0")).join("")}₂
                  </strong>
                </span>
                <span
                  className={`rounded-lg px-2.5 py-0.5 ${
                    decimalValue === 21
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-stone-100 text-slate-800"
                  }`}
                >
                  Vsota = {decimalValue} (cilj: 21)
                </span>
              </div>
            </div>
          </div>
        ),
        canCheck: () => true,
        check: () => {
          if (decimalValue === 21) {
            return {
              correct: true,
              feedbackTitle: "Odlično! 21₁₀ = 10101₂.",
              feedbackBody:
                "16 + 0 + 4 + 0 + 1 = 21! Vsako naravno število ima natanko en sam unikaten zapis kot vsota različnih potenc števila 2.",
            };
          }
          return {
            correct: false,
            feedbackBody: `Trenutna vsota prižganih žarnic je ${decimalValue}, cilj pa je 21. Poskusi vključiti 16 + 4 + 1!`,
          };
        },
      },
      {
        id: "bit-capacity",
        badge: "Korak 2 · Število kombinacij",
        title: "Koliko različnih vrednosti shranijo 4 biti?",
        prompt:
          "Vsak dodaten bit podvoji število možnih kombinacij (0 ali 1). Raziskuj drsnik za število bitov in odgovori: koliko različnih števil lahko zapišemo s 4 biti?",
        hint: "Pri 1 bitu imamo 2 vrednosti (0, 1). Pri 2 bitih 4 (0–3). Pri 3 bitih 8 (0–7). Vsakič pomnožimo z 2: 2⁴ = ?",
        render: ({ solved }) => {
          const states = 2 ** bitWidth;
          return (
            <div className="space-y-4">
              <div className="rounded-2xl border border-stone-200/80 bg-[#FAF9F6] p-4">
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-xl border border-stone-200 bg-white p-3">
                    <div className="font-mono text-xl font-extrabold text-rose-700">
                      {bitWidth}
                    </div>
                    <div className="text-[11px] font-semibold text-stone-500">
                      Število bitov (n)
                    </div>
                  </div>
                  <div className="rounded-xl border border-stone-200 bg-white p-3">
                    <div className="font-mono text-xl font-extrabold text-slate-900">
                      {states}
                    </div>
                    <div className="text-[11px] font-semibold text-stone-500">
                      Vrednosti (2ⁿ)
                    </div>
                  </div>
                  <div className="rounded-xl border border-stone-200 bg-white p-3">
                    <div className="font-mono text-xl font-extrabold text-blue-700">
                      0 – {states - 1}
                    </div>
                    <div className="text-[11px] font-semibold text-stone-500">
                      Razpon števil
                    </div>
                  </div>
                </div>

                <label className="mt-4 block">
                  <input
                    type="range"
                    min={1}
                    max={8}
                    step={1}
                    value={bitWidth}
                    onChange={(e) => setBitWidth(Number(e.target.value))}
                    className="h-2 w-full cursor-pointer accent-rose-600"
                    aria-label="Število bitov"
                  />
                  <div className="mt-1 flex justify-between font-mono text-[10px] text-stone-400">
                    <span>1 bit</span>
                    <span>4 biti</span>
                    <span>8 bitov (1 bajt = 256)</span>
                  </div>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {["8", "15", "16", "32"].map((val) => {
                  const selected = step2Choice === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      disabled={solved}
                      onClick={() => setStep2Choice(val)}
                      className={`cursor-pointer rounded-2xl border px-4 py-3 text-center font-mono text-base font-extrabold transition-all disabled:cursor-default ${
                        selected
                          ? solved
                            ? "border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20"
                            : "border-rose-600 bg-rose-50 text-rose-900 ring-2 ring-rose-600/20"
                          : "border-stone-200 bg-white text-slate-800 hover:bg-stone-50"
                      }`}
                    >
                      {val} vrednosti
                    </button>
                  );
                })}
              </div>
            </div>
          );
        },
        canCheck: () => step2Choice !== null,
        check: () => {
          if (step2Choice === "16") {
            return {
              correct: true,
              feedbackTitle: "Točno! 2⁴ = 16 različnih vrednosti.",
              feedbackBody:
                "S 4 biti zapišemo števila od 0000 (0) do 1111 (15) — ne pozabi všteti tudi ničle, zato je različnih vrednosti natanko 16!",
            };
          }
          if (step2Choice === "15") {
            return {
              correct: false,
              feedbackBody:
                "15 je NAJVEČJE število (1111), vendar šteje tudi 0 (0000)! Skupaj od 0 do 15 je torej 16 različnih vrednosti.",
            };
          }
          return {
            correct: false,
            feedbackBody:
              "Nastavi drsnik na 4 bite in poglej polje 2ⁿ = 2·2·2·2.",
          };
        },
      },
      {
        id: "decode-binary",
        badge: "Korak 3 · Pretvorba",
        title: "Pretvori 11010₂ v desetiško število",
        prompt:
          "Katero desetiško število predstavlja petbitni binarni zapis 11010₂? Seštej uteži vseh mest, kjer stoji enica.",
        hint: "Uteži od leve proti desni so 16, 8, 4, 2, 1. Pri 11010₂ so prižgane uteži 16, 8 in 2.",
        render: ({ solved }) => (
          <div className="space-y-4">
            <div className="rounded-2xl border border-stone-200/80 bg-[#FAF9F6] p-3 sm:p-4">
              <div className="mx-auto grid max-w-sm grid-cols-5 gap-1.5 text-center font-mono sm:gap-2">
                {[
                  { bit: 1, w: 16 },
                  { bit: 1, w: 8 },
                  { bit: 0, w: 4 },
                  { bit: 1, w: 2 },
                  { bit: 0, w: 1 },
                ].map((col) => (
                  <div
                    key={col.w}
                    className={`rounded-2xl border p-2 sm:p-3 ${
                      col.bit === 1
                        ? "border-rose-300 bg-rose-50"
                        : "border-stone-200 bg-white opacity-60"
                    }`}
                  >
                    <div className="text-[10px] font-bold text-stone-500 sm:text-[11px]">
                      ×{col.w}
                    </div>
                    <div
                      className={`mt-1 text-xl font-extrabold sm:text-2xl ${
                        col.bit === 1 ? "text-rose-700" : "text-stone-400"
                      }`}
                    >
                      {col.bit}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {["22", "24", "26", "28"].map((val) => {
                const selected = step3Choice === val;
                return (
                  <button
                    key={val}
                    type="button"
                    disabled={solved}
                    onClick={() => setStep3Choice(val)}
                    className={`cursor-pointer rounded-2xl border px-4 py-3 text-center font-mono text-base font-extrabold transition-all disabled:cursor-default ${
                      selected
                        ? solved
                          ? "border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20"
                          : "border-rose-600 bg-rose-50 text-rose-900 ring-2 ring-rose-600/20"
                        : "border-stone-200 bg-white text-slate-800 hover:bg-stone-50"
                    }`}
                  >
                    {val}
                  </button>
                );
              })}
            </div>
          </div>
        ),
        canCheck: () => step3Choice !== null,
        check: () => {
          if (step3Choice === "26") {
            return {
              correct: true,
              feedbackTitle: "Zadetek! 11010₂ = 26.",
              feedbackBody:
                "1·16 + 1·8 + 0·4 + 1·2 + 0·1 = 16 + 8 + 2 = 26. Ker je zadnji bit 0, takoj vemo tudi, da je število sodo!",
            };
          }
          return {
            correct: false,
            feedbackBody:
              "Seštej vse obarvane uteži, kjer stoji 1: 16 + 8 + 2 = ?",
          };
        },
      },
      {
        id: "logic-gates",
        badge: "Korak 4 · Logična vrata",
        title: "Preizkusi vrata AND, OR in XOR",
        prompt:
          "Preizkusi vse 4 kombinacije stikal A in B za vsaka logična vrata. Katera vrata prižgejo izhod (1) SAMO takrat, kadar sta vhoda A in B RAZLIČNA?",
        hint: "Nastavi A = 1 in B = 1 ter primerjaj izhod vrat OR (dobiš 1) in XOR (dobiš 0)!",
        render: ({ solved }) => (
          <div className="space-y-4">
            <SingleGateCircuit
              gate={gateType}
              onSelectGate={setGateType}
              a={gateA}
              b={gateB}
              onToggleA={() => setGateA((v) => !v)}
              onToggleB={() => setGateB((v) => !v)}
            />

            <div className="grid grid-cols-3 gap-2.5">
              {(["AND", "OR", "XOR"] as GateType[]).map((g) => {
                const selected = step4Choice === g;
                return (
                  <button
                    key={g}
                    type="button"
                    disabled={solved}
                    onClick={() => setStep4Choice(g)}
                    className={`cursor-pointer rounded-2xl border px-4 py-3.5 text-center font-mono text-base font-extrabold transition-all disabled:cursor-default ${
                      selected
                        ? solved
                          ? "border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20"
                          : "border-rose-600 bg-rose-50 text-rose-900 ring-2 ring-rose-600/20"
                        : "border-stone-200 bg-white text-slate-800 hover:bg-stone-50"
                    }`}
                  >
                    {g}
                  </button>
                );
              })}
            </div>
          </div>
        ),
        canCheck: () => step4Choice !== null,
        check: () => {
          if (step4Choice === "XOR") {
            return {
              correct: true,
              feedbackTitle: "Pravilno! XOR (izključni ALI).",
              feedbackBody:
                "Vrata XOR vrnejo 1 pri (1, 0) in (0, 1), pri enakih vhodih (0, 0) ali (1, 1) pa vrnejo 0. Prav zato so ključna za binarno seštevanje in šifriranje!",
            };
          }
          return {
            correct: false,
            feedbackBody:
              "Preizkusi A = 1 in B = 1 na zgornjem vezju: pri teh vratih se izhod prižge ali ostane ugasnjen? Iščemo vrata, ki vrnejo 1 le pri različnih vhodih!",
          };
        },
      },
      {
        id: "two-stage-circuit",
        badge: "Korak 5 · Sestavljeno vezje",
        title: "Ugasni izhod vezja (A AND B) OR C pri A = 1",
        prompt:
          "Vhod A mora ostati prižgan (A = 1). Klikni stikala na vezju tako, da bo končna izhodna žarnica UGASNJENA (0)!",
        hint: "Da bo končni OR vrnil 0, morata biti OBA njegova vhoda 0: torej C = 0 in hkrati (A AND B) = 0. Ker je A = 1, kakšen mora biti B?",
        checkLabel: "Preveri vezje",
        render: ({ solved }) => (
          <TwoStageCircuit
            a={c5A}
            b={c5B}
            c={c5C}
            onToggleA={() => setC5A((v) => !v)}
            onToggleB={() => setC5B((v) => !v)}
            onToggleC={() => setC5C((v) => !v)}
            disabled={solved}
          />
        ),
        canCheck: () => true,
        check: () => {
          const out = (c5A && c5B) || c5C;
          if (c5A && !out) {
            return {
              correct: true,
              feedbackTitle: "Popolno! A = 1, B = 0, C = 0.",
              feedbackBody:
                "Ker je B = 0, vrata AND ustavijo signal iz A (1 AND 0 = 0). Ker je tudi C = 0, vrata OR dobijo (0, 0) in izhod ostane ugasnjen!",
            };
          }
          if (!c5A) {
            return {
              correct: false,
              feedbackBody:
                "Pogoj naloge zahteva, da je vhod A prižgan (A = 1). Prižgi stikalo A in ugasni druga stikala!",
            };
          }
          return {
            correct: false,
            feedbackBody:
              "Izhod je še vedno 1! Da bo OR vrnil 0, moraš ugasniti C ter tudi preprečiti, da bi vrata AND prepustila 1 (ugasni B).",
          };
        },
      },
      {
        id: "half-adder",
        badge: "Korak 6 · Kako računalnik sešteva",
        title: "Polovični seštevalnik: koliko je 1 + 1?",
        prompt:
          "Računalnik sešteva dva bita z vezjem, ki združi XOR (vsota S) in AND (prenos C). Klikni vhoda A = 1 in B = 1 na zgornjem vezju — kaj vrne polovični seštevalnik?",
        hint: "Vklopi A = 1 in B = 1 ter poglej izhoda S (XOR) in C (AND) na desni strani vezja. V binarnem zapisu je 1 + 1 = 10₂ (= 2).",
        render: ({ solved }) => (
          <div className="space-y-4">
            <HalfAdderVisual
              a={haA}
              b={haB}
              onToggleA={() => setHaA((v) => !v)}
              onToggleB={() => setHaB((v) => !v)}
            />

            <div className="grid grid-cols-2 gap-2.5">
              {[
                { id: "c1_s0", label: "Prenos C = 1, Vsota S = 0 (10₂)" },
                { id: "c0_s1", label: "Prenos C = 0, Vsota S = 1 (01₂)" },
                { id: "c1_s1", label: "Prenos C = 1, Vsota S = 1 (11₂)" },
                { id: "c0_s0", label: "Prenos C = 0, Vsota S = 0 (00₂)" },
              ].map((opt) => {
                const selected = step6Choice === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={solved}
                    onClick={() => setStep6Choice(opt.id)}
                    className={`cursor-pointer rounded-2xl border px-3.5 py-3 text-left font-mono text-xs font-bold transition-all disabled:cursor-default sm:text-sm ${
                      selected
                        ? solved
                          ? "border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20"
                          : "border-rose-600 bg-rose-50 text-rose-900 ring-2 ring-rose-600/20"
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
          if (step6Choice === "c1_s0") {
            return {
              correct: true,
              feedbackTitle: "Bravo! Tako deluje srce vsakega procesorja.",
              feedbackBody:
                "Pri 1 + 1 vrata XOR dajo spodnji bit S = 0, vrata AND pa ustvarijo prenos C = 1 v višji stolpec — skupaj 10₂ = 2. S povezovanjem takih seštevalnikov procesor sešteva milijarde števil na sekundo!",
            };
          }
          return {
            correct: false,
            feedbackBody:
              "Klikni stikali A in B na zgornjem vezju tako, da sta obe enaki 1, in preberi oba izhoda na desni!",
          };
        },
      },
    ],
    [
      bits,
      decimalValue,
      bitWidth,
      step2Choice,
      step3Choice,
      gateType,
      gateA,
      gateB,
      step4Choice,
      c5A,
      c5B,
      c5C,
      haA,
      haB,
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
