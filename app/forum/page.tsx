import { Suspense } from "react";
import type { Metadata } from "next";
import { ForumFeedView } from "@/components/forum/forum-feed-view";

export const metadata: Metadata = {
  title: "Forum skupnosti",
  description:
    "Študentski in dijaški forum Zapiski.si — skupnosti za maturo, fakultete, programiranje, matematiko in iskanje zapiskov.",
};

export default function ForumPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1340px] px-4 py-8 sm:px-6">
          <div className="h-96 animate-pulse rounded-2xl bg-white" />
        </div>
      }
    >
      <ForumFeedView />
    </Suspense>
  );
}
