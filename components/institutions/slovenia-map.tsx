"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  GraduationCap,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  School,
  X,
} from "lucide-react";
import {
  SLOVENIA_MAP_BOUNDS,
  SLOVENIA_REGIONS,
  projectSloveniaCoords,
} from "@/lib/slovenia-map-data";
import type { EducationLevel, Institution } from "@/lib/types";

interface CityCluster {
  city: string;
  region: string;
  x: number;
  y: number;
  institutions: Institution[];
  highSchoolsCount: number;
  facultiesCount: number;
  notesCount: number;
}

interface SloveniaMapProps {
  institutions: Institution[];
  selectedType: EducationLevel | "all";
  selectedRegion: string | null;
  selectedCity: string | null;
  onSelectRegion: (region: string | null) => void;
  onSelectCity: (city: string | null) => void;
  compact?: boolean;
}

const MAJOR_CITY_LABELS = new Set([
  "Ljubljana",
  "Maribor",
  "Celje",
  "Kranj",
  "Koper",
  "Novo mesto",
  "Nova Gorica",
  "Murska Sobota",
  "Velenje",
  "Ptuj",
  "Slovenj Gradec",
  "Postojna",
  "Krško",
]);

function getRegionFill(count: number, isSelected: boolean, isHovered: boolean): string {
  if (isSelected) return "#dbeafe";
  if (isHovered) return "#eff6ff";
  if (count === 0) return "#f5f5f4";
  if (count >= 40) return "#e0e7ff";
  if (count >= 20) return "#e8eefc";
  if (count >= 10) return "#f0f4fd";
  return "#f8fafc";
}

function getMarkerRadius(count: number): number {
  if (count >= 60) return 16;
  if (count >= 25) return 13;
  if (count >= 12) return 11;
  if (count >= 6) return 9;
  if (count >= 3) return 7.5;
  return 6;
}

