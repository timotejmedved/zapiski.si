import type { Metadata } from "next";
import { InstitutionsDirectory } from "@/components/institutions/institutions-directory";
import { JsonLd } from "@/components/seo/json-ld";
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildWebPageJsonLd,
} from "@/lib/seo";

const PAGE_TITLE = "Šole in fakultete";
const PAGE_DESCRIPTION =
  "Imenik slovenskih srednjih šol, gimnazij, fakultet in akademij z interaktivnim zemljevidom, programi, zapiski ter starimi izpiti.";

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/ustanove",
  keywords: [
    "slovenske šole",
    "srednje šole Slovenija",
    "gimnazije Slovenija",
    "fakultete Slovenija",
    "Univerza v Ljubljani",
    "Univerza v Mariboru",
    "Univerza na Primorskem",
    "zapiski po šolah",
  ],
});

export default function UstanovePage() {
  return (
    <>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            name: PAGE_TITLE,
            description: PAGE_DESCRIPTION,
            path: "/ustanove",
            type: "CollectionPage",
          }),
          buildBreadcrumbJsonLd([
            { name: "Domov", path: "/" },
            { name: "Šole in fakultete", path: "/ustanove" },
          ]),
        ]}
      />
      <InstitutionsDirectory />
    </>
  );
}
