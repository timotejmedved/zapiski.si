import type { Metadata } from "next";
import { AccountView } from "@/components/account/account-view";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Moj račun",
  description:
    "Prijava, shranjeni zapiski in upravljanje naloženih gradiv na Zapiski.si.",
  path: "/moj-racun",
  noIndex: true,
});

export default function MojRacunPage() {
  return <AccountView />;
}
