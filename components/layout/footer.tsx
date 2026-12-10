import Link from "next/link";
import { Logo } from "./logo";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-stone-200/90 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Logo />
            <p className="mt-3 max-w-md text-sm leading-relaxed text-stone-600">
              Odprta slovenska knjižnica zapiskov, povzetkov in starih izpitov za
              dijake ter študente. 100 % brezplačno in brez oglasov.
            </p>
            <p className="mt-4 font-mono text-xs text-stone-400">
              © 2026 Zapiski.si · Zgrajeno za slovenske dijake in študente
            </p>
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
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
