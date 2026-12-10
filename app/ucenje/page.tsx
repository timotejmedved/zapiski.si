import type { Metadata } from "next";
import { LearningHubView } from "@/components/learning/learning-hub-view";

export const metadata: Metadata = {
  title:
    "Interaktivno učenje — Pitagorov izrek, Vennovi diagrami, parabola, Bayes, trigonometrija, binarna števila",
  description:
    "Osvoji matematiko, verjetnost in računalništvo z interaktivnimi vizualnimi lekcijami korak za korakom — brezplačno na Zapiski.si.",
};

export default function UcenjePage() {
  return <LearningHubView />;
}
