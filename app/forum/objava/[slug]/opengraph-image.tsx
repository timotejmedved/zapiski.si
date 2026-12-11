import { FORUM_FLAIR_LABELS } from "@/lib/forum-constants";
import {
  OG_IMAGE_CONTENT_TYPE,
  OG_IMAGE_SIZE,
  type OgAccent,
  renderBrandedOgImage,
} from "@/lib/og-image";
import { getForumPostForSeo } from "@/lib/seo-data";
import type { ForumFlair } from "@/lib/types";

export const alt = "Objava na forumu Zapiski.si";
export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;

const FLAIR_ACCENT: Record<ForumFlair, OgAccent> = {
  vprasanje: "blue",
  razprava: "blue",
  iscem_zapiske: "amber",
  nasvet: "emerald",
  izpit: "rose",
  vir: "violet",
};

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const result = await getForumPostForSeo(slug);

  if (!result) {
    return renderBrandedOgImage({
      badge: "Forum Zapiski.si",
      title: "Razprava na forumu Zapiski.si",
      subtitle:
        "Študentska in dijaška skupnost za maturo, izpite, fakultete in iskanje zapiskov.",
      pills: ["Forum", "Zapiski.si"],
      accent: "blue",
    });
  }

  const { post } = result;
  const pills = [
    `z/${post.communitySlug}`,
    post.institutionShortName ? post.institutionShortName : `@${post.authorUsername}`,
    `${post.commentsCount} komentarjev`,
  ];

  return renderBrandedOgImage({
    badge: FORUM_FLAIR_LABELS[post.flair],
    title: post.title,
    subtitle: post.body || `Razprava v skupnosti z/${post.communitySlug}`,
    pills,
    accent: FLAIR_ACCENT[post.flair],
    footerRight: "zapiski.si/forum",
  });
}
