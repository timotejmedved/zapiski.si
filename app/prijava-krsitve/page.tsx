import type { Metadata } from "next";
import { ReportViolationView } from "@/components/legal/report-violation-view";
import { JsonLd } from "@/components/seo/json-ld";
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildWebPageJsonLd,
} from "@/lib/seo";

const PAGE_TITLE = "Prijava kršitve avtorskih pravic";
const PAGE_DESCRIPTION =
  "Obrazec za prijavo kršitve avtorskih pravic ali neprimerne vsebine na platformi Zapiski.si (Notice & Takedown).";

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/prijava-krsitve",
});

export default function PrijavaKrsitvePage() {
  return (
    <>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            name: PAGE_TITLE,
            description: PAGE_DESCRIPTION,
            path: "/prijava-krsitve",
            type: "ContactPage",
          }),
          buildBreadcrumbJsonLd([
            { name: "Domov", path: "/" },
            { name: PAGE_TITLE, path: "/prijava-krsitve" },
          ]),
        ]}
      />
      <ReportViolationView />
    </>
  );
}
