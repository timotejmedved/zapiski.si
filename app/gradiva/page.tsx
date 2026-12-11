import { Suspense } from "react";
import type { Metadata } from "next";
import { CatalogView } from "@/components/catalog/catalog-view";
import { JsonLd } from "@/components/seo/json-ld";
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildWebPageJsonLd,
} from "@/lib/seo";

const PAGE_TITLE = "Gradiva in zapiski";
const PAGE_DESCRIPTION =
  "Išči in filtriraj brezplačne zapiske, povzetke za maturo, kolokvije in stare izpite slovenskih srednjih šol ter fakultet.";

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/gradiva",
  keywords: [
    "zapiski",
    "gradiva",
    "povzetki",
    "stari izpiti",
    "matura",
    "kolokviji",
    "seminarske naloge",
    "slovenske šole",
    "fakultete",
  ],
});

export default function GradivaPage() {
  return (
    <>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            name: PAGE_TITLE,
            description: PAGE_DESCRIPTION,
            path: "/gradiva",
            type: "CollectionPage",
          }),
          buildBreadcrumbJsonLd([
            { name: "Domov", path: "/" },
            { name: "Gradiva", path: "/gradiva" },
          ]),
        ]}
      />
      <Suspense
        fallback={
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
            <div className="h-10 w-56 animate-pulse rounded-lg bg-stone-200" />
            <div className="mt-6 h-36 animate-pulse rounded-2xl bg-white" />
          </div>
        }
      >
        <CatalogView />
      </Suspense>
    </>
  );
}
