import type { Metadata } from "next";
import { CATEGORY_LABELS, LEVEL_LABELS } from "@/lib/constants";
import type { LearningLessonMeta } from "@/lib/learning";
import type {
  ForumComment,
  ForumCommunity,
  ForumPost,
  Institution,
  NoteItem,
} from "@/lib/types";

export const SITE_URL = "https://zapiski.si";
export const SITE_NAME = "Zapiski.si";
export const SITE_LOCALE = "sl_SI";
export const SITE_LANG = "sl";
export const PUBLISHER_NAME = "DELTOK TECHNOLOGIES d.o.o.";
export const PUBLISHER_URL = "https://deltok.si";
export const DEFAULT_TITLE =
  "Zapiski.si — Brezplačni zapiski za dijake in študente";
export const DEFAULT_DESCRIPTION =
  "Knjižnica brezplačnih zapiskov, povzetkov, starih izpitov, maturitetnih gradiv, interaktivnih lekcij in foruma za slovenske srednje šole in fakultete.";
export const DEFAULT_OG_IMAGE_PATH = "/opengraph-image";
export const DEFAULT_OG_IMAGE_ALT =
  "Zapiski.si — Brezplačni zapiski, povzetki in stari izpiti za dijake in študente";

export const DEFAULT_KEYWORDS = [
  "zapiski",
  "študentski zapiski",
  "dijaški zapiski",
  "matura",
  "splošna matura",
  "poklicna matura",
  "stari izpiti",
  "kolokviji",
  "povzetki",
  "fakulteta",
  "gimnazija",
  "srednja šola",
  "interaktivno učenje",
  "Slovenija",
];

export const DEFAULT_ROBOTS: NonNullable<Metadata["robots"]> = {
  index: true,
  follow: true,
  googleBot: {
    index: true,
    follow: true,
    "max-video-preview": -1,
    "max-image-preview": "large",
    "max-snippet": -1,
  },
};

export const NO_INDEX_ROBOTS: NonNullable<Metadata["robots"]> = {
  index: false,
  follow: false,
  googleBot: {
    index: false,
    follow: false,
  },
};

export function absoluteUrl(path = "/"): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return normalized === "/" ? SITE_URL : `${SITE_URL}${normalized}`;
}

export function truncateDescription(text: string, maxLength = 160): string {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (cleaned.length <= maxLength) return cleaned;
  const sliced = cleaned.slice(0, maxLength - 1);
  const lastSpace = sliced.lastIndexOf(" ");
  const boundary = lastSpace > maxLength * 0.6 ? sliced.slice(0, lastSpace) : sliced;
  return `${boundary.replace(/[,;:\-–—]+$/, "").trimEnd()}…`;
}

export interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
  section?: string;
  tags?: string[];
  noIndex?: boolean;
  /**
   * Set to true on routes that define their own colocated `opengraph-image.tsx`
   * so Next.js automatically binds the colocated route image instead of the
   * root fallback image.
   */
  hasOwnOgImage?: boolean;
  /** Use absolute title without the `%s | Zapiski.si` template */
  absoluteTitle?: boolean;
}

export function buildPageMetadata(options: PageMetadataOptions): Metadata {
  const {
    title,
    description,
    path,
    keywords,
    type = "website",
    publishedTime,
    modifiedTime,
    authors,
    section,
    tags,
    noIndex = false,
    hasOwnOgImage = false,
    absoluteTitle = false,
  } = options;

  const cleanDescription = truncateDescription(description, 160);
  const fullTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;
  const canonicalUrl = absoluteUrl(path);

  const fallbackImages = hasOwnOgImage
    ? undefined
    : [
        {
          url: DEFAULT_OG_IMAGE_PATH,
          width: 1200,
          height: 630,
          alt: DEFAULT_OG_IMAGE_ALT,
        },
      ];

  const openGraph: NonNullable<Metadata["openGraph"]> =
    type === "article"
      ? {
          type: "article",
          locale: SITE_LOCALE,
          siteName: SITE_NAME,
          url: canonicalUrl,
          title: fullTitle,
          description: cleanDescription,
          ...(publishedTime ? { publishedTime } : {}),
          ...(modifiedTime ? { modifiedTime } : {}),
          ...(authors && authors.length > 0 ? { authors } : {}),
          ...(section ? { section } : {}),
          ...(tags && tags.length > 0 ? { tags } : {}),
          ...(fallbackImages ? { images: fallbackImages } : {}),
        }
      : {
          type: "website",
          locale: SITE_LOCALE,
          siteName: SITE_NAME,
          url: canonicalUrl,
          title: fullTitle,
          description: cleanDescription,
          ...(fallbackImages ? { images: fallbackImages } : {}),
        };

  const twitter: NonNullable<Metadata["twitter"]> = {
    card: "summary_large_image",
    title: fullTitle,
    description: cleanDescription,
    ...(fallbackImages ? { images: [DEFAULT_OG_IMAGE_PATH] } : {}),
  };

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description: cleanDescription,
    ...(keywords && keywords.length > 0 ? { keywords } : {}),
    alternates: {
      canonical: path,
    },
    robots: noIndex ? NO_INDEX_ROBOTS : DEFAULT_ROBOTS,
    openGraph,
    twitter,
  };
}

