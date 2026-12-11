import { Suspense } from "react";
import type { Metadata } from "next";
import { ForumFeedView } from "@/components/forum/forum-feed-view";
import { JsonLd } from "@/components/seo/json-ld";
import {
  buildBreadcrumbJsonLd,
  buildForumCommunityJsonLd,
  buildPageMetadata,
} from "@/lib/seo";
import { getForumCommunityForSeo } from "@/lib/seo-data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ community: string }>;
}): Promise<Metadata> {
  const { community: slug } = await params;
  const community = await getForumCommunityForSeo(slug);

  if (!community) {
    return buildPageMetadata({
      title: `z/${slug} — Forum skupnosti`,
      description:
        "Skupnost na študentskem in dijaškem forumu Zapiski.si za vprašanja, razprave in iskanje zapiskov.",
      path: `/forum/z/${slug}`,
      noIndex: true,
      hasOwnOgImage: true,
    });
  }

  return buildPageMetadata({
    title: `z/${community.slug} — ${community.name}`,
    description: community.description,
    path: `/forum/z/${community.slug}`,
    keywords: [
      `z/${community.slug}`,
      community.name,
      "forum",
      "Zapiski.si",
      "razprava",
      "vprašanja",
    ],
    hasOwnOgImage: true,
  });
}

async function CommunityContent({
  params,
}: {
  params: Promise<{ community: string }>;
}) {
  const { community: slug } = await params;
  const community = await getForumCommunityForSeo(slug);

  return (
    <>
      {community ? (
        <JsonLd
          data={[
            buildForumCommunityJsonLd(community),
            buildBreadcrumbJsonLd([
              { name: "Domov", path: "/" },
              { name: "Forum", path: "/forum" },
              {
                name: `z/${community.slug}`,
                path: `/forum/z/${community.slug}`,
              },
            ]),
          ]}
        />
      ) : null}
      <ForumFeedView communitySlug={slug} />
    </>
  );
}

export default function ForumCommunityPage({
  params,
}: {
  params: Promise<{ community: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1340px] px-4 py-8 sm:px-6">
          <div className="h-96 animate-pulse rounded-2xl bg-white" />
        </div>
      }
    >
      <CommunityContent params={params} />
    </Suspense>
  );
}
