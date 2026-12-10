"use client";

import {
  BookOpen,
  Calculator,
  Code2,
  Flame,
  GraduationCap,
  HelpCircle,
  MessageSquare,
  School,
  Search,
  Sparkles,
} from "lucide-react";
import { getCommunityAccent } from "@/lib/forum-constants";

export const COMMUNITY_ICON_OPTIONS = [
  { id: "graduation", label: "Matura / diploma" },
  { id: "school", label: "Šola / fakulteta" },
  { id: "code", label: "Programiranje" },
  { id: "calculator", label: "Matematika" },
  { id: "search", label: "Iskanje" },
  { id: "sparkles", label: "Produktivnost" },
  { id: "book", label: "Knjige / snov" },
  { id: "flame", label: "Vroče teme" },
  { id: "message", label: "Splosno" },
] as const;

export const COMMUNITY_COLOR_OPTIONS = [
  { id: "blue", label: "Modra" },
  { id: "violet", label: "Vijolična" },
  { id: "emerald", label: "Zelena" },
  { id: "amber", label: "Jantarna" },
  { id: "orange", label: "Oranžna" },
  { id: "teal", label: "Turkizna" },
  { id: "rose", label: "Rožnata" },
] as const;

interface CommunityIconProps {
  icon: string;
  accentColor: string;
  size?: "xs" | "sm" | "md" | "lg";
}

export function CommunityIcon({
  icon,
  accentColor,
  size = "sm",
}: CommunityIconProps) {
  const accent = getCommunityAccent(accentColor);

  const boxSizes = {
    xs: "h-5 w-5 rounded-md",
    sm: "h-7 w-7 rounded-lg",
    md: "h-9 w-9 rounded-xl",
    lg: "h-14 w-14 rounded-2xl",
  };

  const iconSizes = {
    xs: "h-3 w-3",
    sm: "h-3.5 w-3.5",
    md: "h-4.5 w-4.5",
    lg: "h-7 w-7",
  };

  const iconClass = iconSizes[size];

  const renderGlyph = () => {
    switch (icon) {
      case "graduation":
        return <GraduationCap className={iconClass} />;
      case "school":
        return <School className={iconClass} />;
      case "code":
        return <Code2 className={iconClass} />;
      case "calculator":
        return <Calculator className={iconClass} />;
      case "search":
        return <Search className={iconClass} />;
      case "sparkles":
        return <Sparkles className={iconClass} />;
      case "book":
        return <BookOpen className={iconClass} />;
      case "flame":
        return <Flame className={iconClass} />;
      case "help":
        return <HelpCircle className={iconClass} />;
      default:
        return <MessageSquare className={iconClass} />;
    }
  };

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center ${boxSizes[size]} ${accent.badge}`}
    >
      {renderGlyph()}
    </span>
  );
}
