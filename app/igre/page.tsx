import type { Metadata } from "next";
import { SloveniaTownGame } from "@/components/games/slovenia-town-game";
import { JsonLd } from "@/components/seo/json-ld";
import {
  buildBreadcrumbJsonLd,
  buildGameJsonLd,
  buildPageMetadata,
} from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Igre — Kje je ta kraj? (Zemljevid Slovenije)",
  description:
    "Preizkusi svoje znanje geografije Slovenije! Pokažemo ti ime slovenskega kraja, ti pa klikneš na zemljevid, izmeriš oddaljenost in se uvrstiš na lestvico najboljših.",
  path: "/igre",
  keywords: [
    "geografija Slovenije",
    "zemljevid Slovenije igra",
    "kje je ta kraj",
    "slovenski kraji kviz",
    "izobraževalne igre",
    "Zapiski.si igre",
  ],
});

export default function IgrePage() {
  return (
    <>
      <JsonLd
        data={[
          buildGameJsonLd(),
          buildBreadcrumbJsonLd([
            { name: "Domov", path: "/" },
            { name: "Igre", path: "/igre" },
          ]),
        ]}
      />
      <SloveniaTownGame />
    </>
  );
}
