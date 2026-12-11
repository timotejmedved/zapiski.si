"use client";

import { useMemo, useRef, useState } from "react";
import { Minus, Plus, RotateCcw } from "lucide-react";
import {
  SLOVENIA_MAP_BOUNDS,
  SLOVENIA_REGIONS,
  projectSloveniaCoords,
  unprojectSloveniaCoords,
} from "@/lib/slovenia-map-data";
import {
  formatKm,
  getAccuracyFeedback,
  type GameDifficulty,
  type GameMode,
  type SlovenianTown,
} from "@/lib/slovenian-towns";

export interface RoundResult {
  roundNumber: number;
  town: SlovenianTown;
  guessLat: number;
  guessLon: number;
  guessX: number;
  guessY: number;
  targetX: number;
  targetY: number;
  distanceKm: number;
  points: number;
}

interface SloveniaGameMapProps {
  phase: "loading" | "guessing" | "revealed" | "finished";
  mode: GameMode;
  difficulty: GameDifficulty;
  currentResult: RoundResult | null;
  allResults: RoundResult[];
  highlightedRound: number | null;
  onMapGuess: (guess: {
    x: number;
    y: number;
    latitude: number;
    longitude: number;
  }) => void;
}

function getToneStroke(tone: ReturnType<typeof getAccuracyFeedback>["tone"]) {
  switch (tone) {
    case "perfect":
      return "#059669";
    case "great":
      return "#16a34a";
    case "good":
      return "#d97706";
    case "ok":
      return "#ea580c";
    case "far":
      return "#e11d48";
  }
}

function clampLabelX(x: number, halfWidth: number): number {
  return Math.max(
    halfWidth + 8,
    Math.min(SLOVENIA_MAP_BOUNDS.width - halfWidth - 8, x)
  );
}

function clampLabelY(y: number): number {
  return Math.max(24, Math.min(SLOVENIA_MAP_BOUNDS.height - 16, y));
}

