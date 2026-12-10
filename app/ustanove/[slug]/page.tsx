import { Suspense } from "react";
import { InstitutionDetailView } from "@/components/institutions/institution-detail-view";

async function InstitutionContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <InstitutionDetailView slug={slug} />;
}

export default function InstitutionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="h-32 animate-pulse rounded-2xl bg-white" />
        </div>
      }
    >
      <InstitutionContent params={params} />
    </Suspense>
  );
}
