import { Suspense } from "react";
import type { Metadata } from "next";
import { ForumPostDetailView } from "@/components/forum/forum-post-detail-view";
import { JsonLd } from "@/components/seo/json-ld";
import { FORUM_FLAIR_LABELS } from "@/lib/forum-constants";
import {
  buildBreadcrumbJsonLd,
  buildForumPostJsonLd,
  buildPageMetadata,
} from "@/lib/seo";
import { getForumPostForSeo } from "@/lib/seo-data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const result = await getForumPostForSeo(slug);

  if (!result) {
    return buildPageMetadata({
      title: "Objava ni najdena",
      description:
        "Iskana objava na forumu Zapiski.si ne obstaja ali je bila odstranjena.",
      path: `/forum/objava/${slug}`,
      noIndex: true,
      hasOwnOgImage: true,
    });
  }

  const { post } = result;
  const flairLabel = FORUM_FLAIR_LABELS[post.flair];

  return buildPageMetadata({
    title: `${post.title} — z/${post.communitySlug}`,
    description:
      post.body ||
      `${flairLabel} v skupnosti z/${post.communitySlug} (${post.communityName}) na forumu Zapiski.si.`,
    path: `/forum/objava/${post.slug}`,
    type: "article",
    publishedTime: new Date(post.createdAt).toISOString(),
    authors: [post.authorName],
    section: `z/${post.communitySlug}`,
    tags: [
      flairLabel,
      post.communityName,
      `z/${post.communitySlug}`,
      ...(post.institutionShortName ? [post.institutionShortName] : []),
    ],
    keywords: [
      post.title,
      post.communityName,
      flairLabel,
      ...(post.institutionShortName ? [post.institutionShortName] : []),
      "forum",
      "Zapiski.si",
    ],
    hasOwnOgImage: true,
  });
}

async function ForumPostContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const result = await getForumPostForSeo(slug);

  return (
    <>
      {result ? (
        <JsonLd
          data={[
            buildForumPostJsonLd(result.post, result.comments),
            buildBreadcrumbJsonLd([
              { name: "Domov", path: "/" },
              { name: "Forum", path: "/forum" },
              {
                name: `z/${result.post.communitySlug}`,
                path: `/forum/z/${result.post.communitySlug}`,
              },
              {
                name: result.post.title,
                path: `/forum/objava/${result.post.slug}`,
              },
            ]),
          ]}
        />
      ) : null}
      <ForumPostDetailView slug={slug} />
    </>
  );
}

export default function ForumPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1340px] px-4 py-8 sm:px-6">
          <div className="h-96 animate-pulse rounded-2xl bg-white" />
        </div>
      }
    >
      <ForumPostContent params={params} />
    </Suspense>
  );
}
