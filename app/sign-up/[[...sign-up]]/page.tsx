import type { Metadata } from "next";
import { SignUp } from "@clerk/nextjs";
import { Suspense } from "react";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Registracija",
  description:
    "Ustvari brezplačen račun na Zapiski.si za dostop do vseh zapiskov, starih izpitov in foruma.",
  path: "/sign-up",
  noIndex: true,
});

export default function SignUpPage() {
  return (
    <div className="flex min-h-[calc(100vh-10rem)] items-center justify-center px-4 py-12">
      <Suspense>
        <SignUp />
      </Suspense>
    </div>
  );
}
