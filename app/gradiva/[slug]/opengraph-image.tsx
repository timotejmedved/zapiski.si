import { CATEGORY_LABELS, LEVEL_LABELS } from "@/lib/constants";
import {
  OG_IMAGE_CONTENT_TYPE,
  OG_IMAGE_SIZE,
  type OgAccent,
  renderBrandedOgImage,
} from "@/lib/og-image";
import { getNoteForSeo } from "@/lib/seo-data";
import type { NoteCategory } from "@/lib/types";

export const alt = "Gradivo na Zapiski.si";
export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;

const CATEGORY_ACCENT: Record<NoteCategory, OgAccent> = {
  notes: "blue",
  summary: "emerald",
  exam: "amber",
  matura: "violet",
  seminar: "rose",
};

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const note = await getNoteForSeo(slug);

  if (!note) {
    return renderBrandedOgImage({
      badge: "Gradiva in zapiski",
      title: "Brezplačni zapiski in povzetki",
      subtitle:
        "Išči in prenesi zapiske, povzetke ter stare izpite slovenskih šol in fakultet.",
      pills: ["Zapiski.si", "Slovenija"],
      accent: "blue",
    });
  }

  return renderBrandedOgImage({
    badge: CATEGORY_LABELS[note.category],
    title: note.title,
    subtitle: note.description,
    pills: [
      note.institutionShortName || note.institutionName,
      note.subjectName,
      `${LEVEL_LABELS[note.level]} · ${note.yearLevel}`,
    ],
    accent: CATEGORY_ACCENT[note.category],
    footerRight: `zapiski.si/gradiva`,
  });
}
