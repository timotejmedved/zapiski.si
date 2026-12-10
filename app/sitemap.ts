import type { MetadataRoute } from "next";
import { SEED_INSTITUTIONS, SEED_NOTES } from "@/lib/seed-data";
import { SEED_FORUM_COMMUNITIES, SEED_FORUM_POSTS } from "@/lib/forum-seed";
import { AVAILABLE_LESSONS } from "@/lib/learning";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://zapiski.si";
  const staticRoutes = [
    "",
    "/gradiva",
    "/ustanove",
    "/forum",
    "/ucenje",
    "/igre",
    "/nalozi",
    "/pogoji",
    "/zasebnost",
    "/prijava-krsitve",
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.8,
  }));

  const institutionRoutes = SEED_INSTITUTIONS.map((inst) => ({
    url: `${baseUrl}/ustanove/${inst.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  const noteRoutes = SEED_NOTES.map((note) => ({
    url: `${baseUrl}/gradiva/${note.slug}`,
    lastModified: new Date(note.createdAt),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const forumCommunityRoutes = SEED_FORUM_COMMUNITIES.map((c) => ({
    url: `${baseUrl}/forum/z/${c.slug}`,
    lastModified: new Date(c.createdAt),
    changeFrequency: "daily" as const,
    priority: 0.75,
  }));

  const forumPostRoutes = SEED_FORUM_POSTS.map((post) => ({
    url: `${baseUrl}/forum/objava/${post.slug}`,
    lastModified: new Date(post.createdAt),
    changeFrequency: "weekly" as const,
    priority: 0.65,
  }));

  const learningRoutes = AVAILABLE_LESSONS.map((lesson) => ({
    url: `${baseUrl}/ucenje/${lesson.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.8,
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
