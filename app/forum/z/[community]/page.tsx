import { Suspense } from "react";
import { ForumFeedView } from "@/components/forum/forum-feed-view";

async function CommunityContent({
  params,
}: {
  params: Promise<{ community: string }>;
}) {
  const { community } = await params;
  return <ForumFeedView communitySlug={community} />;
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