export function SloveniaGameMap({
  phase,
  mode,
  difficulty,
  currentResult,
  allResults,
  highlightedRound,
  onMapGuess,
}: SloveniaGameMapProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [hoverPoint, setHoverPoint] = useState<{ x: number; y: number } | null>(
    null
  );
  const [hoveredRegion, setHoveredRegion] = useState<string | null>(null);

  const pointerDownRef = useRef<{
    clientX: number;
    clientY: number;
    panX: number;
    panY: number;
    moved: boolean;
  } | null>(null);

  const showRegionLabels = mode === "classic" && difficulty === "easy";
  const showStrongBorders = !(mode === "classic" && difficulty === "hard");

  const viewBox = useMemo(() => {
    const w = SLOVENIA_MAP_BOUNDS.width / zoom;
    const h = SLOVENIA_MAP_BOUNDS.height / zoom;
    const maxPanX = (SLOVENIA_MAP_BOUNDS.width - w) / 2;
    const maxPanY = (SLOVENIA_MAP_BOUNDS.height - h) / 2;
    const clampedX = Math.max(-maxPanX, Math.min(maxPanX, pan.x));
    const clampedY = Math.max(-maxPanY, Math.min(maxPanY, pan.y));
    const x = (SLOVENIA_MAP_BOUNDS.width - w) / 2 - clampedX;
    const y = (SLOVENIA_MAP_BOUNDS.height - h) / 2 - clampedY;
    return `${x.toFixed(1)} ${y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`;
  }, [zoom, pan]);

  function clientToSvgPoint(
    clientX: number,
    clientY: number
  ): { x: number; y: number } | null {
    const svg = svgRef.current;
    if (!svg) return null;
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const transformed = pt.matrixTransform(ctm.inverse());
    return {
      x: Math.max(0, Math.min(SLOVENIA_MAP_BOUNDS.width, transformed.x)),
      y: Math.max(0, Math.min(SLOVENIA_MAP_BOUNDS.height, transformed.y)),
    };
  }

  function handleZoomIn() {
    setZoom((z) => Math.min(3.5, Number((z * 1.35).toFixed(2))));
  }

  function handleZoomOut() {
    setZoom((z) => {
      const next = Math.max(1, Number((z / 1.35).toFixed(2)));
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  }

  function handleResetView() {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }

  function handlePointerDown(e: React.PointerEvent<SVGSVGElement>) {
    if (e.button !== 0) return;
    pointerDownRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      panX: pan.x,
      panY: pan.y,
      moved: false,
    };
    if (zoom > 1) {
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  }

  function handlePointerMove(e: React.PointerEvent<SVGSVGElement>) {
    const down = pointerDownRef.current;
    if (down) {
      const distPx = Math.hypot(
        e.clientX - down.clientX,
        e.clientY - down.clientY
      );
      if (distPx > 6) {
        down.moved = true;
        if (zoom > 1) {
          setDragging(true);
          const rect = e.currentTarget.getBoundingClientRect();
          const scaleX = SLOVENIA_MAP_BOUNDS.width / zoom / rect.width;
          const scaleY = SLOVENIA_MAP_BOUNDS.height / zoom / rect.height;
          setPan({
            x: down.panX + (e.clientX - down.clientX) * scaleX,
            y: down.panY + (e.clientY - down.clientY) * scaleY,
          });
          return;
        }
      }
    }

    if (e.pointerType === "touch") return;

    if (phase === "guessing") {
      const pt = clientToSvgPoint(e.clientX, e.clientY);
      setHoverPoint(pt);
    } else if (hoverPoint) {
      setHoverPoint(null);
    }
  }

  function handlePointerUp(e: React.PointerEvent<SVGSVGElement>) {
    const down = pointerDownRef.current;
    pointerDownRef.current = null;
    const wasDragging = down?.moved ?? false;
    setDragging(false);

    if (!down || wasDragging || phase !== "guessing") return;

    const pt = clientToSvgPoint(e.clientX, e.clientY);
    if (!pt) return;
    const { latitude, longitude } = unprojectSloveniaCoords(pt.x, pt.y);
    setHoverPoint(null);
    onMapGuess({
      x: Number(pt.x.toFixed(1)),
      y: Number(pt.y.toFixed(1)),
      latitude,
      longitude,
    });
  }

  function handlePointerCancel() {
    pointerDownRef.current = null;
    setDragging(false);
    setHoverPoint(null);
  }

  function handlePointerLeave() {
    pointerDownRef.current = null;
    setDragging(false);
    setHoverPoint(null);
    setHoveredRegion(null);
  }

  const activeTargetRegion =
    phase === "revealed" && currentResult ? currentResult.town.region : null;

  const summaryVisibleResults = phase === "finished" ? allResults : [];

  const invSqrtZoom = 1 / Math.sqrt(zoom);

  return (
    <div className="relative select-none bg-paper-grid p-2.5 sm:p-4">
      {/* Zoom controls */}
      <div className="absolute right-2.5 top-2.5 z-10 flex flex-col gap-1 rounded-xl border border-stone-200 bg-white/95 p-1 shadow-xs backdrop-blur-xs sm:right-3 sm:top-3">
        <button
          type="button"
          onClick={handleZoomIn}
          aria-label="Približaj zemljevid"
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-700 hover:bg-stone-100 sm:h-8 sm:w-8"
        >
          <Plus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          disabled={zoom <= 1}
          aria-label="Oddalji zemljevid"
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-700 hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40 sm:h-8 sm:w-8"
        >
          <Minus className="h-4 w-4" />
        </button>
        {zoom > 1 && (
          <button
            type="button"
            onClick={handleResetView}
            aria-label="Ponastavi pogled"
            title="Ponastavi pogled"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-700 hover:bg-stone-100 sm:h-8 sm:w-8"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Subtle bottom-left helper pill */}
      <div className="pointer-events-none absolute bottom-3 left-3 z-10 hidden sm:block">
        <div className="rounded-xl border border-stone-200/80 bg-white/90 px-3 py-1.5 text-[11px] font-medium text-stone-600 shadow-2xs backdrop-blur-xs">
          {phase === "guessing"
            ? zoom > 1
              ? "Klikni za ugib · Povleci za premik zemljevida"
              : "Klikni kjerkoli na zemljevid Slovenije za svoj ugib"
            : phase === "revealed"
              ? "Modra pika = tvoj klik · Zelena tarča = dejanska lokacija"
              : phase === "finished"
                ? "Prikaz vseh 10 ugibov · Premakni miško čez vrstico za poudarek"
                : "Pripravljam zemljevid…"}
        </div>
      </div>

      <svg
        ref={svgRef}
        viewBox={viewBox}
        role="img"
        aria-label="Interaktivni zemljevid Slovenije za igro ugibanja krajev"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onPointerLeave={handlePointerLeave}
        className={`w-full max-h-[520px] ${
          zoom > 1 ? "touch-none" : "touch-pan-y"
        } ${
          dragging
            ? "cursor-grabbing"
            : phase === "guessing"
              ? "cursor-crosshair"
              : zoom > 1
                ? "cursor-grab"
                : "cursor-default"
        }`}
      >
        <defs>
          <filter id="game-pin-shadow" x="-40%" y="-40%" width="180%" height="180%">
            <feDropShadow
              dx="0"
              dy="1.5"
              stdDeviation="1.8"
              floodColor="#0f172a"
              floodOpacity="0.22"
            />
          </filter>
          <filter id="map-outline-shadow" x="-5%" y="-5%" width="110%" height="110%">
            <feDropShadow
              dx="0"
              dy="3"
              stdDeviation="4"
              floodColor="#1e293b"
              floodOpacity="0.08"
            />
          </filter>
        </defs>

        {/* Slovenia 12 Statistical Regions */}
        <g filter="url(#map-outline-shadow)">
          {SLOVENIA_REGIONS.map((region) => {
            const isTargetRegion = activeTargetRegion === region.name;
            const isHovered =
              phase === "guessing" && hoveredRegion === region.name;

            let fill = "#ffffff";
            if (isTargetRegion) {
              fill = "#ecfdf5";
            } else if (isHovered) {
              fill = "#eff6ff";
            } else if (showStrongBorders) {
              fill = "#f8fafc";
            }

            const stroke = isTargetRegion
              ? "#10b981"
              : showStrongBorders
                ? isHovered
                  ? "#60a5fa"
                  : "#cbd5e1"
                : "#e2e8f0";

            return (
              <path
                key={region.id}
                d={region.path}
                fill={fill}
                stroke={stroke}
                strokeWidth={
                  (isTargetRegion ? 1.8 : showStrongBorders ? 1.15 : 0.75) /
                  zoom
                }
                strokeLinejoin="round"
                className="transition-colors duration-150"
                onMouseEnter={() => setHoveredRegion(region.name)}
                onMouseLeave={() =>
                  setHoveredRegion((cur) => (cur === region.name ? null : cur))
                }
              />
            );
          })}
        </g>

        {/* Subtle Region Name Labels (Easy mode only) */}
        {showRegionLabels && (
          <g className="pointer-events-none">
            {SLOVENIA_REGIONS.map((region) => (
              <text
                key={`label-${region.id}`}
                x={region.labelX}
                y={region.labelY}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={9 * invSqrtZoom}
                fontWeight={600}
                fill={
                  activeTargetRegion === region.name ? "#047857" : "#94a3b8"
                }
                letterSpacing="0.04em"
                className="uppercase"
              >
                {region.name === "Jugovzhodna Slovenija"
                  ? "JV Slovenija"
                  : region.name === "Primorsko-notranjska"
                    ? "Notranjska"
                    : region.name}
              </text>
            ))}
          </g>
        )}

        {/* Live Crosshair Reticle while aiming */}
        {phase === "guessing" && hoverPoint && !dragging && (
          <g className="pointer-events-none" opacity={0.7}>
            <circle
              cx={hoverPoint.x}
              cy={hoverPoint.y}
              r={10 * invSqrtZoom}
              fill="none"
              stroke="#1d4ed8"
              strokeWidth={1.25 * invSqrtZoom}
              strokeDasharray={`${3 * invSqrtZoom} ${2.5 * invSqrtZoom}`}
            />
            <circle
              cx={hoverPoint.x}
              cy={hoverPoint.y}
              r={2.5 * invSqrtZoom}
              fill="#1d4ed8"
            />
          </g>
        )}

        {/* Single Round Reveal Overlay */}
        {phase === "revealed" && currentResult && (() => {
          const feedback = getAccuracyFeedback(currentResult.distanceKm);
          const lineColor = getToneStroke(feedback.tone);
          const midX = (currentResult.guessX + currentResult.targetX) / 2;
          const midY = (currentResult.guessY + currentResult.targetY) / 2;
          const distLabel = formatKm(currentResult.distanceKm);
          const pillW = Math.max(54, distLabel.length * 6.8 + 18) * invSqrtZoom;
          const pillH = 20 * invSqrtZoom;
          const townLabel = currentResult.town.name;
          const townPillW =
            Math.max(66, townLabel.length * 6.8 + 20) * invSqrtZoom;
          const townPillH = 21 * invSqrtZoom;
          const townLabelX = clampLabelX(
            currentResult.targetX,
            townPillW / 2
          );
          const townLabelY = clampLabelY(
            currentResult.targetY - 20 * invSqrtZoom
          );

          return (
            <g className="pointer-events-none game-line-reveal">
              {/* Connecting line between guess and actual town */}
              <line
                x1={currentResult.guessX}
                y1={currentResult.guessY}
                x2={currentResult.targetX}
                y2={currentResult.targetY}
                stroke="#ffffff"
                strokeWidth={5 * invSqrtZoom}
                strokeLinecap="round"
                opacity={0.85}
              />
              <line
                x1={currentResult.guessX}
                y1={currentResult.guessY}
                x2={currentResult.targetX}
                y2={currentResult.targetY}
                stroke={lineColor}
                strokeWidth={2.6 * invSqrtZoom}
                strokeDasharray={`${6 * invSqrtZoom} ${4 * invSqrtZoom}`}
                strokeLinecap="round"
              />

              {/* Midpoint Distance Pill (only if pins aren't directly on top of each other) */}
              {Math.hypot(
                currentResult.targetX - currentResult.guessX,
                currentResult.targetY - currentResult.guessY
              ) > 22 && (
                <g filter="url(#game-pin-shadow)">
                  <rect
                    x={clampLabelX(midX, pillW / 2) - pillW / 2}
                    y={clampLabelY(midY) - pillH / 2}
                    width={pillW}
                    height={pillH}
                    rx={pillH / 2}
                    fill="#0f172a"
                  />
                  <text
                    x={clampLabelX(midX, pillW / 2)}
                    y={clampLabelY(midY)}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#ffffff"
                    fontSize={10 * invSqrtZoom}
                    fontWeight={700}
                    fontFamily="var(--font-mono)"
                  >
                    {distLabel}
                  </text>
                </g>
              )}

              {/* User Guess Pin */}
              <g filter="url(#game-pin-shadow)">
                <circle
                  cx={currentResult.guessX}
                  cy={currentResult.guessY}
                  r={7.5 * invSqrtZoom}
                  fill="#1d4ed8"
                  stroke="#ffffff"
                  strokeWidth={2.4 * invSqrtZoom}
                />
                <circle
                  cx={currentResult.guessX}
                  cy={currentResult.guessY}
                  r={2.4 * invSqrtZoom}
                  fill="#ffffff"
                />
              </g>

              {/* Actual Town Target Pin */}
              <g>
                <circle
                  cx={currentResult.targetX}
                  cy={currentResult.targetY}
                  r={14 * invSqrtZoom}
                  fill="#10b981"
                  opacity={0.35}
                  className="game-target-pulse"
                />
                <circle
                  cx={currentResult.targetX}
                  cy={currentResult.targetY}
                  r={11 * invSqrtZoom}
                  fill="#10b981"
                  opacity={0.18}
                />
                <circle
                  cx={currentResult.targetX}
                  cy={currentResult.targetY}
                  r={7.5 * invSqrtZoom}
                  fill="#059669"
                  stroke="#ffffff"
                  strokeWidth={2.4 * invSqrtZoom}
                  filter="url(#game-pin-shadow)"
                />
                <circle
                  cx={currentResult.targetX}
                  cy={currentResult.targetY}
                  r={2.5 * invSqrtZoom}
                  fill="#ffffff"
                />
              </g>

              {/* Actual Town Name Pill */}
              <g filter="url(#game-pin-shadow)">
                <rect
                  x={townLabelX - townPillW / 2}
                  y={townLabelY - townPillH / 2}
                  width={townPillW}
                  height={townPillH}
                  rx={6 * invSqrtZoom}
                  fill="#065f46"
                />
                <text
                  x={townLabelX}
                  y={townLabelY}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#ffffff"
                  fontSize={10.5 * invSqrtZoom}
                  fontWeight={700}
                >
                  {townLabel}
                </text>
              </g>
            </g>
          );
        })()}

        {/* Full-Game Summary Overlay (all 10 rounds) */}
        {phase === "finished" && summaryVisibleResults.length > 0 && (
          <g className="pointer-events-none">
            {summaryVisibleResults.map((res) => {
              const isHighlighted = highlightedRound === res.roundNumber;
              const isDimmed =
                highlightedRound !== null && !isHighlighted;
              const feedback = getAccuracyFeedback(res.distanceKm);
              const lineColor = getToneStroke(feedback.tone);
              const pos = projectSloveniaCoords(
                res.town.latitude,
                res.town.longitude
              );

              return (
                <g
                  key={res.roundNumber}
                  opacity={isDimmed ? 0.2 : 1}
                  className="transition-opacity duration-150"
                >
                  <line
                    x1={res.guessX}
                    y1={res.guessY}
                    x2={pos.x}
                    y2={pos.y}
                    stroke={lineColor}
                    strokeWidth={(isHighlighted ? 3.2 : 2) * invSqrtZoom}
                    strokeDasharray={`${5 * invSqrtZoom} ${3.5 * invSqrtZoom}`}
                    strokeLinecap="round"
                  />
                  {/* User click dot */}
                  <circle
                    cx={res.guessX}
                    cy={res.guessY}
                    r={(isHighlighted ? 5.5 : 4.2) * invSqrtZoom}
                    fill="#1d4ed8"
                    stroke="#ffffff"
                    strokeWidth={1.6 * invSqrtZoom}
                  />
                  {/* Actual town numbered circle */}
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={(isHighlighted ? 9.5 : 7.5) * invSqrtZoom}
                    fill={isHighlighted ? "#059669" : "#0f172a"}
                    stroke="#ffffff"
                    strokeWidth={1.8 * invSqrtZoom}
                    filter="url(#game-pin-shadow)"
                  />
                  <text
                    x={pos.x}
                    y={pos.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#ffffff"
                    fontSize={(isHighlighted ? 9.5 : 8) * invSqrtZoom}
                    fontWeight={700}
                    fontFamily="var(--font-mono)"
                  >
                    {res.roundNumber}
                  </text>

                  {/* Show name pill when highlighted */}
                  {isHighlighted && (() => {
                    const label = `${res.town.name} (${formatKm(res.distanceKm)})`;
                    const w = Math.max(92, label.length * 6.4 + 18) * invSqrtZoom;
                    const h = 21 * invSqrtZoom;
                    const lx = clampLabelX(pos.x, w / 2);
                    const ly = clampLabelY(pos.y - 20 * invSqrtZoom);
                    return (
                      <g filter="url(#game-pin-shadow)">
                        <rect
                          x={lx - w / 2}
                          y={ly - h / 2}
                          width={w}
                          height={h}
                          rx={6 * invSqrtZoom}
                          fill="#065f46"
                        />
                        <text
                          x={lx}
                          y={ly}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fill="#ffffff"
                          fontSize={10 * invSqrtZoom}
                          fontWeight={700}
                        >
                          {label}
                        </text>
                      </g>
                    );
                  })()}
                </g>
              );
            })}
          </g>
        )}
      </svg>

      {/* Mobile helper legend */}
      <div className="mt-2 flex items-center justify-center gap-3 text-[11px] font-medium text-stone-600 sm:hidden">
        {phase === "guessing" ? (
          <span>Tapni na zemljevid za svoj ugib</span>
        ) : phase === "revealed" ? (
          <>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-blue-700" />
              Tvoj klik
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
              Dejanski kraj
            </span>
          </>
        ) : phase === "finished" ? (
          <span>Prikaz vseh {allResults.length} ugibov</span>
        ) : null}
      </div>
    </div>
  );
}