// ---------------------------------------------------------------------------
// JSON-LD Structured Data Builders (Schema.org)
// ---------------------------------------------------------------------------

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function buildOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    legalName: PUBLISHER_NAME,
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      url: `${SITE_URL}/logo.png`,
      width: 512,
      height: 512,
    },
    sameAs: [PUBLISHER_URL],
    areaServed: {
      "@type": "Country",
      name: "Slovenia",
    },
    description: DEFAULT_DESCRIPTION,
  };
}

export function buildWebsiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: SITE_NAME,
    url: SITE_URL,
    inLanguage: SITE_LANG,
    description: DEFAULT_DESCRIPTION,
    publisher: {
      "@id": `${SITE_URL}/#organization`,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/gradiva?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function buildWebPageJsonLd(options: {
  name: string;
  description: string;
  path: string;
  type?: "WebPage" | "CollectionPage" | "AboutPage" | "ContactPage";
}) {
  return {
    "@context": "https://schema.org",
    "@type": options.type ?? "WebPage",
    "@id": `${absoluteUrl(options.path)}#webpage`,
    name: options.name,
    description: options.description,
    url: absoluteUrl(options.path),
    inLanguage: SITE_LANG,
    isPartOf: {
      "@id": `${SITE_URL}/#website`,
    },
    publisher: {
      "@id": `${SITE_URL}/#organization`,
    },
  };
}

export function buildNoteJsonLd(note: NoteItem) {
  const url = absoluteUrl(`/gradiva/${note.slug}`);
  const levelLabel = LEVEL_LABELS[note.level];
  const categoryLabel = CATEGORY_LABELS[note.category];
  const datePublished = new Date(note.createdAt).toISOString();

  return {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    "@id": `${url}#resource`,
    name: note.title,
    headline: note.title,
    description: note.description,
    url,
    inLanguage: SITE_LANG,
    isAccessibleForFree: true,
    learningResourceType: categoryLabel,
    educationalLevel: `${levelLabel} · ${note.yearLevel}`,
    teaches: note.subjectName,
    about: [
      {
        "@type": "Thing",
        name: note.subjectName,
      },
      {
        "@type":
          note.level === "university" ? "CollegeOrUniversity" : "HighSchool",
        name: note.institutionName,
        url: absoluteUrl(`/ustanove/${note.institutionSlug}`),
      },
    ],
    author: {
      "@type": "Person",
      name: note.authorName,
      alternateName: `@${note.authorUsername}`,
    },
    publisher: {
      "@id": `${SITE_URL}/#organization`,
    },
    datePublished,
    encodingFormat:
      note.fileType === "pdf"
        ? "application/pdf"
        : note.fileType === "markdown"
          ? "text/markdown"
          : "image/png",
    numberOfPages: note.pageCount,
    interactionStatistic: [
      {
        "@type": "InteractionCounter",
        interactionType: "https://schema.org/LikeAction",
        userInteractionCount: note.upvotesCount,
      },
      {
        "@type": "InteractionCounter",
        interactionType: "https://schema.org/DownloadAction",
        userInteractionCount: note.downloadsCount,
      },
      {
        "@type": "InteractionCounter",
        interactionType: "https://schema.org/CommentAction",
        userInteractionCount: note.commentsCount,
      },
    ],
    isPartOf: {
      "@id": `${SITE_URL}/#website`,
    },
  };
}

export function buildInstitutionJsonLd(
  institution: Institution,
  programsCount?: number
) {
  const url = absoluteUrl(`/ustanove/${institution.slug}`);
  const schemaType =
    institution.type === "university" ? "CollegeOrUniversity" : "HighSchool";

  return {
    "@context": "https://schema.org",
    "@type": schemaType,
    "@id": `${url}#institution`,
    name: institution.name,
    alternateName: institution.shortName,
    url,
    description: `Zapiski, povzetki, stari izpiti in študijska gradiva za ${institution.name} (${institution.city}).${
      programsCount && programsCount > 0
        ? ` Vključuje ${programsCount} izobraževalnih programov.`
        : ""
    }`,
    address: {
      "@type": "PostalAddress",
      ...(institution.address ? { streetAddress: institution.address } : {}),
      addressLocality: institution.city,
      ...(institution.region ? { addressRegion: institution.region } : {}),
      addressCountry: "SI",
    },
    ...(institution.latitude != null && institution.longitude != null
      ? {
          geo: {
            "@type": "GeoCoordinates",
            latitude: institution.latitude,
            longitude: institution.longitude,
          },
        }
      : {}),
    ...(institution.parentName
      ? {
          parentOrganization: {
            "@type": "EducationalOrganization",
            name: institution.parentName,
          },
        }
      : {}),
  };
}

export function buildLessonJsonLd(lesson: LearningLessonMeta) {
  const url = absoluteUrl(`/ucenje/${lesson.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    "@id": `${url}#lesson`,
    name: lesson.title,
    alternateName: lesson.subtitle,
    description: lesson.description,
    url,
    inLanguage: SITE_LANG,
    isAccessibleForFree: true,
    learningResourceType: "Interaktivna lekcija",
    interactivityType: "active",
    educationalLevel: lesson.difficultyLabel,
    timeRequired: `PT${lesson.estimatedMinutes}M`,
    about: {
      "@type": "Thing",
      name: lesson.categoryLabel,
    },
    keywords: lesson.tags.join(", "),
    teaches: lesson.takeaways,
    provider: {
      "@id": `${SITE_URL}/#organization`,
    },
    isPartOf: {
      "@type": "Course",
      name: "Interaktivno učenje na Zapiski.si",
      url: absoluteUrl("/ucenje"),
    },
  };
}

export function buildLearningHubJsonLd(lessons: LearningLessonMeta[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Interaktivne lekcije na Zapiski.si",
    description:
      "Brezplačne interaktivne vizualne lekcije za matematiko, verjetnost in računalništvo.",
    numberOfItems: lessons.length,
    itemListElement: lessons.map((lesson, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: lesson.title,
      description: lesson.description,
      url: absoluteUrl(`/ucenje/${lesson.slug}`),
    })),
  };
}

