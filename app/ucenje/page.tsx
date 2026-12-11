import type { Metadata } from "next";
import { LearningHubView } from "@/components/learning/learning-hub-view";
import { JsonLd } from "@/components/seo/json-ld";
import { AVAILABLE_LESSONS } from "@/lib/learning";
import {
  buildBreadcrumbJsonLd,
  buildLearningHubJsonLd,
  buildPageMetadata,
  buildWebPageJsonLd,
} from "@/lib/seo";

const PAGE_TITLE = "Interaktivno učenje — Matematika, verjetnost in računalništvo";
const PAGE_DESCRIPTION =
  "Osvoji Pitagorov izrek, Vennove diagrame, kvadratno funkcijo, Bayesov izrek, trigonometrični krog in binarna števila z interaktivnimi vizualnimi lekcijami korak za korakom.";

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/ucenje",
  keywords: [
    "interaktivno učenje",
    "matematika",
    "Pitagorov izrek",
    "Vennovi diagrami",
    "kvadratna funkcija",
    "parabola",
    "Bayesov izrek",
    "pogojna verjetnost",
    "trigonometrični krog",
    "binarna števila",
    "logična vrata",
  ],
});

export default function UcenjePage() {
  return (
    <>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            name: PAGE_TITLE,
            description: PAGE_DESCRIPTION,
            path: "/ucenje",
            type: "CollectionPage",
          }),
          buildLearningHubJsonLd(AVAILABLE_LESSONS),
          buildBreadcrumbJsonLd([
            { name: "Domov", path: "/" },
            { name: "Interaktivno učenje", path: "/ucenje" },
          ]),
        ]}
      />
      <LearningHubView />
    </>
  );
}
