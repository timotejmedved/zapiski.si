import type { Metadata } from "next";
import { SignIn } from "@clerk/nextjs";
import { Suspense } from "react";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Prijava",
  description:
    "Prijavi se v svoj račun na Zapiski.si za prenos zapiskov, shranjevanje gradiv in sodelovanje na forumu.",
  path: "/sign-in",
  noIndex: true,
});

export default function SignInPage() {
  return (
    <div className="flex min-h-[calc(100vh-10rem)] items-center justify-center px-4 py-12">
      <Suspense>
        <SignIn />
      </Suspense>
    </div>
  );
}
