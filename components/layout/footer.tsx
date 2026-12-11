import Link from "next/link";
import { CookieSettingsButton } from "@/components/legal/cookie-consent";
import { NewsletterForm } from "@/components/newsletter/newsletter-form";
import { PwaInstallButton } from "@/components/pwa/pwa-provider";
import { Logo } from "./logo";

export function Footer() {
  return (
    <footer className="mt-14 border-t border-stone-200/90 bg-white sm:mt-20">
      <div className="mx-auto max-w-6xl px-4 pb-[calc(5.25rem+env(safe-area-inset-bottom,0px))] pt-10 sm:px-6 md:py-12">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-4 md:gap-10">
          <div className="col-span-2">
            <Logo />
            <p className="mt-3 max-w-md text-sm leading-relaxed text-stone-600">
              Knjižnica zapiskov, povzetkov in starih izpitov za
              dijake ter študente.
            </p>
            <NewsletterForm variant="footer" source="footer" />
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Raziskuj
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-stone-600">
              <li>
                <Link href="/gradiva" className="hover:text-blue-700">
                  Vsa gradiva
                </Link>
              </li>
              <li>
                <Link
                  href="/gradiva?level=high_school"
                  className="hover:text-blue-700"
                >
                  Srednja šola in matura
                </Link>
              </li>
              <li>
                <Link
                  href="/gradiva?level=university"
                  className="hover:text-blue-700"
                >
                  Fakultete in izpiti
                </Link>
              </li>
              <li>
                <Link href="/ustanove" className="hover:text-blue-700">
                  Šole in fakultete
                </Link>
              </li>
              <li>
                <Link href="/forum" className="hover:text-blue-700">
                  Forum skupnosti
                </Link>
              </li>
              <li>
                <Link href="/ucenje" className="hover:text-blue-700">
                  Interaktivno učenje
                </Link>
              </li>
              <li>
                <Link href="/igre" className="hover:text-blue-700">
                  Geografske igre
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Skupnost in pravno
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-stone-600">
              <li>
                <Link href="/nalozi" className="hover:text-blue-700">
                  Naloži zapiske
                </Link>
              </li>
              <li>
                <Link href="/prijava-krsitve" className="hover:text-blue-700">
                  Prijava kršitve avtorskih pravic
                </Link>
              </li>
              <li>
                <Link href="/pogoji" className="hover:text-blue-700">
                  Pogoji uporabe
                </Link>
              </li>
              <li>
                <Link href="/zasebnost" className="hover:text-blue-700">
                  Politika zasebnosti
                </Link>
              </li>
              <li>
                <Link href="/piskotki" className="hover:text-blue-700">
                  Politika piškotkov
                </Link>
              </li>
              <li>
                <CookieSettingsButton />
              </li>
              <li>
                <PwaInstallButton variant="footer" />
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-stone-200/80 pt-5 font-mono text-xs text-stone-400 sm:mt-10 sm:pt-6">
          <p>
            © 2026 Zapiski.si ·{" "}
            <a
              href="https://deltok.si"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-blue-700 hover:underline"
            >
              Deltok Technologies / DELTOK TECHNOLOGIES d.o.o.
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
