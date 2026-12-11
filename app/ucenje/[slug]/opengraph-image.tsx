import { getLessonBySlug } from "@/lib/learning";
import {
  OG_IMAGE_CONTENT_TYPE,
  OG_IMAGE_SIZE,
  renderBrandedOgImage,
} from "@/lib/og-image";

export const alt = "Interaktivna lekcija na Zapiski.si";
export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const lesson = getLessonBySlug(slug);

  if (!lesson || !lesson.available) {
    return renderBrandedOgImage({
      badge: "Interaktivno učenje",
      title: "Vizualne lekcije korak za korakom",
      subtitle:
        "Osvoji matematiko, verjetnost in računalništvo brezplačno na Zapiski.si.",
      pills: ["Matematika", "Verjetnost", "Računalništvo"],
      accent: "violet",
    });
  }

  return renderBrandedOgImage({
    badge: `Interaktivno učenje · ${lesson.categoryLabel}`,
    title: lesson.title,
    subtitle: lesson.description,
    pills: [
      lesson.difficultyLabel,
      `${lesson.estimatedMinutes} min`,
      `${lesson.stepsCount} korakov`,
    ],
    accent: lesson.accent,
    footerRight: "zapiski.si/ucenje",
  });
}
