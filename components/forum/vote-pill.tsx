"use client";

import { ArrowBigDown, ArrowBigUp } from "lucide-react";
import { formatScore } from "@/lib/forum-constants";
import type { VoteDirection } from "@/lib/types";

interface VotePillProps {
  score: number;
  userVote?: VoteDirection;
  onVote: (value: VoteDirection) => void;
  orientation?: "horizontal" | "vertical";
  size?: "sm" | "md";
}

export function VotePill({
  score,
  userVote,
  onVote,
  orientation = "horizontal",
  size = "md",
}: VotePillProps) {
  const isUp = userVote === 1;
  const isDown = userVote === -1;

  const iconSize = size === "sm" ? "h-4 w-4" : "h-4.5 w-4.5";

  const scoreColor = isUp
    ? "text-orange-600"
    : isDown
      ? "text-indigo-600"
      : "text-slate-800";

  if (orientation === "vertical") {
    return (
      <div className="flex flex-col items-center gap-0.5 rounded-xl bg-stone-50/80 px-1 py-1.5 border border-stone-200/70">
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onVote(1);
          }}
          aria-label="Glasuj za"
          aria-pressed={isUp}
          className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg transition-colors ${
            isUp
              ? "bg-orange-100 text-orange-600"
              : "text-stone-500 hover:bg-orange-50 hover:text-orange-600"
          }`}
        >
          <ArrowBigUp
            className={iconSize}
            fill={isUp ? "currentColor" : "none"}
          />
        </button>
        <span
          className={`font-mono text-xs font-bold tabular-nums leading-none py-0.5 ${scoreColor}`}
        >
          {formatScore(score)}
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onVote(-1);
          }}
          aria-label="Glasuj proti"
          aria-pressed={isDown}
          className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg transition-colors ${
            isDown
              ? "bg-indigo-100 text-indigo-600"
              : "text-stone-500 hover:bg-indigo-50 hover:text-indigo-600"
          }`}
        >
          <ArrowBigDown
            className={iconSize}
            fill={isDown ? "currentColor" : "none"}
          />
        </button>
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center rounded-full border transition-colors ${
        isUp
          ? "border-orange-200 bg-orange-50/90"
          : isDown
            ? "border-indigo-200 bg-indigo-50/90"
            : "border-stone-200/90 bg-stone-100/70"
      } ${size === "sm" ? "h-8 gap-0.5 px-0.5 sm:h-7" : "h-9 gap-1 px-1 sm:h-8"}`}
    >
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onVote(1);
        }}
        aria-label="Glasuj za"
        aria-pressed={isUp}
        className={`flex cursor-pointer items-center justify-center rounded-full transition-colors ${
          size === "sm" ? "h-7 w-7 sm:h-6 sm:w-6" : "h-7.5 w-7.5 sm:h-6.5 sm:w-6.5"
        } ${
          isUp
            ? "text-orange-600"
            : "text-stone-500 hover:bg-orange-100/80 hover:text-orange-600"
        }`}
      >
        <ArrowBigUp
          className={iconSize}
          fill={isUp ? "currentColor" : "none"}
        />
      </button>
      <span
        className={`font-mono font-bold tabular-nums ${
          size === "sm" ? "px-0.5 text-[11px]" : "px-0.5 text-xs"
        } ${scoreColor}`}
      >
        {formatScore(score)}
      </span>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onVote(-1);
        }}
        aria-label="Glasuj proti"
        aria-pressed={isDown}
        className={`flex cursor-pointer items-center justify-center rounded-full transition-colors ${
          size === "sm" ? "h-7 w-7 sm:h-6 sm:w-6" : "h-7.5 w-7.5 sm:h-6.5 sm:w-6.5"
        } ${
          isDown
            ? "text-indigo-600"
            : "text-stone-500 hover:bg-indigo-100/80 hover:text-indigo-600"
        }`}
      >
        <ArrowBigDown
          className={iconSize}
          fill={isDown ? "currentColor" : "none"}
        />
      </button>
    </div>
  );
}
