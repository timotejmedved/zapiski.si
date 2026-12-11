import {
  OG_IMAGE_CONTENT_TYPE,
  OG_IMAGE_SIZE,
  type OgAccent,
  renderBrandedOgImage,
} from "@/lib/og-image";
import { getForumCommunityForSeo } from "@/lib/seo-data";

export const alt = "Skupnost na forumu Zapiski.si";
export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;

function mapCommunityAccent(color?: string): OgAccent {
  if (
    color === "blue" ||
    color === "violet" ||
    color === "emerald" ||
    color === "amber" ||
    color === "rose"
  ) {
    return color;
  }
  if (color === "orange") return "amber";
  if (color === "teal") return "emerald";
  return "blue";
}

export default async function Image({
  params,
}: {
  params: Promise<{ community: string }>;
}) {
  const { community: slug } = await params;
  const community = await getForumCommunityForSeo(slug);

  if (!community) {
    return renderBrandedOgImage({
      badge: "Forum skupnosti",
      title: "Študentski in dijaški forum Zapiski.si",
      subtitle:
        "Vprašanja, razprave, pomoč pri nalogah in iskanje zapiskov za slovenske šole in fakultete.",
      pills: ["Forum", "Skupnosti"],
      accent: "blue",
    });
  }

  return renderBrandedOgImage({
    badge: `z/${community.slug}`,
    title: community.name,
    subtitle: community.description,
    pills: [
      "Forum Zapiski.si",
      `${community.membersCount} članov`,
    ],
    accent: mapCommunityAccent(community.accentColor),
    footerRight: `zapiski.si/forum/z/${community.slug}`,
  });
}
