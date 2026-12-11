import type { Metadata } from "next";
import Link from "next/link";
import { CookieSettingsButton } from "@/components/legal/cookie-consent";
import { JsonLd } from "@/components/seo/json-ld";
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildWebPageJsonLd,
} from "@/lib/seo";

const PAGE_TITLE = "Politika zasebnosti";
const PAGE_DESCRIPTION =
  "Informacije o obdelavi osebnih podatkov, piškotkih, analitiki in pravicah uporabnikov po GDPR in ZVOP-2 na platformi Zapiski.si.";

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/zasebnost",
});

export default function ZasebnostPage() {
  return (
    <>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            name: PAGE_TITLE,
            description: PAGE_DESCRIPTION,
            path: "/zasebnost",
          }),
          buildBreadcrumbJsonLd([
            { name: "Domov", path: "/" },
            { name: PAGE_TITLE, path: "/zasebnost" },
          ]),
        ]}
      />
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <article className="rounded-2xl border border-stone-200/90 bg-white p-5 sm:p-10">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Politika zasebnosti
        </h1>
        <p className="mt-2 font-mono text-xs text-stone-400">
          Zadnja posodobitev: december 2026
        </p>

        <div className="mt-6 space-y-6 text-sm leading-relaxed text-stone-700">
          <section>
            <h2 className="text-base font-bold text-slate-900">
              1. Upravljavec osebnih podatkov
            </h2>
            <p className="mt-1.5">
              Upravljavec osebnih podatkov, ki se obdelujejo na spletni
              platformi <strong>Zapiski.si</strong>, je{" "}
              <strong>DELTOK TECHNOLOGIES d.o.o.</strong> (
              <a
                href="https://deltok.si"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-blue-700 underline underline-offset-2"
              >
                deltok.si
              </a>
              ). Z vašimi osebnimi podatki ravnamo odgovorno in v skladu s
              Splošno uredbo o varstvu podatkov (GDPR), Zakonom o varstvu
              osebnih podatkov (ZVOP-2) ter Zakonom o elektronskih komunikacijah
              (ZEKom-2).
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">
              2. Katere osebne podatke zbiramo in pravne podlage
            </h2>
            <ul className="mt-2 list-disc space-y-2 pl-5">
              <li>
                <strong>Uporabniški račun in vsebina (člen 6(1)(b) GDPR — izvajanje storitve):</strong>{" "}
                ime ali vzdevek, e-poštni naslov ob registraciji, opcijsko
                izbrana šola ali fakulteta ter gradiva, objave na forumu,
                komentarji, glasovanja in zaznamki, ki jih uporabnik sam
                ustvari ali naloži.
              </li>
              <li>
                <strong>Tehnično delovanje, varnost in osnovna statistika brez piškotkov (člen 6(1)(f) GDPR — zakoniti interes):</strong>{" "}
                osnovni tehnični podatki za preprečevanje zlorab, zagotavljanje
                varnosti storitve ter agregirano merjenje obiska in hitrosti
                strani prek storitve <strong>Cloudflare Web Analytics</strong>,
                ki ne uporablja piškotkov in ne sledi posameznikom med spletnimi
                mesti.
              </li>
              <li>
                <strong>Analitika s piškotki (člen 6(1)(a) GDPR in 225. člen ZEKom-2 — vaša izrecna privolitev):</strong>{" "}
                če v obvestilu o piškotkih izrecno podate soglasje za analitične
                piškotke, uporabljamo{" "}
                <strong>Google Tag Manager / Google Analytics</strong>{" "}
                (<span className="font-mono text-xs">GTM-MV36KQQM</span>) za
                razumevanje uporabe platforme in izboljševanje učnih vsebin.
                Brez vašega soglasja se ti piškotki ne naložijo.
              </li>
              <li>
                <strong>E-novice (člen 6(1)(a) GDPR — vaša izrecna privolitev):</strong>{" "}
                če se prijavite na e-novice, obdelujemo vaš e-poštni naslov in
                opcijsko izbrano stopnjo izobraževanja (srednja šola ali
                fakulteta) izključno za pošiljanje občasnega izbora zapiskov,
                izpitnih nasvetov in novosti platforme. Privolitev lahko kadar
                koli prekličete z odjavo.
              </li>
              <li>
                <strong>Prijave kršitev in zakonske obveznosti (člen 6(1)(c) in 6(1)(f) GDPR):</strong>{" "}
                podatki, ki jih posredujete prek obrazca{" "}
                <Link
                  href="/prijava-krsitve"
                  className="font-semibold text-blue-700 underline underline-offset-2"
                >
                  Prijava kršitve
                </Link>
                , se uporabljajo izključno za obravnavo prijave in zaščito
                pravic.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">
              3. Brez prodaje podatkov in brez oglasnih sledilnikov
            </h2>
            <p className="mt-1.5">
              Vaših osebnih podatkov nikoli ne prodajamo tretjim osebam. Na
              platformi ne uporabljamo oglasnih ali marketinških sledilnih
              piškotkov; za Google analitiko so funkcije oglasnega shranjevanja
              in personalizacije oglasov trajno izklopljene.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">
              4. Obdelovalci podatkov in prenosi izven EU/EGP
            </h2>
            <p className="mt-1.5">
              Za zanesljivo delovanje platforme sodelujemo s skrbno izbranimi
              pogodbenimi obdelovalci:
            </p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                <strong>Clerk</strong> — avtentikacija, prijava in varnost
                uporabniških računov;
              </li>
              <li>
                <strong>Convex</strong> — podatkovna baza in hramba naloženih
                gradiv ter uporabniških vsebin;
              </li>
              <li>
                <strong>Cloudflare</strong> — zaščita omrežja, dostava vsebin
                ter merjenje obiska brez piškotkov (Cloudflare Web Analytics);
              </li>
              <li>
                <strong>Google Ireland Limited / Google LLC</strong> — Google
                Tag Manager / Google Analytics (izključno če podate privolitev
                za analitične piškotke).
              </li>
            </ul>
            <p className="mt-2">
              Kadar posamezni obdelovalci obdelujejo podatke izven Evropskega
              gospodarskega prostora (npr. v ZDA), prenosi potekajo na podlagi
              ustreznih zaščitnih ukrepov po GDPR (EU-U.S. Data Privacy
              Framework in/ali standardne pogodbene klavzule Evropske komisije).
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">
              5. Piškotki in lokalna shramba
            </h2>
            <p className="mt-1.5">
              Podroben seznam vseh piškotkov in zapisov v lokalni shrambi je
              na voljo v{" "}
              <Link
                href="/piskotki"
                className="font-semibold text-blue-700 underline underline-offset-2"
              >
                Politiki piškotkov
              </Link>
              . Svojo izbiro glede analitičnih piškotkov lahko kadar koli
              spremenite ali prekličete:
            </p>
            <div className="mt-3">
              <CookieSettingsButton variant="button" />
            </div>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">
              6. Rok hrambe podatkov
            </h2>
            <p className="mt-1.5">
              Podatke uporabniškega računa in naloženih gradiv hranimo dokler je
              vaš račun aktiven oziroma do vaše zahteve za izbris. E-poštni
              naslov za e-novice hranimo do vaše odjave oziroma preklica
              privolitve. Podatke o
              prijavah kršitev hranimo toliko časa, kolikor je potrebno za
              rešitev zahtevka in izpolnitev zakonskih obveznosti. Analitični
              podatki (ob podanem soglasju) se hranijo skladno z nastavitvami
              posameznega orodja (največ do 14 mesecev oz. do izteka piškotka).
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">
              7. Vaše pravice (GDPR in ZVOP-2)
            </h2>
            <p className="mt-1.5">
              V zvezi z vašimi osebnimi podatki imate pravico do:
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>dostopa do osebnih podatkov in vpogleda v obdelavo,</li>
              <li>popravka netočnih ali dopolnitve nepopolnih podatkov,</li>
              <li>izbrisa računa in osebnih podatkov (pravica do pozabe),</li>
              <li>omejitve obdelave in prenosljivosti podatkov,</li>
              <li>ugovora obdelavi na podlagi zakonitega interesa,</li>
              <li>
                preklica privolitve za analitične piškotke kadar koli (preklic
                ne vpliva na zakonitost obdelave pred preklicem).
              </li>
            </ul>
            <p className="mt-2.5">
              Če menite, da obdelava vaših osebnih podatkov krši veljavno
              zakonodajo, imate pravico vložiti pritožbo pri nadzornem organu:{" "}
              <strong>Informacijski pooblaščenec Republike Slovenije</strong>,
              Dunajska cesta 22, 1000 Ljubljana (
              <a
                href="https://www.ip-rs.si"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-blue-700 underline underline-offset-2"
              >
                www.ip-rs.si
              </a>
              ).
            </p>
          </section>
        </div>
      </article>
      </div>
    </>
  );
}
