import type { Metadata } from "next";
import { AccountView } from "@/components/account/account-view";

export const metadata: Metadata = {
  title: "Moj račun",
  description: "Prijava, shranjeni zapiski in upravljanje naloženih gradiv na Zapiski.si.",
};

export default function MojRacunPage() {
  return <AccountView />;
}
