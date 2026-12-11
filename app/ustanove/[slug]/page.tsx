import { Suspense } from "react";
import type { Metadata } from "next";
import { InstitutionDetailView } from "@/components/institutions/institution-detail-view";
import { JsonLd } from "@/components/seo/json-ld";
import { LEVEL_LABELS } from "@/lib/constants";
import {
  buildBreadcrumbJsonLd,
  buildInstitutionJsonLd,
  buildPageMetadata,
} from "@/lib/seo";
import { getInstitutionForSeo } from "@/lib/seo-data";
import { SLOVENIAN_PROGRAMS } from "@/lib/slovenian-programs";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const institution = await getInstitutionForSeo(slug);

  if (!institution) {
    return buildPageMetadata({
      title: "Ustanova ni najdena",
      description:
        "Iskana šola ali fakulteta ni bila najdena. Prebrskaj celoten imenik slovenskih šol in fakultet na Zapiski.si.",
      path: `/ustanove/${slug}`,
      noIndex: true,
      hasOwnOgImage: true,
    });
  }

  const levelLabel = LEVEL_LABELS[institution.type];
  const locationParts = [institution.city, institution.region]
    .filter(Boolean)
    .join(", ");

  return buildPageMetadata({
    title: `${institution.name} — Zapiski, predmeti in stari izpiti`,
    description: `Brezplačni zapiski, povzetki, stari izpiti, kolokviji in izobraževalni programi za ${institution.name}${
      locationParts ? ` (${locationParts})` : ""
    }.`,
    path: `/ustanove/${institution.slug}`,
    keywords: [
      institution.name,
      institution.shortName,
      institution.city,
      ...(institution.region ? [institution.region] : []),
      ...(institution.parentName ? [institution.parentName] : []),
      levelLabel,
      "zapiski",
      "stari izpiti",
      "gradiva",
    ],
    hasOwnOgImage: true,
  });
}

async function InstitutionContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const institution = await getInstitutionForSeo(slug);
  const programsCount = institution
    ? SLOVENIAN_PROGRAMS.filter((p) => p.institutionSlug === institution.slug)
        .length
    : 0;

  return (
    <>
      {institution ? (
        <JsonLd
          data={[
            buildInstitutionJsonLd(institution, programsCount),
            buildBreadcrumbJsonLd([
              { name: "Domov", path: "/" },
              { name: "Šole in fakultete", path: "/ustanove" },
              {
                name: institution.name,
                path: `/ustanove/${institution.slug}`,
              },
            ]),
          ]}
        />
      ) : null}
      <InstitutionDetailView slug={slug} />
    </>
  );
}

export default function InstitutionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="h-32 animate-pulse rounded-2xl bg-white" />
        </div>
      }
    >
      <InstitutionContent params={params} />
    </Suspense>
  );
}
