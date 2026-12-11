import {
  OG_IMAGE_CONTENT_TYPE,
  OG_IMAGE_SIZE,
  renderBrandedOgImage,
} from "@/lib/og-image";
import { DEFAULT_OG_IMAGE_ALT } from "@/lib/seo";

export const alt = DEFAULT_OG_IMAGE_ALT;
export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;

export default async function Image() {
  return renderBrandedOgImage({
    badge: "Brezplačna knjižnica za Slovenijo",
    title: "Zapiski, povzetki in stari izpiti za dijake in študente",
    subtitle:
      "Najdi in deli kakovostna učna gradiva, interaktivne lekcije ter razprave za slovenske srednje šole in fakultete.",
    pills: ["Srednje šole in matura", "Fakultete", "Interaktivno učenje"],
    accent: "blue",
  });
}
