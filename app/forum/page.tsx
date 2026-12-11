import { Suspense } from "react";
import type { Metadata } from "next";
import { ForumFeedView } from "@/components/forum/forum-feed-view";
import { JsonLd } from "@/components/seo/json-ld";
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildWebPageJsonLd,
} from "@/lib/seo";

const PAGE_TITLE = "Forum skupnosti";
const PAGE_DESCRIPTION =
  "Študentski in dijaški forum Zapiski.si — skupnosti za maturo, fakultete, programiranje, matematiko, učne navade in iskanje zapiskov.";

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/forum",
  keywords: [
    "študentski forum",
    "dijaški forum",
    "matura forum",
    "fakultete Slovenija",
    "iščem zapiske",
    "pomoč pri nalogah",
    "Zapiski.si forum",
  ],
});

export default function ForumPage() {
  return (
    <>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            name: PAGE_TITLE,
            description: PAGE_DESCRIPTION,
            path: "/forum",
            type: "CollectionPage",
          }),
          buildBreadcrumbJsonLd([
            { name: "Domov", path: "/" },
            { name: "Forum", path: "/forum" },
          ]),
        ]}
      />
      <Suspense
        fallback={
          <div className="mx-auto max-w-[1340px] px-4 py-8 sm:px-6">
            <div className="h-96 animate-pulse rounded-2xl bg-white" />
          </div>
        }
      >
        <ForumFeedView />
      </Suspense>
    </>
  );
}
