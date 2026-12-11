import type { MetadataRoute } from "next";
import { DEFAULT_DESCRIPTION, SITE_LANG, SITE_NAME } from "@/lib/seo";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Zapiski.si — Brezplačni zapiski za dijake in študente",
    short_name: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
    start_url: "/",
    scope: "/",
    display: "standalone",
    display_override: ["window-controls-overlay", "standalone", "minimal-ui"],
    background_color: "#FAF9F6",
    theme_color: "#FAF9F6",
    lang: SITE_LANG,
    dir: "ltr",
    categories: ["education", "books", "reference"],
    icons: [
      {
        src: "/icons/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icons/icon-maskable-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Gradiva",
        short_name: "Gradiva",
        description: "Brskaj po zapiskih, povzetkih in starih izpitih",
        url: "/gradiva",
        icons: [
          {
            src: "/icons/icon-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
        ],
      },
      {
        name: "Naloži zapiske",
        short_name: "Naloži",
        description: "Deli svoje zapiske s skupnostjo",
        url: "/nalozi",
        icons: [
          {
            src: "/icons/icon-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
        ],
      },
      {
        name: "Interaktivno učenje",
        short_name: "Učenje",
        description: "Odpri interaktivne vizualne lekcije",
        url: "/ucenje",
        icons: [
          {
            src: "/icons/icon-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
        ],
      },
      {
        name: "Forum",
        short_name: "Forum",
        description: "Razprave dijakov in študentov",
        url: "/forum",
        icons: [
          {
            src: "/icons/icon-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
        ],
      },
    ],
  };
}
