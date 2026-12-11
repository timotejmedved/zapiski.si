import type { Metadata } from "next";
import Link from "next/link";
import { CookieSettingsButton } from "@/components/legal/cookie-consent";
import { JsonLd } from "@/components/seo/json-ld";
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildWebPageJsonLd,
} from "@/lib/seo";

const PAGE_TITLE = "Politika piškotkov";
const PAGE_DESCRIPTION =
  "Pregled piškotkov, lokalne shrambe in analitičnih orodij na platformi Zapiski.si v skladu z ZEKom-2 in GDPR.";

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/piskotki",
});

export default function PiskotkiPage() {
  return (
    <>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            name: PAGE_TITLE,
            description: PAGE_DESCRIPTION,
            path: "/piskotki",
          }),
          buildBreadcrumbJsonLd([
            { name: "Domov", path: "/" },
            { name: PAGE_TITLE, path: "/piskotki" },
          ]),
        ]}
      />
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <article className="rounded-2xl border border-stone-200/90 bg-white p-5 sm:p-10">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Politika piškotkov
        </h1>
        <p className="mt-2 font-mono text-xs text-stone-400">
          Zadnja posodobitev: december 2026
        </p>

        <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50/60 p-4 sm:flex sm:items-center sm:justify-between sm:gap-4">
          <p className="text-sm leading-relaxed text-slate-800">
            Svoje soglasje za analitične piškotke lahko kadar koli spremenite
            ali prekličete.
          </p>
          <div className="mt-3 shrink-0 sm:mt-0">
            <CookieSettingsButton variant="button" />
          </div>
        </div>

        <div className="mt-6 space-y-6 text-sm leading-relaxed text-stone-700">
          <section>
            <h2 className="text-base font-bold text-slate-900">
              1. Kaj so piškotki in lokalna shramba?
            </h2>
            <p className="mt-1.5">
              Piškotki so majhne besedilne datoteke, ki jih spletno mesto shrani
              v vaš brskalnik, ko ga obiščete. Poleg piškotkov uporabljamo tudi
              lokalno shrambo brskalnika (<em>localStorage</em>), ki deluje
              podobno in omogoča shranjevanje vaših nastavitev in napredka
              neposredno na vaši napravi.
            </p>
            <p className="mt-2">
              Uporaba piškotkov na platformi Zapiski.si (upravljavec{" "}
              <strong>DELTOK TECHNOLOGIES d.o.o.</strong>) je urejena v skladu
              z 225. členom Zakona o elektronskih komunikacijah (ZEKom-2) in
              Splošno uredbo o varstvu podatkov (GDPR).
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">
              2. Katere kategorije uporabljamo
            </h2>

            <h3 className="mt-3 font-semibold text-slate-900">
              a) Nujni piškotki in lokalna shramba (vedno aktivni)
            </h3>
            <p className="mt-1">
              Ti piškotki in zapisi so nujno potrebni za delovanje platforme,
              varno prijavo uporabnikov in shranjevanje osnovnih funkcionalnosti,
              zato zanje po zakonu ni potrebna predhodna privolitev.
            </p>
            <div className="mt-3 overflow-x-auto rounded-xl border border-stone-200">
              <table className="w-full min-w-[500px] border-collapse text-left text-xs">
                <thead className="bg-[#FAF9F6] text-stone-600">
                  <tr>
                    <th className="border-b border-stone-200 px-3 py-2.5 font-semibold">
                      Ime / ponudnik
                    </th>
                    <th className="border-b border-stone-200 px-3 py-2.5 font-semibold">
                      Namen
                    </th>
                    <th className="border-b border-stone-200 px-3 py-2.5 font-semibold">
                      Vrsta in hramba
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200/80">
                  <tr>
                    <td className="px-3 py-2.5 font-mono text-slate-900">
                      __session, __client_uat, __clerk_*
                      <div className="font-sans text-stone-500">Clerk</div>
                    </td>
                    <td className="px-3 py-2.5">
                      Prijava v uporabniški račun, vzdrževanje aktivne seje in
                      zaščita pred nepooblaščenim dostopom.
                    </td>
                    <td className="px-3 py-2.5">
                      Piškotek (seja do 1 leta, odvisno od prijave)
                    </td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2.5 font-mono text-slate-900">
                      zapiski_cookie_consent_v1
                      <div className="font-sans text-stone-500">Zapiski.si</div>
                    </td>
                    <td className="px-3 py-2.5">
                      Shranjevanje vaše izbire glede soglasja za piškotke.
                    </td>
                    <td className="px-3 py-2.5">
                      Lokalna shramba (do izbrisa ali spremembe izbire)
                    </td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2.5 font-mono text-slate-900">
                      Lokalni zapisi platforme
                      <div className="font-sans text-stone-500">Zapiski.si</div>
                    </td>
                    <td className="px-3 py-2.5">
                      Shranjevanje napredka interaktivnega učenja, lokalnih
                      zaznamkov, glasovanj, forumskih nastavitev ter vzdevka in
                      rezultatov v geografskih igrah.
                    </td>
                    <td className="px-3 py-2.5">
                      Lokalna shramba (do izbrisa v brskalniku)
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h3 className="mt-5 font-semibold text-slate-900">
              b) Analitični piškotki (samo z vašo izrecno privolitvijo)
            </h3>
            <p className="mt-1">
              Analitični piškotki se naložijo{" "}
              <strong>šele po vaši izrecni privolitvi</strong> (klik na{" "}
              <em>»Sprejmi vse«</em> ali vklop analitičnih piškotkov v
              nastavitvah). Če privolitve ne podate ali jo prekličete, se
              skripta Google Tag Manager / Google Analytics ne naloži.
            </p>
            <div className="mt-3 overflow-x-auto rounded-xl border border-stone-200">
              <table className="w-full min-w-[500px] border-collapse text-left text-xs">
                <thead className="bg-[#FAF9F6] text-stone-600">
                  <tr>
                    <th className="border-b border-stone-200 px-3 py-2.5 font-semibold">
                      Ime / ponudnik
                    </th>
                    <th className="border-b border-stone-200 px-3 py-2.5 font-semibold">
                      Namen
                    </th>
                    <th className="border-b border-stone-200 px-3 py-2.5 font-semibold">
                      Vrsta in hramba
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200/80">
                  <tr>
                    <td className="px-3 py-2.5 font-mono text-slate-900">
                      _ga, _ga_*, _gid
                      <div className="font-sans text-stone-500">
                        Google Tag Manager / Google Analytics (GTM-MV36KQQM)
                      </div>
                    </td>
                    <td className="px-3 py-2.5">
                      Merjenje obiskanosti, razumevanje uporabe gradiv, foruma
                      in učnih vsebin ter izboljšava uporabniške izkušnje.
                      Oglasno sledenje in personalizacija oglasov sta
                      izklopljena.
                    </td>
                    <td className="px-3 py-2.5">
                      Piškotek tretjih oseb (24 ur do 2 leti)
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h3 className="mt-5 font-semibold text-slate-900">
              c) Merjenje obiska brez piškotkov
            </h3>
            <p className="mt-1">
              Za osnovno statistiko obiska in spremljanje hitrosti delovanja
              spletne strani uporabljamo{" "}
              <strong>Cloudflare Web Analytics</strong> (
              <span className="font-mono text-xs">
                static.cloudflareinsights.com
              </span>
              ). To orodje ne nastavlja piškotkov, ne uporablja lokalne shrambe
              za sledenje in ne izdeluje profilov posameznih uporabnikov.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">
              3. Oglasni piškotki
            </h2>
            <p className="mt-1.5">
              Na Zapiski.si <strong>ne uporabljamo</strong> oglasnih ali
              marketinških piškotkov za ciljno oglaševanje in vaših podatkov ne
              prodajamo tretjim osebam.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">
              4. Upravljanje in brisanje piškotkov v brskalniku
            </h2>
            <p className="mt-1.5">
              Poleg nastavitev piškotkov na tej strani (dostopnih tudi prek
              povezave <em>»Nastavitve piškotkov«</em> v nogi vsake strani)
              lahko piškotke in lokalno shrambo kadar koli omejite ali izbrišete
              v nastavitvah svojega brskalnika (Chrome, Firefox, Safari, Edge).
              Upoštevajte, da lahko blokiranje nujnih piškotkov onemogoči prijavo
              v uporabniški račun.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">
              5. Dodatne informacije
            </h2>
            <p className="mt-1.5">
              Več informacij o obdelavi osebnih podatkov in vaših pravicah po
              GDPR najdete v{" "}
              <Link
                href="/zasebnost"
                className="font-semibold text-blue-700 underline underline-offset-2"
              >
                Politiki zasebnosti
              </Link>{" "}
              in{" "}
              <Link
                href="/pogoji"
                className="font-semibold text-blue-700 underline underline-offset-2"
              >
                Pogojih uporabe
              </Link>
              .
            </p>
          </section>
        </div>
      </article>
      </div>
    </>
  );
}
