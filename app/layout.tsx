import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { ZapiskiProvider } from "@/components/providers/zapiski-provider";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://zapiski.si"),
  title: {
    default: "Zapiski.si — Brezplačni zapiski za dijake in študente",
    template: "%s | Zapiski.si",
  },
  description:
    "Odprta slovenska knjižnica zapiskov, povzetkov, starih izpitov in maturitetnih gradiv za srednje šole in fakultete. 100 % brezplačno in brez oglasov.",
  keywords: [
    "zapiski",
    "študentski zapiski",
    "dijaški zapiski",
    "matura",
    "stari izpiti",
    "Slovenija",
    "fakulteta",
    "gimnazija",
  ],
  openGraph: {
    type: "website",
    locale: "sl_SI",
    siteName: "Zapiski.si",
    title: "Zapiski.si — Brezplačni zapiski za dijake in študente",
    description:
      "Najdi in deli kakovostne zapiske, povzetke ter stare izpite za slovenske srednje šole in fakultete.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="sl"
      className={`${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FAF9F6] text-slate-900">
        <ClerkProvider>
          <ZapiskiProvider>
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </ZapiskiProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
