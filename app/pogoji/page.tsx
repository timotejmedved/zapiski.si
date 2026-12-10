import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Pogoji uporabe",
};

export default function PogojiPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <article className="rounded-2xl border border-stone-200/90 bg-white p-6 sm:p-10">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Pogoji uporabe
        </h1>
        <p className="mt-2 font-mono text-xs text-stone-400">
          Zadnja posodobitev: 2026
        </p>

        <div className="mt-6 space-y-5 text-sm leading-relaxed text-stone-700">
          <section>
            <h2 className="text-base font-bold text-slate-900">
              1. Namen platforme
            </h2>
            <p className="mt-1.5">
              Zapiski.si je odprta spletna platforma za medsebojno izmenjavo
              lastnih študijskih in srednješolskih zapiskov, povzetkov ter
              učnih gradiv. Uporaba knjižnice je brezplačna in brez oglasov.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">
              2. Avtorske pravice in odgovornost za naložena gradiva
            </h2>
            <p className="mt-1.5">
              Uporabnik sme naložiti izključno gradiva, katerih avtor je sam ali
              za katera ima dovoljenje za objavo. Prepovedano je nalaganje
              skeniranih učbenikov, zaščitenih izpitnih pol brez dovoljenja in
              vsebin, ki kršijo avtorske pravice ali zasebnost tretjih oseb.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">
              3. Postopek odstranitve (Notice & Takedown)
            </h2>
            <p className="mt-1.5">
              Če menite, da objavljeno gradivo krši vaše pravice, nam to
              sporočite preko obrazca{" "}
              <Link
                href="/prijava-krsitve"
                className="font-semibold text-blue-700 underline"
              >
                Prijava kršitve
              </Link>
              . Upravičene zahtevke obravnavamo prednostno in sporno vsebino
              odstranimo.
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
