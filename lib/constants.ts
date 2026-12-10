import type { EducationLevel, NoteCategory, ReportReason } from "./types";

export const LEVEL_LABELS: Record<EducationLevel, string> = {
  high_school: "Srednja šola",
  university: "Fakulteta",
};

export const CATEGORY_LABELS: Record<NoteCategory, string> = {
  notes: "Zapiski",
  summary: "Povzetek",
  exam: "Stari izpiti in testi",
  matura: "Matura",
  seminar: "Seminarska naloga",
};

export const CATEGORY_BADGE_STYLES: Record<NoteCategory, string> = {
  notes: "bg-blue-50 text-blue-700 border-blue-200/80",
  summary: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  exam: "bg-amber-50 text-amber-800 border-amber-200/80",
  matura: "bg-violet-50 text-violet-700 border-violet-200/80",
  seminar: "bg-rose-50 text-rose-700 border-rose-200/80",
};

export const YEAR_LEVEL_OPTIONS: Record<EducationLevel, string[]> = {
  high_school: ["1. letnik", "2. letnik", "3. letnik", "4. letnik", "Matura"],
  university: [
    "1. letnik",
    "2. letnik",
    "3. letnik",
    "4. letnik",
    "Magisterij (2. stopnja)",
  ],
};

export const ACADEMIC_YEARS = [
  "2026/27",
  "2025/26",
  "2024/25",
  "2023/24",
  "Starejše",
];

export const REPORT_REASON_LABELS: Record<ReportReason, string> = {
  copyright: "Kršitev avtorskih pravic (zahteva za odstranitev)",
  inaccurate: "Napačna ali nepopolna vsebina",
  spam: "Neželena vsebina / oglas",
  inappropriate: "Neprimerna vsebina",
  other: "Drugo",
};

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatRelativeDate(timestamp: number): string {
  return new Intl.DateTimeFormat("sl-SI", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Europe/Ljubljana",
  }).format(new Date(timestamp));
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replaceAll("č", "c")
    .replaceAll("š", "s")
    .replaceAll("ž", "z")
    .replaceAll("ć", "c")
    .replaceAll("đ", "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
}
