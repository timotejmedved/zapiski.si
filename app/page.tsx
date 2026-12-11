import type { Metadata } from "next";
import { HomeView } from "@/components/home/home-view";
import { JsonLd } from "@/components/seo/json-ld";
import { AVAILABLE_LESSONS } from "@/lib/learning";
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_KEYWORDS,
  DEFAULT_TITLE,
  buildLearningHubJsonLd,
  buildPageMetadata,
  buildWebPageJsonLd,
} from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: DEFAULT_TITLE,
  description: DEFAULT_DESCRIPTION,
  path: "/",
  keywords: DEFAULT_KEYWORDS,
  absoluteTitle: true,
  hasOwnOgImage: true,
});

export default function HomePage() {
  return (
    <>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            name: DEFAULT_TITLE,
            description: DEFAULT_DESCRIPTION,
            path: "/",
          }),
          buildLearningHubJsonLd(AVAILABLE_LESSONS),
        ]}
      />
      <HomeView />
    </>
  );
}
