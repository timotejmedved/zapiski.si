import { Suspense } from "react";
import { ForumPostDetailView } from "@/components/forum/forum-post-detail-view";

async function ForumPostContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ForumPostDetailView slug={slug} />;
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
