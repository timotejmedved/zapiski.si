import { Suspense } from "react";
import { auth } from "@clerk/nextjs/server";
import { NoteDetailView } from "@/components/notes/note-detail-view";

async function NoteDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await auth.protect();
  const { slug } = await params;
  return <NoteDetailView slug={slug} />;
}

export default function NoteDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="h-96 animate-pulse rounded-2xl bg-white" />
        </div>
      }
    >
      <NoteDetailContent params={params} />
    </Suspense>
  );
}
