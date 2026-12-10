import { Suspense } from "react";
import type { Metadata } from "next";
import { CatalogView } from "@/components/catalog/catalog-view";

export const metadata: Metadata = {
  title: "Gradiva in zapiski",
  description:
    "Išči in filtriraj brezplačne zapiske, povzetke za maturo in stare izpite slovenskih srednjih šol ter fakultet.",
};

export default function GradivaPage() {
  return (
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
  );
}
