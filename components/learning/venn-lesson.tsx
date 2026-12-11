"use client";

import { useId, useMemo, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { getLessonBySlug } from "@/lib/learning";
import {
  LessonPlayer,
  type InteractiveLessonStep,
} from "@/components/learning/lesson-player";

type Region2 = 0 | 1 | 2 | 3; // bit0 = A, bit1 = B
type Region3 = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7; // bit0 = A, bit1 = B, bit2 = C

const VENN2_GEO = {
  w: 420,
  h: 270,
  u: { x: 18, y: 18, w: 384, h: 234 },
  A: { cx: 164, cy: 138, r: 78 },
  B: { cx: 256, cy: 138, r: 78 },
};

const VENN3_GEO = {
  w: 420,
  h: 300,
  u: { x: 18, y: 14, w: 384, h: 272 },
  A: { cx: 170, cy: 122, r: 72 },
  B: { cx: 250, cy: 122, r: 72 },
  C: { cx: 210, cy: 186, r: 72 },
};

const REGION2_LABELS: Record<Region2, string> = {
  0: "Zunaj (niti A niti B)",
  1: "Samo A (A \\ B)",
  2: "Samo B (B \\ A)",
  3: "Presek (A ∩ B)",
};

const REGION3_LABELS: Record<Region3, string> = {
  0: "Zunaj vseh treh",
  1: "Samo A",
  2: "Samo B",
  3: "A in B, brez C: (A ∩ B) \\ C",
  4: "Samo C",
  5: "A in C, brez B: (A ∩ C) \\ B",
  6: "B in C, brez A: (B ∩ C) \\ A",
  7: "Vse tri množice: A ∩ B ∩ C",
};

function hitTestVenn2(
  svg: SVGSVGElement,
  clientX: number,
  clientY: number
): Region2 | null {
  const rect = svg.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return null;
  const x = ((clientX - rect.left) / rect.width) * VENN2_GEO.w;
  const y = ((clientY - rect.top) / rect.height) * VENN2_GEO.h;
  const { u, A, B } = VENN2_GEO;
  if (x < u.x || x > u.x + u.w || y < u.y || y > u.y + u.h) return null;

  const inA = Math.hypot(x - A.cx, y - A.cy) <= A.r;
  const inB = Math.hypot(x - B.cx, y - B.cy) <= B.r;
  return (((inA ? 1 : 0) | (inB ? 2 : 0)) as Region2);
}

function hitTestVenn3(
  svg: SVGSVGElement,
  clientX: number,
  clientY: number
): Region3 | null {
  const rect = svg.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return null;
  const x = ((clientX - rect.left) / rect.width) * VENN3_GEO.w;
  const y = ((clientY - rect.top) / rect.height) * VENN3_GEO.h;
  const { u, A, B, C } = VENN3_GEO;
  if (x < u.x || x > u.x + u.w || y < u.y || y > u.y + u.h) return null;

  const inA = Math.hypot(x - A.cx, y - A.cy) <= A.r;
  const inB = Math.hypot(x - B.cx, y - B.cy) <= B.r;
  const inC = Math.hypot(x - C.cx, y - C.cy) <= C.r;
  return (((inA ? 1 : 0) | (inB ? 2 : 0) | (inC ? 4 : 0)) as Region3);
}

/** Exact pixel-accurate clickable 2-circle Venn SVG using vector masks */
function InteractiveVenn2({
  selectedRegions,
  onToggleRegion,
  disabled = false,
  labelA = "A",
  labelB = "B",
  accent = "violet",
  showRegionBadge = true,
  children,
}: {
  selectedRegions: Set<Region2>;
  onToggleRegion?: (region: Region2) => void;
  disabled?: boolean;
  labelA?: string;
  labelB?: string;
  accent?: "violet" | "blue" | "emerald";
  showRegionBadge?: boolean;
  children?: React.ReactNode;
}) {
  const rawId = useId();
  const uid = rawId.replace(/:/g, "");
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [hovered, setHovered] = useState<Region2 | null>(null);

  const { w, h, u, A, B } = VENN2_GEO;

  const fillColor =
    accent === "emerald"
      ? "#10B981"
      : accent === "blue"
        ? "#2563EB"
        : "#7C3AED";

  function renderRegionFill(region: Region2, color: string, opacity: number) {
    if (region === 0) {
      return (
        <rect
          x={u.x}
          y={u.y}
          width={u.w}
          height={u.h}
          rx={14}
          fill={color}
          fillOpacity={opacity}
          mask={`url(#${uid}-out)`}
        />
      );
    }
    if (region === 1) {
      return (
        <circle
          cx={A.cx}
          cy={A.cy}
          r={A.r}
          fill={color}
          fillOpacity={opacity}
          mask={`url(#${uid}-notB)`}
        />
      );
    }
    if (region === 2) {
      return (
        <circle
          cx={B.cx}
          cy={B.cy}
          r={B.r}
          fill={color}
          fillOpacity={opacity}
          mask={`url(#${uid}-notA)`}
        />
      );
    }
    return (
      <circle
        cx={B.cx}
        cy={B.cy}
        r={B.r}
        fill={color}
        fillOpacity={opacity}
        clipPath={`url(#${uid}-clipA)`}
      />
    );
  }

  return (
    <div className="rounded-2xl border border-stone-200/80 bg-[#FAF9F6] p-3 sm:p-4">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${w} ${h}`}
        className={`mx-auto h-auto w-full max-w-[430px] select-none ${
          disabled || !onToggleRegion ? "cursor-default" : "cursor-pointer"
        }`}
        onPointerMove={(e) => {
          if (e.pointerType === "touch") return;
          if (disabled || !onToggleRegion || !svgRef.current) return;
          setHovered(hitTestVenn2(svgRef.current, e.clientX, e.clientY));
        }}
        onPointerLeave={() => setHovered(null)}
        onClick={(e) => {
          if (disabled || !onToggleRegion || !svgRef.current) return;
          const r = hitTestVenn2(svgRef.current, e.clientX, e.clientY);
          if (r !== null) onToggleRegion(r);
        }}
        role="img"
        aria-label={`Interaktivni Vennov diagram z množicama ${labelA} in ${labelB}`}
      >
        <defs>
          <clipPath id={`${uid}-clipA`}>
            <circle cx={A.cx} cy={A.cy} r={A.r} />
          </clipPath>
          <mask id={`${uid}-notA`}>
            <rect x={0} y={0} width={w} height={h} fill="white" />
            <circle cx={A.cx} cy={A.cy} r={A.r} fill="black" />
          </mask>
          <mask id={`${uid}-notB`}>
            <rect x={0} y={0} width={w} height={h} fill="white" />
            <circle cx={B.cx} cy={B.cy} r={B.r} fill="black" />
          </mask>
          <mask id={`${uid}-out`}>
            <rect x={0} y={0} width={w} height={h} fill="white" />
            <circle cx={A.cx} cy={A.cy} r={A.r} fill="black" />
            <circle cx={B.cx} cy={B.cy} r={B.r} fill="black" />
          </mask>
        </defs>

        {/* Universal set U background */}
        <rect
          x={u.x}
          y={u.y}
          width={u.w}
          height={u.h}
          rx={14}
          fill="#FFFFFF"
          stroke="#CBD5E1"
          strokeWidth={1.8}
        />

        {/* Selected fills */}
        {([0, 1, 2, 3] as Region2[]).map((reg) =>
          selectedRegions.has(reg) ? (
            <g key={`sel-${reg}`}>{renderRegionFill(reg, fillColor, 0.34)}</g>
          ) : null
        )}

        {/* Hover preview */}
        {hovered !== null && !disabled && onToggleRegion && (
          <g pointerEvents="none">
            {renderRegionFill(
              hovered,
              fillColor,
              selectedRegions.has(hovered) ? 0.14 : 0.16
            )}
          </g>
        )}

        {/* Circle outlines */}
        <circle
          cx={A.cx}
          cy={A.cy}
          r={A.r}
          fill="none"
          stroke="#1D4ED8"
          strokeWidth={2.2}
          pointerEvents="none"
        />
        <circle
          cx={B.cx}
          cy={B.cy}
          r={B.r}
          fill="none"
          stroke="#7C3AED"
          strokeWidth={2.2}
          pointerEvents="none"
        />

        {/* Set labels */}
        <text
          x={u.x + 14}
          y={u.y + 24}
          className="fill-stone-400 font-mono text-[13px] font-bold"
          pointerEvents="none"
        >
          U
        </text>
        <text
          x={A.cx - 46}
          y={A.cy - 68}
          textAnchor="middle"
          className="fill-blue-800 text-[13px] font-extrabold"
          pointerEvents="none"
        >
          {labelA}
        </text>
        <text
          x={B.cx + 46}
          y={B.cy - 68}
          textAnchor="middle"
          className="fill-violet-800 text-[13px] font-extrabold"
          pointerEvents="none"
        >
          {labelB}
        </text>

        {children}
      </svg>

      {showRegionBadge && onToggleRegion && (
        <div className="mt-2 flex min-h-6 items-center justify-center text-xs text-stone-500">
          {hovered !== null ? (
            <span className="rounded-full bg-white px-3 py-0.5 font-medium text-slate-700 shadow-2xs ring-1 ring-stone-200">
              {REGION2_LABELS[hovered]}
            </span>
          ) : (
            <span>Klikni neposredno na posamezno območje v diagramu</span>
          )}
        </div>
      )}
    </div>
  );
}

/** Exact pixel-accurate clickable 3-circle Venn SVG using vector masks + clips */
function InteractiveVenn3({
  selectedRegions,
  onToggleRegion,
  disabled = false,
  labelA = "A",
  labelB = "B",
  labelC = "C",
  showHoverLabel = true,
  children,
}: {
  selectedRegions: Set<Region3>;
  onToggleRegion?: (region: Region3) => void;
  disabled?: boolean;
  labelA?: string;
  labelB?: string;
  labelC?: string;
  showHoverLabel?: boolean;
  children?: React.ReactNode;
}) {
  const rawId = useId();
  const uid = rawId.replace(/:/g, "");
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [hovered, setHovered] = useState<Region3 | null>(null);

  const { w, h, u, A, B, C } = VENN3_GEO;

  function renderRegionFill(region: Region3, color: string, opacity: number) {
    switch (region) {
      case 0:
        return (
          <rect
            x={u.x}
            y={u.y}
            width={u.w}
            height={u.h}
            rx={14}
            fill={color}
            fillOpacity={opacity}
            mask={`url(#${uid}-out)`}
          />
        );
      case 1:
        return (
          <circle
            cx={A.cx}
            cy={A.cy}
            r={A.r}
            fill={color}
            fillOpacity={opacity}
            mask={`url(#${uid}-notBC)`}
          />
        );
      case 2:
        return (
          <circle
            cx={B.cx}
            cy={B.cy}
            r={B.r}
            fill={color}
            fillOpacity={opacity}
            mask={`url(#${uid}-notAC)`}
          />
        );
      case 4:
        return (
          <circle
            cx={C.cx}
            cy={C.cy}
            r={C.r}
            fill={color}
            fillOpacity={opacity}
            mask={`url(#${uid}-notAB)`}
          />
        );
      case 3:
        return (
          <g clipPath={`url(#${uid}-clipA)`}>
            <circle
              cx={B.cx}
              cy={B.cy}
              r={B.r}
              fill={color}
              fillOpacity={opacity}
              mask={`url(#${uid}-notC)`}
            />
          </g>
        );
      case 5:
        return (
          <g clipPath={`url(#${uid}-clipA)`}>
            <circle
              cx={C.cx}
              cy={C.cy}
              r={C.r}
              fill={color}
              fillOpacity={opacity}
              mask={`url(#${uid}-notB)`}
            />
          </g>
        );
      case 6:
        return (
          <g clipPath={`url(#${uid}-clipB)`}>
            <circle
              cx={C.cx}
              cy={C.cy}
              r={C.r}
              fill={color}
              fillOpacity={opacity}
              mask={`url(#${uid}-notA)`}
            />
          </g>
        );
      case 7:
        return (
          <g clipPath={`url(#${uid}-clipA)`}>
            <g clipPath={`url(#${uid}-clipB)`}>
              <circle
                cx={C.cx}
                cy={C.cy}
                r={C.r}
                fill={color}
                fillOpacity={opacity}
              />
            </g>
          </g>
        );
    }
  }

  return (
    <div className="rounded-2xl border border-stone-200/80 bg-[#FAF9F6] p-3 sm:p-4">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${w} ${h}`}
        className={`mx-auto h-auto w-full max-w-[430px] select-none ${
          disabled || !onToggleRegion ? "cursor-default" : "cursor-pointer"
        }`}
        onPointerMove={(e) => {
          if (e.pointerType === "touch") return;
          if (disabled || !onToggleRegion || !svgRef.current) return;
          setHovered(hitTestVenn3(svgRef.current, e.clientX, e.clientY));
        }}
        onPointerLeave={() => setHovered(null)}
        onClick={(e) => {
          if (disabled || !onToggleRegion || !svgRef.current) return;
          const r = hitTestVenn3(svgRef.current, e.clientX, e.clientY);
          if (r !== null) onToggleRegion(r);
        }}
        role="img"
        aria-label={`Vennov diagram s tremi množicami: ${labelA}, ${labelB} in ${labelC}`}
      >
        <defs>
          <clipPath id={`${uid}-clipA`}>
            <circle cx={A.cx} cy={A.cy} r={A.r} />
          </clipPath>
          <clipPath id={`${uid}-clipB`}>
            <circle cx={B.cx} cy={B.cy} r={B.r} />
          </clipPath>

          <mask id={`${uid}-notA`}>
            <rect x={0} y={0} width={w} height={h} fill="white" />
            <circle cx={A.cx} cy={A.cy} r={A.r} fill="black" />
          </mask>
          <mask id={`${uid}-notB`}>
            <rect x={0} y={0} width={w} height={h} fill="white" />
            <circle cx={B.cx} cy={B.cy} r={B.r} fill="black" />
          </mask>
          <mask id={`${uid}-notC`}>
            <rect x={0} y={0} width={w} height={h} fill="white" />
            <circle cx={C.cx} cy={C.cy} r={C.r} fill="black" />
          </mask>

          <mask id={`${uid}-notBC`}>
            <rect x={0} y={0} width={w} height={h} fill="white" />
            <circle cx={B.cx} cy={B.cy} r={B.r} fill="black" />
            <circle cx={C.cx} cy={C.cy} r={C.r} fill="black" />
          </mask>
          <mask id={`${uid}-notAC`}>
            <rect x={0} y={0} width={w} height={h} fill="white" />
            <circle cx={A.cx} cy={A.cy} r={A.r} fill="black" />
            <circle cx={C.cx} cy={C.cy} r={C.r} fill="black" />
          </mask>
          <mask id={`${uid}-notAB`}>
            <rect x={0} y={0} width={w} height={h} fill="white" />
            <circle cx={A.cx} cy={A.cy} r={A.r} fill="black" />
            <circle cx={B.cx} cy={B.cy} r={B.r} fill="black" />
          </mask>
          <mask id={`${uid}-out`}>
            <rect x={0} y={0} width={w} height={h} fill="white" />
            <circle cx={A.cx} cy={A.cy} r={A.r} fill="black" />
            <circle cx={B.cx} cy={B.cy} r={B.r} fill="black" />
            <circle cx={C.cx} cy={C.cy} r={C.r} fill="black" />
          </mask>
        </defs>

        <rect
          x={u.x}
          y={u.y}
          width={u.w}
          height={u.h}
          rx={14}
          fill="#FFFFFF"
          stroke="#CBD5E1"
          strokeWidth={1.8}
        />

        {([0, 1, 2, 3, 4, 5, 6, 7] as Region3[]).map((reg) =>
          selectedRegions.has(reg) ? (
            <g key={`sel3-${reg}`}>{renderRegionFill(reg, "#7C3AED", 0.36)}</g>
          ) : null
        )}

        {hovered !== null && !disabled && onToggleRegion && (
          <g pointerEvents="none">
            {renderRegionFill(hovered, "#7C3AED", 0.16)}
          </g>
        )}

        <circle
          cx={A.cx}
          cy={A.cy}
          r={A.r}
          fill="none"
          stroke="#1D4ED8"
          strokeWidth={2.2}
          pointerEvents="none"
        />
        <circle
          cx={B.cx}
          cy={B.cy}
          r={B.r}
          fill="none"
          stroke="#7C3AED"
          strokeWidth={2.2}
          pointerEvents="none"
        />
        <circle
          cx={C.cx}
          cy={C.cy}
          r={C.r}
          fill="none"
          stroke="#059669"
          strokeWidth={2.2}
          pointerEvents="none"
        />

        <text
          x={u.x + 14}
          y={u.y + 24}
          className="fill-stone-400 font-mono text-[13px] font-bold"
          pointerEvents="none"
        >
          U
        </text>
        <text
          x={A.cx - 64}
          y={A.cy - 62}
          textAnchor="middle"
          className="fill-blue-800 text-[13px] font-extrabold"
          pointerEvents="none"
        >
          {labelA}
        </text>
        <text
          x={B.cx + 64}
          y={B.cy - 62}
          textAnchor="middle"
          className="fill-violet-800 text-[13px] font-extrabold"
          pointerEvents="none"
        >
          {labelB}
        </text>
        <text
          x={C.cx}
          y={C.cy + C.r + 18}
          textAnchor="middle"
          className="fill-emerald-800 text-[13px] font-extrabold"
          pointerEvents="none"
        >
          {labelC}
        </text>

        {children}
      </svg>

      {showHoverLabel && onToggleRegion && (
        <div className="mt-2 flex min-h-6 items-center justify-center text-xs text-stone-500">
          {hovered !== null ? (
            <span className="rounded-full bg-white px-3 py-0.5 font-medium text-slate-700 shadow-2xs ring-1 ring-stone-200">
              {REGION3_LABELS[hovered]}
            </span>
          ) : (
            <span>Klikni poljubno od 8 regij v diagramu</span>
          )}
        </div>
      )}
    </div>
  );
}

interface SortItem {
  value: number;
  correctRegion: Region2;
}

const SORT_ITEMS: SortItem[] = [
  { value: 2, correctRegion: 1 }, // even only
  { value: 6, correctRegion: 3 }, // even & mult of 3
  { value: 9, correctRegion: 2 }, // mult of 3 only
  { value: 5, correctRegion: 0 }, // neither
  { value: 12, correctRegion: 3 }, // even & mult of 3
  { value: 4, correctRegion: 1 }, // even only
];

const REGION_POSITIONS_2: Record<Region2, Array<{ x: number; y: number }>> = {
  1: [
    { x: 128, y: 120 },
    { x: 128, y: 158 },
    { x: 148, y: 138 },
  ],
  3: [
    { x: 210, y: 120 },
    { x: 210, y: 158 },
    { x: 210, y: 138 },
  ],
  2: [
    { x: 292, y: 120 },
    { x: 292, y: 158 },
    { x: 272, y: 138 },
  ],
  0: [
    { x: 58, y: 218 },
    { x: 102, y: 218 },
    { x: 356, y: 218 },
  ],
};

function setsEqual<T>(a: Set<T>, b: T[]): boolean {
  if (a.size !== b.length) return false;
  return b.every((item) => a.has(item));
}

export function VennLesson() {
  const lesson = getLessonBySlug("vennovi-diagrami")!;

  // Step 1: Sorting numbers into Venn regions
  const [placements, setPlacements] = useState<Partial<Record<number, Region2>>>({});
  const [activeNumber, setActiveNumber] = useState<number | null>(SORT_ITEMS[0].value);

  // Step 2: Shade A \ B
  const [step2Regions, setStep2Regions] = useState<Set<Region2>>(() => new Set());
  const [step2Preview, setStep2Preview] = useState<"none" | "inter" | "union">("none");

  // Step 3: Inclusion-Exclusion overlap slider (|N|=18, |K|=14, total=28 -> overlap=4)
  const [overlapCount, setOverlapCount] = useState(0);

  // Step 4: De Morgan's Law — shade (A ∪ B)'
  const [step4Regions, setStep4Regions] = useState<Set<Region2>>(() => new Set());
  const [deMorganInspect, setDeMorganInspect] = useState<"answer" | "notA" | "notB">("answer");

  // Step 5: 3-circle Venn — shade (A ∩ B) \ C
  const [step5Regions, setStep5Regions] = useState<Set<Region3>>(() => new Set());

  // Step 6: 3-circle word problem (Matura-style)
  const [step6Answer, setStep6Answer] = useState<string | null>(null);
  const [step6ShowDeduction, setStep6ShowDeduction] = useState(false);

  function resetAllState() {
    setPlacements({});
    setActiveNumber(SORT_ITEMS[0].value);
    setStep2Regions(new Set());
    setStep2Preview("none");
    setOverlapCount(0);
    setStep4Regions(new Set());
    setDeMorganInspect("answer");
    setStep5Regions(new Set());
    setStep6Answer(null);
    setStep6ShowDeduction(false);
  }

  const steps: InteractiveLessonStep[] = useMemo(
    () => [
      {
        id: "sort-elements",
        badge: "Korak 1 · Osnove množic",
        title: "Razvrsti števila v pravi del diagrama",
        prompt:
          "Množica A vsebuje soda števila, množica B pa večkratnike števila 3. Izberi število spodaj in klikni na pravo območje v Vennovem diagramu!",
        hint: "Števila, ki so HKRATI soda in deljiva s 3 (torej deljiva s 6, kot sta 6 in 12), sodijo v sredinski presek. Število 5 ni niti sodo niti večkratnik 3, zato sodi zunaj krogov.",
        checkLabel: "Preveri razvrstitev",
        render: ({ solved }) => {
          const byRegion: Record<Region2, number[]> = { 0: [], 1: [], 2: [], 3: [] };
          for (const item of SORT_ITEMS) {
            const reg = placements[item.value];
            if (reg !== undefined) byRegion[reg].push(item.value);
          }

          return (
            <div className="space-y-4">
              <InteractiveVenn2
                selectedRegions={new Set()}
                disabled={solved || activeNumber === null}
                onToggleRegion={(region) => {
                  if (activeNumber === null) return;
                  const next = { ...placements, [activeNumber]: region };
                  setPlacements(next);
                  const nextUnplaced = SORT_ITEMS.find(
                    (item) => next[item.value] === undefined
                  );
                  setActiveNumber(nextUnplaced ? nextUnplaced.value : null);
                }}
                labelA="A: Soda števila"
                labelB="B: Večkratniki 3"
              >
                {([0, 1, 2, 3] as Region2[]).map((reg) =>
                  byRegion[reg].map((num, idx) => {
                    const slots = REGION_POSITIONS_2[reg];
                    const pos = slots[idx % slots.length];
                    const offsetX = idx >= slots.length ? 26 : 0;
                    const itemMeta = SORT_ITEMS.find((i) => i.value === num)!;
                    const isCorrectHere = solved && itemMeta.correctRegion === reg;
                    return (
                      <g
                        key={`placed-${num}`}
                        transform={`translate(${pos.x + offsetX}, ${pos.y})`}
                        onClick={(e) => {
                          if (solved) return;
                          e.stopPropagation();
                          setActiveNumber(num);
                        }}
                        className={solved ? "" : "cursor-pointer"}
                      >
                        <circle
                          r={16}
                          fill={
                            activeNumber === num
                              ? "#1D4ED8"
                              : isCorrectHere
                                ? "#059669"
                                : "#0F172A"
                          }
                          stroke="#FFFFFF"
                          strokeWidth={2}
                        />
                        <text
                          y={5}
                          textAnchor="middle"
                          className="fill-white font-mono text-[13px] font-bold"
                        >
                          {num}
                        </text>
                      </g>
                    );
                  })
                )}
              </InteractiveVenn2>

              {/* Number Chip Tray */}
              <div className="rounded-2xl border border-stone-200/80 bg-stone-50/70 p-4">
                <div className="mb-2.5 flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-800">
                    {activeNumber !== null
                      ? `Izbrano število: ${activeNumber} — klikni območje v diagramu`
                      : "Vsa števila so razvrščena! Klikni katero koli število za premik."}
                  </span>
                  {!solved && Object.keys(placements).length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setPlacements({});
                        setActiveNumber(SORT_ITEMS[0].value);
                      }}
                      className="inline-flex cursor-pointer items-center gap-1 font-semibold text-stone-500 hover:text-slate-900"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Počisti
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {SORT_ITEMS.map((item) => {
                    const placed = placements[item.value] !== undefined;
                    const isActive = activeNumber === item.value;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        disabled={solved}
                        onClick={() => setActiveNumber(item.value)}
                        className={`inline-flex h-10 min-w-12 cursor-pointer items-center justify-center rounded-xl border px-3 font-mono text-sm font-extrabold transition-all disabled:cursor-default ${
                          isActive
                            ? "border-blue-700 bg-blue-700 text-white shadow-xs"
                            : placed
                              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                              : "border-stone-200 bg-white text-slate-900 hover:border-blue-300"
                        }`}
                      >
                        {item.value}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        },
        canCheck: () => Object.keys(placements).length === SORT_ITEMS.length,
        check: () => {
          const wrong = SORT_ITEMS.filter(
            (item) => placements[item.value] !== item.correctRegion
          );
          if (wrong.length === 0) {
            return {
              correct: true,
              feedbackTitle: "Odlično razvrščeno!",
              feedbackBody:
                "2 in 4 sta le soda (samo A), 9 je le večkratnik 3 (samo B), 6 in 12 izpolnjujeta oba pogoja (presek A ∩ B), 5 pa ne sodi v noben krog (zunaj).",
            };
          }
          const sample = wrong[0];
          return {
            correct: false,
            feedbackBody: `Število ${sample.value} še ni na pravem mestu (${wrong.length} ${wrong.length === 1 ? "napaka" : "napake"}). Klikni na ${sample.value} in preveri: ali je sodo? Ali je deljivo s 3?`,
          };
        },
      },
      {
        id: "shade-difference",
        badge: "Korak 2 · Operacije nad množicami",
        title: "Osenči razliko množic: A \\ B",
        prompt:
          "V Vennovem diagramu lahko z barvanjem regij prikažemo katero koli operacijo. Klikni na območje v diagramu, ki predstavlja razliko A \\ B (elementi, ki so v A, vendar NE v B).",
        hint: "Začni s celotnim krogom A (dve regiji) in nato izključi del, ki se prekriva s krogom B. Ostane samo polmesec na levi!",
        checkLabel: "Preveri osenčenje",
        render: ({ solved }) => {
          const displaySet: Set<Region2> =
            step2Preview === "inter"
              ? new Set<Region2>([3])
              : step2Preview === "union"
                ? new Set<Region2>([1, 2, 3])
                : step2Regions;

          return (
            <div className="space-y-4">
              {/* Quick Reference Preview Pills */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-stone-500">
                  Hiter predogled:
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setStep2Preview((p) => (p === "inter" ? "none" : "inter"))
                  }
                  className={`cursor-pointer rounded-full border px-3 py-1 font-mono font-bold transition-colors ${
                    step2Preview === "inter"
                      ? "border-blue-600 bg-blue-50 text-blue-800"
                      : "border-stone-200 bg-white text-stone-600 hover:bg-stone-50"
                  }`}
                >
                  A ∩ B (presek)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setStep2Preview((p) => (p === "union" ? "none" : "union"))
                  }
                  className={`cursor-pointer rounded-full border px-3 py-1 font-mono font-bold transition-colors ${
                    step2Preview === "union"
                      ? "border-blue-600 bg-blue-50 text-blue-800"
                      : "border-stone-200 bg-white text-stone-600 hover:bg-stone-50"
                  }`}
                >
                  A ∪ B (unija)
                </button>
                {step2Preview !== "none" && (
                  <button
                    type="button"
                    onClick={() => setStep2Preview("none")}
                    className="cursor-pointer font-semibold text-violet-700 underline underline-offset-2"
                  >
                    Nazaj na moj odgovor
                  </button>
                )}
              </div>

              <InteractiveVenn2
                selectedRegions={displaySet}
                disabled={solved}
                accent={step2Preview === "none" ? "violet" : "blue"}
                onToggleRegion={(reg) => {
                  if (step2Preview !== "none") setStep2Preview("none");
                  setStep2Regions((prev) => {
                    const next = new Set(prev);
                    if (next.has(reg)) next.delete(reg);
                    else next.add(reg);
                    return next;
                  });
                }}
              />

              <div className="flex items-center justify-between rounded-xl border border-stone-200/80 bg-stone-50/70 px-4 py-2.5 text-xs">
                <span className="font-semibold text-slate-700">
                  Cilj: osenči <span className="font-mono text-violet-800">A \ B</span>
                </span>
                <span className="font-mono text-stone-500">
                  Izbranih regij: {step2Regions.size}
                </span>
              </div>
            </div>
          );
        },
        canCheck: () => step2Regions.size > 0,
        check: () => {
          if (setsEqual(step2Regions, [1])) {
            return {
              correct: true,
              feedbackTitle: "Natančno! To je razlika A \\ B.",
              feedbackBody:
                "Razlika A \\ B pomeni »v A, vendar brez B« — zato vzamemo levi polmesec in izpustimo sredinski presek A ∩ B.",
            };
          }
          if (step2Regions.has(3)) {
            return {
              correct: false,
              feedbackBody:
                "Vključil/a si tudi sredinski presek (A ∩ B), vendar ti elementi pripadajo tudi množici B. Pri A \\ B moramo vse iz B izločiti!",
            };
          }
          return {
            correct: false,
            feedbackBody:
              "Osenčena mora biti samo regija, ki leži znotraj kroga A in hkrati izven kroga B (levi polmesec).",
          };
        },
      },
      {
        id: "inclusion-exclusion",
        badge: "Korak 3 · Dvojno štetje",
        title: "Skriti presek: koliko dijakov igra oba športa?",
        prompt:
          "V razredu 28 dijakov jih 18 igra nogomet (N), 14 pa košarko (K). Vsak dijak igra vsaj en šport. Premakni drsnik za število dijakov v preseku, dokler se skupno število ne ujema z 28!",
        hint: "Če sešteješ 18 + 14 = 32, dobiš 4 preveč — ker so tisti, ki igrajo oba športa, prešteti dvakrat!",
        checkLabel: "Preveri število v preseku",
        render: ({ solved }) => {
          const onlyN = 18 - overlapCount;
          const onlyK = 14 - overlapCount;
          const total = onlyN + overlapCount + onlyK;
          const matchesTarget = total === 28;

          return (
            <div className="space-y-4">
              <InteractiveVenn2
                selectedRegions={
                  matchesTarget ? new Set<Region2>([3]) : new Set<Region2>([1, 2, 3])
                }
                accent={matchesTarget ? "emerald" : "blue"}
                disabled
                showRegionBadge={false}
                labelA="Nogomet (18)"
                labelB="Košarka (14)"
              >
                <text
                  x={124}
                  y={144}
                  textAnchor="middle"
                  className="fill-slate-900 font-mono text-[22px] font-extrabold"
                >
                  {onlyN}
                </text>
                <text
                  x={124}
                  y={162}
                  textAnchor="middle"
                  className="fill-stone-500 text-[10px] font-semibold"
                >
                  samo N
                </text>

                <text
                  x={210}
                  y={144}
                  textAnchor="middle"
                  className="fill-emerald-900 font-mono text-[24px] font-extrabold"
                >
                  {overlapCount}
                </text>
                <text
                  x={210}
                  y={162}
                  textAnchor="middle"
                  className="fill-emerald-800 text-[10px] font-bold"
                >
                  oba
                </text>

                <text
                  x={296}
                  y={144}
                  textAnchor="middle"
                  className="fill-slate-900 font-mono text-[22px] font-extrabold"
                >
                  {onlyK}
                </text>
                <text
                  x={296}
                  y={162}
                  textAnchor="middle"
                  className="fill-stone-500 text-[10px] font-semibold"
                >
                  samo K
                </text>
              </InteractiveVenn2>

              {/* Live Total Indicator */}
              <div
                className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-sm ${
                  matchesTarget
                    ? "border-emerald-300 bg-emerald-50 text-emerald-950"
                    : "border-stone-200 bg-white text-slate-800"
                }`}
              >
                <div className="font-mono text-xs sm:text-sm">
                  Skupaj dijakov:{" "}
                  <strong>
                    {onlyN} + {overlapCount} + {onlyK} = {total}
                  </strong>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-bold ${
                    matchesTarget
                      ? "bg-emerald-600 text-white"
                      : "bg-amber-100 text-amber-900"
                  }`}
                >
                  Cilj: 28 {matchesTarget ? "✓" : `(${total > 28 ? `+${total - 28}` : total - 28})`}
                </span>
              </div>

              <label className="block rounded-2xl border border-stone-200/90 bg-stone-50/70 p-4">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-700">
                    Število dijakov, ki igrajo OBA športa |N ∩ K|:
                  </span>
                  <span className="rounded-lg bg-white px-2.5 py-1 font-mono text-sm text-violet-700 shadow-2xs">
                    {overlapCount}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={14}
                  step={1}
                  disabled={solved}
                  value={overlapCount}
                  onChange={(e) => setOverlapCount(Number(e.target.value))}
                  className="mt-3 h-2 w-full cursor-pointer accent-violet-600"
                />
                <div className="mt-1.5 flex justify-between font-mono text-[11px] text-stone-400">
                  <span>0</span>
                  <span>7</span>
                  <span>14</span>
                </div>
              </label>
            </div>
          );
        },
        canCheck: () => true,
        check: () => {
          if (overlapCount === 4) {
            return {
              correct: true,
              feedbackTitle: "Točno! 4 dijaki igrajo oba športa.",
              feedbackBody:
                "Odkril/a si načelo vključitev in izključitev: |N ∪ K| = |N| + |K| − |N ∩ K|. Ker je 18 + 14 = 32, mora biti v preseku natanko 32 − 28 = 4 dijakov.",
            };
          }
          return {
            correct: false,
            feedbackBody: `Pri preseku ${overlapCount} je v diagramu skupaj ${32 - overlapCount} dijakov, v razredu pa jih je 28. Premakni drsnik tako, da bo skupni seštevek natanko 28!`,
          };
        },
      },
      {
        id: "de-morgan",
        badge: "Korak 4 · De Morganov zakon",
        title: "Osenči komplement unije: (A ∪ B)'",
        prompt:
          "Komplement množice pomeni vse, kar je ZUNAJ nje. Klikni na območje v diagramu, ki predstavlja (A ∪ B)' — torej elemente, ki niso v uniji A ∪ B.",
        hint: "Unija A ∪ B pokriva oba kroga skupaj. Kateri del univerzalne množice U ostane zunaj obeh krogov?",
        checkLabel: "Preveri osenčenje",
        render: ({ solved }) => {
          const activeDisplay: Set<Region2> = solved
            ? deMorganInspect === "notA"
              ? new Set<Region2>([0, 2])
              : deMorganInspect === "notB"
                ? new Set<Region2>([0, 1])
                : new Set<Region2>([0])
            : step4Regions;

          return (
            <div className="space-y-4">
              <InteractiveVenn2
                selectedRegions={activeDisplay}
                disabled={solved}
                accent={solved && deMorganInspect === "answer" ? "emerald" : "violet"}
                onToggleRegion={(reg) => {
                  setStep4Regions((prev) => {
                    const next = new Set(prev);
                    if (next.has(reg)) next.delete(reg);
                    else next.add(reg);
                    return next;
                  });
                }}
              />

              {solved && (
                <div className="rounded-2xl border border-violet-200/80 bg-violet-50/50 p-4">
                  <div className="text-xs font-bold text-violet-900">
                    Preveri De Morganov zakon vizualno: (A ∪ B)&apos; = A&apos; ∩ B&apos;
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {[
                      { id: "notA" as const, label: "Prikaži A' (zunaj A)" },
                      { id: "notB" as const, label: "Prikaži B' (zunaj B)" },
                      { id: "answer" as const, label: "Presek A' ∩ B' = (A ∪ B)'" },
                    ].map((btn) => (
                      <button
                        key={btn.id}
                        type="button"
                        onClick={() => setDeMorganInspect(btn.id)}
                        className={`cursor-pointer rounded-xl border px-3 py-1.5 font-mono text-xs font-bold transition-colors ${
                          deMorganInspect === btn.id
                            ? "border-violet-700 bg-violet-700 text-white"
                            : "border-violet-200 bg-white text-violet-900 hover:bg-violet-50"
                        }`}
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        },
        canCheck: () => step4Regions.size > 0,
        check: () => {
          if (setsEqual(step4Regions, [0])) {
            return {
              correct: true,
              feedbackTitle: "Odlično! Zunanja regija je (A ∪ B)'.",
              feedbackBody:
                "Elementi, ki niso v A ∪ B, niso niti v A (so v A') NITI v B (so v B'). Zato vedno velja De Morganov zakon: (A ∪ B)' = A' ∩ B'. Preizkusi gumbe zgoraj!",
            };
          }
          return {
            correct: false,
            feedbackBody:
              "Unija A ∪ B vključuje vse tri regije znotraj krogov. Njen komplement (A ∪ B)' je tisto območje znotraj pravokotnika U, ki leži ZUNAJ obeh krogov.",
          };
        },
      },
      {
        id: "three-sets-shade",
        badge: "Korak 5 · Tri množice",
        title: "Osenči izraz s tremi krogi: (A ∩ B) \\ C",
        prompt:
          "Zdaj imamo tri množice (A, B in C), ki razdelijo diagram na 8 regij. Klikni na natančno tisto regijo, ki ustreza izrazu (A ∩ B) \\ C.",
        hint: "Najprej poišči presek A ∩ B (kjer se prekrivata modri in vijolični krog — to sta dve regiji). Nato izloči spodnji del, ki leži znotraj zelenega kroga C.",
        checkLabel: "Preveri osenčenje",
        render: ({ solved }) => (
          <div className="space-y-4">
            <InteractiveVenn3
              selectedRegions={step5Regions}
              disabled={solved}
              onToggleRegion={(reg) => {
                setStep5Regions((prev) => {
                  const next = new Set(prev);
                  if (next.has(reg)) next.delete(reg);
                  else next.add(reg);
                  return next;
                });
              }}
            />
            <div className="flex items-center justify-between rounded-xl border border-stone-200/80 bg-stone-50/70 px-4 py-2.5 text-xs">
              <span className="font-semibold text-slate-700">
                Cilj: osenči{" "}
                <span className="font-mono text-violet-800">(A ∩ B) \ C</span>
              </span>
              {!solved && step5Regions.size > 0 && (
                <button
                  type="button"
                  onClick={() => setStep5Regions(new Set())}
                  className="cursor-pointer font-semibold text-stone-500 hover:text-slate-900"
                >
                  Počisti izbiro
                </button>
              )}
            </div>
          </div>
        ),
        canCheck: () => step5Regions.size > 0,
        check: () => {
          if (setsEqual(step5Regions, [3])) {
            return {
              correct: true,
              feedbackTitle: "Zadetek v polno!",
              feedbackBody:
                "Regija (A ∩ B) \\ C vsebuje natanko tiste elemente, ki pripadajo obema zgornjima krogoma A in B, vendar so zunaj spodnjega kroga C.",
            };
          }
          if (step5Regions.has(7)) {
            return {
              correct: false,
              feedbackBody:
                "Vključil/a si tudi samo sredino (A ∩ B ∩ C). Ker odštevamo C (\\ C), sredinska regija ne sme biti osenčena!",
            };
          }
          return {
            correct: false,
            feedbackBody:
              "Poišči presek krogov A in B na vrhu sredine, vendar ne vključi dela, ki ga prekriva zeleni krog C.",
          };
        },
      },
      {
        id: "three-sets-puzzle",
        badge: "Korak 6 · Maturitetni izziv",
        title: "Koliko dijakov obiskuje samo Fiziko?",
        prompt:
          "Na šoli so 3 krožki: Matematika (M), Fizika (F) in Informatika (I). Skupaj 12 dijakov obiskuje Fiziko, 3 obiskujejo vse tri krožke, 7 jih obiskuje Matematiko in Fiziko, 2 pa samo Fiziko in Informatiko. Koliko dijakov obiskuje SAMO Fiziko?",
        hint: "Začni pri 7 dijakih, ki obiskujejo M in F: ker jih je 3 v vseh treh krožkih, jih je v (M ∩ F) \\ I natanko 7 − 3 = 4. Zdaj od 12 dijakov pri Fiziki odštej 4, 3 in 2!",
        render: ({ solved }) => (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-2 rounded-2xl border border-stone-200/80 bg-stone-50/70 p-3.5 text-xs text-slate-700 sm:grid-cols-2">
              <div>• Vsi trije krožki (M ∩ F ∩ I): <strong className="font-mono">3</strong></div>
              <div>• Matematika in Fizika |M ∩ F|: <strong className="font-mono">7</strong></div>
              <div>• Samo Fizika in Informatika: <strong className="font-mono">2</strong></div>
              <div>• Skupaj Fizika |F|: <strong className="font-mono">12</strong></div>
            </div>

            <InteractiveVenn3
              selectedRegions={new Set<Region3>([2])}
              disabled
              showHoverLabel={false}
              labelA="Matematika (M)"
              labelB="Fizika (F)"
              labelC="Informatika (I)"
            >
              {/* Center M ∩ F ∩ I = 3 */}
              <text
                x={210}
                y={149}
                textAnchor="middle"
                className="fill-slate-900 font-mono text-[16px] font-extrabold"
              >
                3
              </text>

              {/* Top overlap (M ∩ F) \ I = 7 - 3 = 4 */}
              <text
                x={210}
                y={104}
                textAnchor="middle"
                className="fill-blue-900 font-mono text-[15px] font-extrabold"
              >
                {step6ShowDeduction || solved ? "4" : "7−3"}
              </text>

              {/* Right-bottom overlap (F ∩ I) \ M = 2 */}
              <text
                x={244}
                y={170}
                textAnchor="middle"
                className="fill-emerald-900 font-mono text-[15px] font-extrabold"
              >
                2
              </text>

              {/* Target region: Only Fizika */}
              <text
                x={280}
                y={114}
                textAnchor="middle"
                className="fill-violet-900 font-mono text-[20px] font-extrabold"
              >
                {solved ? "3" : "?"}
              </text>
            </InteractiveVenn3>

            {!solved && (
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => setStep6ShowDeduction((v) => !v)}
                  className="cursor-pointer rounded-xl border border-stone-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-stone-600 transition-colors hover:border-violet-300 hover:text-violet-800"
                >
                  {step6ShowDeduction
                    ? "Prikaži kot 7 − 3"
                    : "Izračunaj vmesni presek (7 − 3 = 4)"}
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {["0", "3", "5", "7"].map((val) => {
                const selected = step6Answer === val;
                return (
                  <button
                    key={val}
                    type="button"
                    disabled={solved}
                    onClick={() => setStep6Answer(val)}
                    className={`cursor-pointer rounded-2xl border px-4 py-3.5 text-center font-mono text-base font-extrabold transition-all disabled:cursor-default ${
                      selected
                        ? solved
                          ? "border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20"
                          : "border-violet-600 bg-violet-50 text-violet-900 ring-2 ring-violet-600/20"
                        : "border-stone-200 bg-white text-slate-800 hover:border-stone-300 hover:bg-stone-50"
                    }`}
                  >
                    {val} {val === "3" ? "dijaki" : "dijakov"}
                  </button>
                );
              })}
            </div>
          </div>
        ),
        canCheck: () => step6Answer !== null,
        check: () => {
          if (step6Answer === "3") {
            return {
              correct: true,
              feedbackTitle: "Briljantno! 3 dijaki obiskujejo samo Fiziko.",
              feedbackBody:
                "Zlato pravilo pri 3 množicah je delo od središča navzven: najprej M ∩ F brez I = 7 − 3 = 4. Celoten krog F ima 12 dijakov, zato je samo Fizika = 12 − (4 + 3 + 2) = 3!",
            };
          }
          if (step6Answer === "0") {
            return {
              correct: false,
              feedbackBody:
                "Pazi na dvojno štetje! Med 7 dijaki, ki obiskujejo M in F, so ŽE vključeni tisti 3, ki obiskujejo vse tri krožke. Zato jih je v zgornjem preseku samo 7 − 3 = 4 (ne 7)!",
            };
          }
          return {
            correct: false,
            feedbackBody:
              "V krogu Fizike so 4 regije, katerih vsota je 12: presek samo z M (7 − 3 = 4), sredina (3), presek samo z I (2) in iskani del »samo F«.",
          };
        },
      },
    ],
    [
      placements,
      activeNumber,
      step2Regions,
      step2Preview,
      overlapCount,
      step4Regions,
      deMorganInspect,
      step5Regions,
      step6Answer,
      step6ShowDeduction,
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
