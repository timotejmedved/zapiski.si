import type { Metadata } from "next";
import { SloveniaTownGame } from "@/components/games/slovenia-town-game";

export const metadata: Metadata = {
  title: "Igre — Kje je ta kraj? (Zemljevid Slovenije)",
  description:
    "Preizkusi svoje znanje geografije Slovenije! Pokažemo ti ime slovenskega kraja, ti pa klikneš na zemljevid, izmeriš oddaljenost in se uvrstiš na lestvico najboljših.",
};

export default function IgrePage() {
  return <SloveniaTownGame />;
}
