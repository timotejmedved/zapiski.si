import { LEVEL_LABELS } from "@/lib/constants";
import {
  OG_IMAGE_CONTENT_TYPE,
  OG_IMAGE_SIZE,
  renderBrandedOgImage,
} from "@/lib/og-image";
import { getInstitutionForSeo } from "@/lib/seo-data";

export const alt = "Šola ali fakulteta na Zapiski.si";
export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const institution = await getInstitutionForSeo(slug);

  if (!institution) {
    return renderBrandedOgImage({
      badge: "Šole in fakultete",
      title: "Slovenske srednje šole in fakultete",
      subtitle:
        "Brskaj po imeniku slovenskih gimnazij, srednjih šol in fakultet ter najdi zapiske in stare izpite.",
      pills: ["Imenik ustanov", "Slovenija"],
      accent: "blue",
    });
  }

  const pills = [
    institution.city,
    institution.region ? institution.region : null,
    institution.shortName !== institution.name ? institution.shortName : null,
  ].filter((v): v is string => Boolean(v));

  return renderBrandedOgImage({
    badge: LEVEL_LABELS[institution.type],
    title: institution.name,
    subtitle: `Brezplačni zapiski, povzetki, stari izpiti in študijski programi za ${institution.name}.`,
    pills: pills.length > 0 ? pills : [LEVEL_LABELS[institution.type]],
    accent: institution.type === "university" ? "blue" : "emerald",
    footerRight: "zapiski.si/ustanove",
  });
}
