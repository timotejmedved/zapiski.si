import Link from "next/link";
import { Home, WifiOff } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";
import { OfflineRetryButton } from "@/components/pwa/offline-retry-button";

export const metadata = buildPageMetadata({
  title: "Brez internetne povezave",
  description:
    "Trenutno nimate internetne povezave. Preverite povezavo in poskusite znova.",
  path: "/offline",
  noIndex: true,
});

export default function OfflinePage() {
  return (
    <section className="bg-paper-grid flex min-h-[calc(100dvh-10rem)] items-center justify-center px-4 py-16 sm:px-6">
      <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 text-center shadow-sm sm:p-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
          <WifiOff className="h-7 w-7" />
        </div>
        <h1 className="mt-5 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
          Brez internetne povezave
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-stone-600">
          Ta stran še ni bila shranjena za ogled brez povezave. Preverite Wi-Fi
          ali mobilne podatke in poskusite znova. Strani, ki ste jih pred kratkim
          že obiskali, ostanejo dosegljive tudi brez interneta.
        </p>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <OfflineRetryButton />
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-stone-50"
          >
            <Home className="h-4 w-4 text-stone-500" />
            Na začetno stran
          </Link>
        </div>
      </div>
    </section>
  );
}
