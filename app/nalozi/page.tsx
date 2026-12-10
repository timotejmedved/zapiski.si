import { Suspense } from "react";
import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { UploadView } from "@/components/upload/upload-view";

export const metadata: Metadata = {
  title: "Naloži zapiske",
  description:
    "Naloži in deli svoje srednješolske ali študentske zapiske, povzetke in stare izpite z drugimi.",
};

async function ProtectedUploadContent() {
  await auth.protect();
  return <UploadView />;
}

export default function NaloziPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
          <div className="h-96 animate-pulse rounded-2xl bg-white" />
        </div>
      }
    >
      <ProtectedUploadContent />
    </Suspense>
  );
}