export function buildForumCommunityJsonLd(community: ForumCommunity) {
  const url = absoluteUrl(`/forum/z/${community.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#community`,
    name: `z/${community.slug} — ${community.name}`,
    description: community.description,
    url,
    inLanguage: SITE_LANG,
    isPartOf: {
      "@id": `${SITE_URL}/#website`,
    },
    interactionStatistic: {
      "@type": "InteractionCounter",
      interactionType: "https://schema.org/JoinAction",
      userInteractionCount: community.membersCount,
    },
  };
}

export function buildForumPostJsonLd(
  post: ForumPost,
  comments: ForumComment[] = []
) {
  const url = absoluteUrl(`/forum/objava/${post.slug}`);
  const publishedIso = new Date(post.createdAt).toISOString();

  const visibleComments = comments
    .filter((c) => !c.isDeleted && c.body.trim().length > 0)
    .slice(0, 15);

  return {
    "@context": "https://schema.org",
    "@type": "DiscussionForumPosting",
    "@id": `${url}#post`,
    headline: post.title,
    text: post.body || post.title,
    url,
    inLanguage: SITE_LANG,
    datePublished: publishedIso,
    articleSection: `z/${post.communitySlug}`,
    author: {
      "@type": "Person",
      name: post.authorName,
      alternateName: `@${post.authorUsername}`,
    },
    publisher: {
      "@id": `${SITE_URL}/#organization`,
    },
    isPartOf: {
      "@type": "WebPage",
      name: `z/${post.communitySlug} — ${post.communityName}`,
      url: absoluteUrl(`/forum/z/${post.communitySlug}`),
    },
    ...(post.linkUrl ? { sharedContent: { "@type": "WebPage", url: post.linkUrl } } : {}),
    interactionStatistic: [
      {
        "@type": "InteractionCounter",
        interactionType: "https://schema.org/LikeAction",
        userInteractionCount: post.upvotesCount,
      },
      {
        "@type": "InteractionCounter",
        interactionType: "https://schema.org/CommentAction",
        userInteractionCount: post.commentsCount,
      },
    ],
    ...(visibleComments.length > 0
      ? {
          comment: visibleComments.map((c) => ({
            "@type": "Comment",
            text: c.body,
            datePublished: new Date(c.createdAt).toISOString(),
            author: {
              "@type": "Person",
              name: c.authorName,
              alternateName: `@${c.authorUsername}`,
            },
            interactionStatistic: {
              "@type": "InteractionCounter",
              interactionType: "https://schema.org/LikeAction",
              userInteractionCount: c.upvotesCount,
            },
          })),
        }
      : {}),
  };
}

export function buildGameJsonLd() {
  const url = absoluteUrl("/igre");
  return {
    "@context": "https://schema.org",
    "@type": "VideoGame",
    "@id": `${url}#game`,
    name: "Kje je ta kraj? — Zemljevid Slovenije",
    description:
      "Interaktivna geografska igra spoznavanja slovenskih krajev na zemljevidu Slovenije z merjenjem oddaljenosti in lestvico najboljših.",
    url,
    inLanguage: SITE_LANG,
    genre: ["Educational", "Geography", "Trivia"],
    gamePlatform: "Web Browser",
    applicationCategory: "Game",
    operatingSystem: "Any",
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "EUR",
    },
    publisher: {
      "@id": `${SITE_URL}/#organization`,
    },
  };
}
