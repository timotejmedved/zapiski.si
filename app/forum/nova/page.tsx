import { Suspense } from "react";
import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { CreatePostView } from "@/components/forum/create-post-view";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Nova objava na forumu",
  description:
    "Postavi vprašanje, deli nasvet ali poišči zapiske v skupnostih foruma Zapiski.si.",
  path: "/forum/nova",
  noIndex: true,
});

async function ProtectedNewForumPostContent() {
  await auth.protect();
  return <CreatePostView />;
}

export default function NewForumPostPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1340px] px-4 py-8 sm:px-6">
          <div className="h-96 animate-pulse rounded-2xl bg-white" />
        </div>
      }
    >
      <ProtectedNewForumPostContent />
    </Suspense>
  );
}
