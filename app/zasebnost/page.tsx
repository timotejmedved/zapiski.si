import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Politika zasebnosti",
};

export default function ZasebnostPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <article className="rounded-2xl border border-stone-200/90 bg-white p-6 sm:p-10">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Politika zasebnosti
        </h1>
        <p className="mt-2 font-mono text-xs text-stone-400">
          Zadnja posodobitev: 2026
        </p>

        <div className="mt-6 space-y-5 text-sm leading-relaxed text-stone-700">
          <section>
            <h2 className="text-base font-bold text-slate-900">
              1. Katere podatke zbiramo
            </h2>
            <p className="mt-1.5">
              Zbiramo le podatke, ki so nujni za delovanje platforme: ime ali
              vzdevek, e-poštni naslov ob ustvarjanju profila, opcijsko izbrano
              šolo ali fakulteto ter gradiva, komentarje in zaznamke, ki jih
              uporabnik sam ustvari.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">
              2. Brez prodaje podatkov in brez oglasnih sledilnikov
            </h2>
            <p className="mt-1.5">
              Vaših osebnih podatkov nikoli ne prodajamo tretjim osebam in na
              platformi ne uporabljamo oglasnih sledilnih piškotkov. Podatki so
              shranjeni v bazi Convex izključno za delovanje storitve Zapiski.si.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">
              3. Vaše pravice (GDPR)
            </h2>
            <p className="mt-1.5">
              Kadar koli lahko zahtevate vpogled, popravek ali izbris svojega
              profila in naloženih gradiv.
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
