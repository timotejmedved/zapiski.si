import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/seo/json-ld";
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildWebPageJsonLd,
} from "@/lib/seo";

const PAGE_TITLE = "Pogoji uporabe";
const PAGE_DESCRIPTION =
  "Splošni pogoji uporabe spletne platforme Zapiski.si, pravila objavljanja gradiv, avtorske pravice in postopek odstranitve spornih vsebin.";

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/pogoji",
});

export default function PogojiPage() {
  return (
    <>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            name: PAGE_TITLE,
            description: PAGE_DESCRIPTION,
            path: "/pogoji",
          }),
          buildBreadcrumbJsonLd([
            { name: "Domov", path: "/" },
            { name: PAGE_TITLE, path: "/pogoji" },
          ]),
        ]}
      />
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <article className="rounded-2xl border border-stone-200/90 bg-white p-5 sm:p-10">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Pogoji uporabe
        </h1>
        <p className="mt-2 font-mono text-xs text-stone-400">
          Zadnja posodobitev: december 2026
        </p>

        <div className="mt-6 space-y-6 text-sm leading-relaxed text-stone-700">
          <section>
            <h2 className="text-base font-bold text-slate-900">
              1. Splošne določbe in upravljavec
            </h2>
            <p className="mt-1.5">
              Ti pogoji uporabe urejajo dostop do spletne platforme{" "}
              <strong>Zapiski.si</strong> in njeno uporabo. Platformo upravlja{" "}
              <strong>DELTOK TECHNOLOGIES d.o.o.</strong> (
              <a
                href="https://deltok.si"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-blue-700 underline underline-offset-2"
              >
                deltok.si
              </a>
              ). Z obiskom ali uporabo platforme se strinjate s temi pogoji.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">
              2. Namen platforme
            </h2>
            <p className="mt-1.5">
              Zapiski.si je odprta spletna platforma za medsebojno izmenjavo
              lastnih študijskih in srednješolskih zapiskov, povzetkov, učnih
              gradiv, interaktivnih vaj ter skupnostnih razprav na forumu.

            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">
              3. Uporabniški račun in pravila skupnosti
            </h2>
            <p className="mt-1.5">
              Uporabnik je odgovoren za varnost svojega uporabniškega računa in
              vse aktivnosti, opravljene pod njim. Pri objavljanju gradiv,
              komentarjev in prispevkov na forumu je prepovedano objavljati
              nezakonite, žaljive, zavajajoče vsebine, osebne podatke drugih
              oseb brez njihovega dovoljenja ali nezaželena sporočila (spam).
              Upravljavec si pridržuje pravico do odstranitve neprimernih vsebin
              ali omejitve računa ob kršitvi pravil.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">
              4. Avtorske pravice in odgovornost za naložena gradiva
            </h2>
            <p className="mt-1.5">
              Uporabnik sme naložiti izključno gradiva, katerih avtor je sam ali
              za katera ima ustrezno dovoljenje za javno objavo. Prepovedano je
              nalaganje skeniranih učbenikov, zaščitenih izpitnih pol brez
              dovoljenja in vsebin, ki kršijo avtorske pravice ali zasebnost
              tretjih oseb.
            </p>
            <p className="mt-2">
              Z objavo lastnega gradiva uporabnik ohrani avtorske pravice,
              platformi Zapiski.si pa podeli neizključno, brezplačno dovoljenje
              za shranjevanje, prikazovanje in deljenje tega gradiva drugim
              uporabnikom v izobraževalne namene, dokler gradiva sam ne
              odstrani.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">
              5. Postopek odstranitve (Notice &amp; Takedown)
            </h2>
            <p className="mt-1.5">
              Če menite, da objavljeno gradivo ali prispevek krši vaše avtorske
              ali druge pravice, nam to sporočite preko obrazca{" "}
              <Link
                href="/prijava-krsitve"
                className="font-semibold text-blue-700 underline underline-offset-2"
              >
                Prijava kršitve
              </Link>
              . Upravičene zahtevke obravnavamo prednostno in sporno vsebino
              odstranimo v najkrajšem možnem času.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">
              6. Omejitev odgovornosti
            </h2>
            <p className="mt-1.5">
              Gradiva na platformi prispevajo uporabniki. Zapiski.si ne jamči za
              popolnost, strokovno brezhibnost ali ažurnost posameznih zapiskov
              ter ne prevzema odgovornosti za morebitno škodo, nastalo zaradi
              uporabe objavljenih gradiv ali začasne nedosegljivosti platforme.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">
              7. Varstvo osebnih podatkov in piškotki
            </h2>
            <p className="mt-1.5">
              Obdelava osebnih podatkov je podrobno opisana v{" "}
              <Link
                href="/zasebnost"
                className="font-semibold text-blue-700 underline underline-offset-2"
              >
                Politiki zasebnosti
              </Link>
              , uporaba piškotkov in analitičnih orodij pa v{" "}
              <Link
                href="/piskotki"
                className="font-semibold text-blue-700 underline underline-offset-2"
              >
                Politiki piškotkov
              </Link>
              .
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">
              8. Spremembe pogojev in veljavno pravo
            </h2>
            <p className="mt-1.5">
              Upravljavec lahko te pogoje uporabe občasno posodobi; veljavna je
              vsakokratna različica, objavljena na tej strani. Za vse spore v
              zvezi z uporabo platforme se uporablja pravo Republike Slovenije.
            </p>
          </section>
        </div>
      </article>
      </div>
    </>
  );
}