export function SloveniaMap({
  institutions,
  selectedType,
  selectedRegion,
  selectedCity,
  onSelectRegion,
  onSelectCity,
  compact = false,
}: SloveniaMapProps) {
  const [hoveredRegion, setHoveredRegion] = useState<string | null>(null);
  const [hoveredCity, setHoveredCity] = useState<CityCluster | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef<{
    x: number;
    y: number;
    panX: number;
    panY: number;
    moved: boolean;
  } | null>(null);
  const suppressClickRef = useRef(false);

  // Filter by education level for map rendering
  const visibleInstitutions = useMemo(() => {
    if (selectedType === "all") return institutions;
    return institutions.filter((inst) => inst.type === selectedType);
  }, [institutions, selectedType]);

  // Stats per region
  const regionStats = useMemo(() => {
    const map = new Map<
      string,
      { total: number; highSchools: number; faculties: number; notes: number }
    >();
    for (const r of SLOVENIA_REGIONS) {
      map.set(r.name, { total: 0, highSchools: 0, faculties: 0, notes: 0 });
    }
    for (const inst of visibleInstitutions) {
      if (!inst.region) continue;
      const entry = map.get(inst.region) ?? {
        total: 0,
        highSchools: 0,
        faculties: 0,
        notes: 0,
      };
      entry.total += 1;
      if (inst.type === "high_school") entry.highSchools += 1;
      else entry.faculties += 1;
      entry.notes += inst.notesCount ?? 0;
      map.set(inst.region, entry);
    }
    return map;
  }, [visibleInstitutions]);

  // Group geo-located institutions into city clusters
  const cityClusters = useMemo<CityCluster[]>(() => {
    const byCity = new Map<string, CityCluster>();
    for (const inst of visibleInstitutions) {
      if (
        typeof inst.latitude !== "number" ||
        typeof inst.longitude !== "number"
      ) {
        continue;
      }
      const existing = byCity.get(inst.city);
      if (existing) {
        existing.institutions.push(inst);
        if (inst.type === "high_school") existing.highSchoolsCount += 1;
        else existing.facultiesCount += 1;
        existing.notesCount += inst.notesCount ?? 0;
      } else {
        const { x, y } = projectSloveniaCoords(inst.latitude, inst.longitude);
        byCity.set(inst.city, {
          city: inst.city,
          region: inst.region ?? "Slovenija",
          x,
          y,
          institutions: [inst],
          highSchoolsCount: inst.type === "high_school" ? 1 : 0,
          facultiesCount: inst.type === "university" ? 1 : 0,
          notesCount: inst.notesCount ?? 0,
        });
      }
    }

    // Sort smallest first so larger hubs render cleanly on top
    return Array.from(byCity.values()).sort(
      (a, b) => a.institutions.length - b.institutions.length
    );
  }, [visibleInstitutions]);

  const topCities = useMemo(
    () =>
      [...cityClusters]
        .sort((a, b) => b.institutions.length - a.institutions.length)
        .slice(0, 10),
    [cityClusters]
  );

  // Institutions shown in the side inspector panel
  const inspectorInstitutions = useMemo(() => {
    let list = visibleInstitutions;
    if (selectedCity) {
      list = list.filter((i) => i.city === selectedCity);
    } else if (selectedRegion) {
      list = list.filter((i) => i.region === selectedRegion);
    } else {
      return [];
    }
    return [...list].sort(
      (a, b) =>
        (b.notesCount ?? 0) - (a.notesCount ?? 0) ||
        a.name.localeCompare(b.name, "sl")
    );
  }, [visibleInstitutions, selectedCity, selectedRegion]);

  // Dynamic viewBox for crisp vector zoom & pan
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
    onSelectCity(null);
    onSelectRegion(null);
  }

  function handlePointerDown(e: React.PointerEvent<SVGSVGElement>) {
    if (zoom <= 1) return;
    suppressClickRef.current = false;
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e: React.PointerEvent<SVGSVGElement>) {
    if (!dragStartRef.current) return;
    const distPx = Math.hypot(
      e.clientX - dragStartRef.current.x,
      e.clientY - dragStartRef.current.y
    );
    if (!dragStartRef.current.moved && distPx < 6) return;
    dragStartRef.current.moved = true;
    suppressClickRef.current = true;
    setDragging(true);
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = (SLOVENIA_MAP_BOUNDS.width / zoom) / rect.width;
    const scaleY = (SLOVENIA_MAP_BOUNDS.height / zoom) / rect.height;
    const dx = (e.clientX - dragStartRef.current.x) * scaleX;
    const dy = (e.clientY - dragStartRef.current.y) * scaleY;
    setPan({
      x: dragStartRef.current.panX + dx,
      y: dragStartRef.current.panY + dy,
    });
  }

  function handlePointerUp() {
    setDragging(false);
    dragStartRef.current = null;
  }

  function handleRegionClick(regionName: string) {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    if (selectedRegion === regionName && !selectedCity) {
      onSelectRegion(null);
    } else {
      onSelectCity(null);
      onSelectRegion(regionName);
    }
  }

  function handleCityClick(cluster: CityCluster) {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    if (selectedCity === cluster.city) {
      onSelectCity(null);
    } else {
      onSelectRegion(cluster.region);
      onSelectCity(cluster.city);
    }
  }

  const activeRegionStats = hoveredRegion
    ? regionStats.get(hoveredRegion)
    : selectedRegion
      ? regionStats.get(selectedRegion)
      : null;

  return (
    <div className="overflow-hidden rounded-3xl border border-stone-200/90 bg-white shadow-2xs">
      {/* Map Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-stone-200/80 bg-[#FAF9F6] px-4 py-3 sm:gap-3 sm:px-5 sm:py-3.5">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-blue-700 text-white">
            <MapPin className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-slate-900 sm:text-base">
              Interaktivni zemljevid slovenskih šol in fakultet
            </h2>
            <p className="text-xs text-stone-500">
              Klikni regijo ali mesto za filtriranje ustanov ({visibleInstitutions.length}{" "}
              ustanov v {cityClusters.length} krajih)
            </p>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-stone-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
            Srednje šole
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-blue-700" />
            Fakultete
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-blue-700 ring-2 ring-emerald-500 ring-offset-1" />
            Oboje
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Interactive SVG Map Canvas */}
        <div className="relative bg-paper-grid p-3 sm:p-5 lg:col-span-8">
          {/* Active Filter Breadcrumb Overlay */}
          {(selectedRegion || selectedCity) && (
            <div className="absolute left-3 top-3 right-14 z-10 flex flex-wrap items-center gap-1.5 sm:left-4 sm:top-4 sm:right-16">
              {selectedRegion && (
                <button
                  type="button"
                  onClick={() => {
                    onSelectCity(null);
                    onSelectRegion(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-white/95 px-3 py-1 text-xs font-semibold text-blue-800 shadow-xs backdrop-blur-xs hover:bg-blue-50"
                >
                  <span>Regija: {selectedRegion}</span>
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
              {selectedCity && (
                <button
                  type="button"
                  onClick={() => onSelectCity(null)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-slate-900 px-3 py-1 text-xs font-semibold text-white shadow-xs hover:bg-slate-800"
                >
                  <span>Kraj: {selectedCity}</span>
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}

          {/* Zoom Controls */}
          <div className="absolute right-3 top-3 z-10 flex flex-col gap-1 rounded-xl border border-stone-200 bg-white/95 p-1 shadow-xs backdrop-blur-xs sm:right-4 sm:top-4">
            <button
              type="button"
              onClick={handleZoomIn}
              aria-label="Približaj zemljevid"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-700 hover:bg-stone-100 sm:h-8 sm:w-8"
            >
              <Plus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleZoomOut}
              disabled={zoom <= 1}
              aria-label="Oddalji zemljevid"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-700 hover:bg-stone-100 disabled:opacity-40 sm:h-8 sm:w-8"
            >
              <Minus className="h-4 w-4" />
            </button>
            {(zoom > 1 || selectedRegion || selectedCity) && (
              <button
                type="button"
                onClick={handleResetView}
                aria-label="Ponastavi pogled"
                title="Ponastavi pogled"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-700 hover:bg-stone-100 sm:h-8 sm:w-8"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Hover Info Chip (bottom-left) */}
          <div className="pointer-events-none absolute bottom-4 left-4 z-10 max-w-xs">
            {hoveredCity ? (
              <div className="rounded-xl border border-stone-200 bg-white/95 px-3.5 py-2.5 shadow-sm backdrop-blur-xs">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-slate-900">
                    {hoveredCity.city}
                  </span>
                  <span className="text-[11px] text-stone-400">·</span>
                  <span className="text-[11px] font-medium text-stone-500">
                    {hoveredCity.region}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-3 text-[11px] font-medium text-stone-600">
                  {hoveredCity.highSchoolsCount > 0 && (
                    <span className="text-emerald-700">
                      {hoveredCity.highSchoolsCount} srednjih šol
                    </span>
                  )}
                  {hoveredCity.facultiesCount > 0 && (
                    <span className="text-blue-700">
                      {hoveredCity.facultiesCount} fakultet
                    </span>
                  )}
                </div>
              </div>
            ) : hoveredRegion && activeRegionStats ? (
              <div className="rounded-xl border border-stone-200 bg-white/95 px-3.5 py-2 shadow-sm backdrop-blur-xs">
                <div className="text-xs font-bold text-slate-900">
                  {hoveredRegion}
                </div>
                <div className="mt-0.5 text-[11px] text-stone-600">
                  {activeRegionStats.highSchools} srednjih šol ·{" "}
                  {activeRegionStats.faculties} fakultet
                </div>
              </div>
            ) : (
              <div className="hidden rounded-xl border border-stone-200/80 bg-white/85 px-3 py-1.5 text-[11px] text-stone-500 backdrop-blur-xs sm:block">
                {zoom > 1
                  ? "Povleci zemljevid za premik · Klikni mesto za podrobnosti"
                  : "Premakni miško čez regijo ali mesto · Klikni za filter"}
              </div>
            )}
          </div>

          <svg
            viewBox={viewBox}
            role="img"
            aria-label="Interaktivni zemljevid Slovenije s srednjimi šolami in fakultetami"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onPointerLeave={() => {
              handlePointerUp();
              setHoveredRegion(null);
              setHoveredCity(null);
            }}
            className={`w-full select-none ${
              compact ? "max-h-[420px]" : "max-h-[520px]"
            } ${zoom > 1 ? `touch-none ${dragging ? "cursor-grabbing" : "cursor-grab"}` : "touch-pan-y"}`}
          >
            {/* 12 Statistical Regions */}
            <g>
              {SLOVENIA_REGIONS.map((region) => {
                const stats = regionStats.get(region.name);
                const count = stats?.total ?? 0;
                const isSelected = selectedRegion === region.name;
                const isHovered = hoveredRegion === region.name;
                return (
                  <path
                    key={region.id}
                    d={region.path}
                    fill={getRegionFill(count, isSelected, isHovered)}
                    stroke={
                      isSelected
                        ? "#1d4ed8"
                        : isHovered
                          ? "#60a5fa"
                          : "#cbd5e1"
                    }
                    strokeWidth={isSelected ? 2 / zoom : 1.1 / zoom}
                    strokeLinejoin="round"
                    className="cursor-pointer transition-colors duration-150"
                    onMouseEnter={() => setHoveredRegion(region.name)}
                    onMouseLeave={() =>
                      setHoveredRegion((cur) =>
                        cur === region.name ? null : cur
                      )
                    }
                    onClick={() => handleRegionClick(region.name)}
                  />
                );
              })}
            </g>

            {/* Subtle Region Name Labels */}
            <g className="pointer-events-none">
              {SLOVENIA_REGIONS.map((region) => {
                const isSelected = selectedRegion === region.name;
                return (
                  <text
                    key={`label-${region.id}`}
                    x={region.labelX}
                    y={region.labelY}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={9.5 / Math.sqrt(zoom)}
                    fontWeight={isSelected ? 700 : 600}
                    fill={isSelected ? "#1e3a8a" : "#94a3b8"}
                    letterSpacing="0.03em"
                    className="uppercase"
                  >
                    {region.name === "Jugovzhodna Slovenija"
                      ? "JV Slovenija"
                      : region.name === "Primorsko-notranjska"
                        ? "Notranjska"
                        : region.name}
                  </text>
                );
              })}
            </g>

            {/* City Markers */}
            <g>
              {cityClusters.map((cluster) => {
                const count = cluster.institutions.length;
                const r = getMarkerRadius(count) / Math.sqrt(zoom);
                const isSelected = selectedCity === cluster.city;
                const isHovered = hoveredCity?.city === cluster.city;
                const isInDimmedRegion =
                  selectedRegion !== null &&
                  cluster.region !== selectedRegion;

                const hasHS = cluster.highSchoolsCount > 0;
                const hasUni = cluster.facultiesCount > 0;
                const fill =
                  hasUni && hasHS
                    ? "#1d4ed8"
                    : hasUni
                      ? "#2563eb"
                      : "#059669";
                const ringColor =
                  hasUni && hasHS ? "#10b981" : "#ffffff";

                const showCityLabel =
                  isSelected ||
                  isHovered ||
                  zoom >= 1.8 ||
                  MAJOR_CITY_LABELS.has(cluster.city);

                return (
                  <g
                    key={cluster.city}
                    transform={`translate(${cluster.x}, ${cluster.y})`}
                    opacity={isInDimmedRegion && !isSelected ? 0.35 : 1}
                    className="cursor-pointer"
                    onMouseEnter={() => {
                      setHoveredCity(cluster);
                      setHoveredRegion(cluster.region);
                    }}
                    onMouseLeave={() => setHoveredCity(null)}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCityClick(cluster);
                    }}
                  >
                    {/* Pulse ring on active/hover */}
                    {(isSelected || isHovered) && (
                      <circle
                        r={r + 5 / Math.sqrt(zoom)}
                        fill={fill}
                        opacity={0.22}
                      />
                    )}

                    {/* Outer border ring (green accent when city has both types) */}
                    <circle
                      r={r}
                      fill={fill}
                      stroke={isSelected ? "#0f172a" : ringColor}
                      strokeWidth={(isSelected ? 2.5 : hasUni && hasHS ? 2.2 : 1.6) / Math.sqrt(zoom)}
                    />

                    {/* Count inside larger hubs */}
                    {count >= 3 && (
                      <text
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize={Math.max(8, r * 0.85)}
                        fontWeight={700}
                        fill="#ffffff"
                        className="pointer-events-none font-mono"
                      >
                        {count}
                      </text>
                    )}

                    {/* City label */}
                    {showCityLabel && (
                      <text
                        y={r + 10 / Math.sqrt(zoom)}
                        textAnchor="middle"
                        fontSize={(isSelected || isHovered ? 10.5 : 9) / Math.sqrt(zoom)}
                        fontWeight={isSelected || isHovered ? 700 : 600}
                        fill={isSelected ? "#0f172a" : "#334155"}
                        stroke="#ffffff"
                        strokeWidth={2.5 / Math.sqrt(zoom)}
                        paintOrder="stroke"
                        className="pointer-events-none"
                      >
                        {cluster.city}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          </svg>
        </div>

        {/* Right Side Interactive Inspector Panel */}
        <div className="flex flex-col border-t border-stone-200/80 bg-white lg:col-span-4 lg:border-l lg:border-t-0">
          {selectedCity || selectedRegion ? (
            <>
              <div className="flex items-start justify-between gap-2 border-b border-stone-100 px-5 py-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-700">
                    {selectedCity ? selectedRegion ?? "Izbran kraj" : "Izbrana regija"}
                  </span>
                  <h3 className="mt-0.5 text-lg font-extrabold text-slate-900">
                    {selectedCity ?? selectedRegion}
                  </h3>
                  <p className="mt-0.5 text-xs text-stone-500">
                    {inspectorInstitutions.filter((i) => i.type === "high_school").length}{" "}
                    srednjih šol ·{" "}
                    {inspectorInstitutions.filter((i) => i.type === "university").length}{" "}
                    fakultet
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (selectedCity) {
                      onSelectCity(null);
                    } else {
                      onSelectRegion(null);
                    }
                  }}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 text-stone-500 hover:bg-stone-50 hover:text-slate-900"
                  aria-label="Zapri izbor"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="max-h-[380px] flex-1 divide-y divide-stone-100 overflow-y-auto px-3 py-2 lg:max-h-[430px]">
                {inspectorInstitutions.length === 0 ? (
                  <div className="px-3 py-8 text-center text-xs text-stone-500">
                    V tem izboru ni ustanov za trenutno izbrani filter.
                  </div>
                ) : (
                  inspectorInstitutions.map((inst) => (
                    <Link
                      key={inst.id}
                      href={`/ustanove/${inst.slug}`}
                      className="group flex items-start justify-between gap-2.5 rounded-xl px-2.5 py-2.5 transition-colors hover:bg-stone-50"
                    >
                      <div className="flex min-w-0 items-start gap-2.5">
                        <span
                          className={`mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                            inst.type === "university"
                              ? "bg-blue-50 text-blue-700"
                              : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {inst.type === "university" ? (
                            <GraduationCap className="h-3.5 w-3.5" />
                          ) : (
                            <School className="h-3.5 w-3.5" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold leading-snug text-slate-900 group-hover:text-blue-700">
                            {inst.name}
                          </p>
                          <p className="mt-0.5 truncate text-[11px] text-stone-500">
                            {inst.parentName ? `${inst.parentName} · ` : ""}
                            {inst.city}
                          </p>
                        </div>
                      </div>
                      <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-stone-300 transition-colors group-hover:text-blue-700" />
                    </Link>
                  ))
                )}
              </div>
            </>
          ) : (
            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-2.5 py-1 text-[11px] font-semibold text-stone-700">
                  <Building2 className="h-3.5 w-3.5 text-blue-700" />
                  12 slovenskih regij
                </div>
                <h3 className="mt-2.5 text-base font-extrabold text-slate-900">
                  Izberi kraj ali regijo na zemljevidu
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-stone-500">
                  Klikni katerokoli regijo ali mesto za takojšen pregled vseh
                  srednjih šol, gimnazij in fakultet na tistem območju.
                </p>

                {/* Quick Top Cities */}
                <div className="mt-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                    Največja študijska in šolska središča
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {topCities.map((c) => (
                      <button
                        key={c.city}
                        type="button"
                        onClick={() => handleCityClick(c)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800 sm:px-2.5 sm:py-1"
                      >
                        <span>{c.city}</span>
                        <span className="font-mono text-[10px] text-stone-500">
                          {c.institutions.length}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* All 12 Regions Quick List */}
                <div className="mt-5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                    Statistične regije
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-1.5">
                    {SLOVENIA_REGIONS.map((region) => {
                      const count = regionStats.get(region.name)?.total ?? 0;
                      return (
                        <button
                          key={region.id}
                          type="button"
                          onMouseEnter={() => setHoveredRegion(region.name)}
                          onMouseLeave={() => setHoveredRegion(null)}
                          onClick={() => handleRegionClick(region.name)}
                          className="flex items-center justify-between rounded-lg border border-stone-200/80 px-2.5 py-2 text-left text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50/70 hover:text-blue-800 sm:py-1.5"
                        >
                          <span className="truncate">{region.name}</span>
                          <span className="ml-1 font-mono text-[11px] text-stone-400">
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
