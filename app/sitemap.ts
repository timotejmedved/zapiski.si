import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";
import { AVAILABLE_LESSONS } from "@/lib/learning";
import { SITE_URL } from "@/lib/seo";
import { getSitemapDynamicData } from "@/lib/seo-data";

const STATIC_CONTENT_LAST_MODIFIED = new Date("2026-12-08T12:00:00.000Z");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("hours");

  const { institutions, notes, forumCommunities, forumPosts } =
    await getSitemapDynamicData();

  const latestContentDate = new Date(
    Math.max(
      STATIC_CONTENT_LAST_MODIFIED.getTime(),
      ...notes.map((n) => n.createdAt),
      ...forumPosts.map((p) => p.createdAt)
    )
  );

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: latestContentDate,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${SITE_URL}/gradiva`,
      lastModified: latestContentDate,
      changeFrequency: "daily",
      priority: 0.95,
    },
    {
      url: `${SITE_URL}/ustanove`,
      lastModified: STATIC_CONTENT_LAST_MODIFIED,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/forum`,
      lastModified: latestContentDate,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/ucenje`,
      lastModified: STATIC_CONTENT_LAST_MODIFIED,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/igre`,
      lastModified: STATIC_CONTENT_LAST_MODIFIED,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/pogoji`,
      lastModified: STATIC_CONTENT_LAST_MODIFIED,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/zasebnost`,
      lastModified: STATIC_CONTENT_LAST_MODIFIED,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/piskotki`,
      lastModified: STATIC_CONTENT_LAST_MODIFIED,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/prijava-krsitve`,
      lastModified: STATIC_CONTENT_LAST_MODIFIED,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  const learningRoutes: MetadataRoute.Sitemap = AVAILABLE_LESSONS.map(
    (lesson) => ({
      url: `${SITE_URL}/ucenje/${lesson.slug}`,
      lastModified: STATIC_CONTENT_LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.85,
    })
  );

  const institutionRoutes: MetadataRoute.Sitemap = institutions.map((inst) => ({
    url: `${SITE_URL}/ustanove/${inst.slug}`,
    lastModified: STATIC_CONTENT_LAST_MODIFIED,
    changeFrequency: "weekly",
    priority: 0.75,
  }));

  const noteRoutes: MetadataRoute.Sitemap = notes.map((note) => ({
    url: `${SITE_URL}/gradiva/${note.slug}`,
    lastModified: new Date(note.createdAt),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const forumCommunityRoutes: MetadataRoute.Sitemap = forumCommunities.map(
    (c) => ({
      url: `${SITE_URL}/forum/z/${c.slug}`,
      lastModified: new Date(c.createdAt),
      changeFrequency: "daily",
      priority: 0.8,
    })
  );

  const forumPostRoutes: MetadataRoute.Sitemap = forumPosts.map((post) => ({
    url: `${SITE_URL}/forum/objava/${post.slug}`,
    lastModified: new Date(post.createdAt),
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [
    ...staticRoutes,
    ...learningRoutes,
    ...institutionRoutes,
    ...noteRoutes,
    ...forumCommunityRoutes,
    ...forumPostRoutes,
  ];
}
