import type { Metadata } from "next";
import { InstitutionsDirectory } from "@/components/institutions/institutions-directory";

export const metadata: Metadata = {
  title: "Šole in fakultete",
  description:
    "Imenik slovenskih srednjih šol, gimnazij in fakultet z zbirko zapiskov ter starih izpitov.",
};

export default function UstanovePage() {
  return <InstitutionsDirectory />;
}
