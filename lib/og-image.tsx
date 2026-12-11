import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const OG_IMAGE_SIZE = {
  width: 1200,
  height: 630,
};

export const OG_IMAGE_CONTENT_TYPE = "image/png";

export type OgAccent = "blue" | "violet" | "emerald" | "amber" | "rose";

const ACCENT_MAP: Record<
  OgAccent,
  { bar: string; badgeBg: string; badgeText: string; badgeBorder: string }
> = {
  blue: {
    bar: "#1D4ED8",
    badgeBg: "#EFF6FF",
    badgeText: "#1D4ED8",
    badgeBorder: "#BFDBFE",
  },
  violet: {
    bar: "#6D28D9",
    badgeBg: "#F5F3FF",
    badgeText: "#6D28D9",
    badgeBorder: "#DDD6FE",
  },
  emerald: {
    bar: "#047857",
    badgeBg: "#ECFDF5",
    badgeText: "#047857",
    badgeBorder: "#A7F3D0",
  },
  amber: {
    bar: "#B45309",
    badgeBg: "#FFFBEB",
    badgeText: "#B45309",
    badgeBorder: "#FDE68A",
  },
  rose: {
    bar: "#BE123C",
    badgeBg: "#FFF1F2",
    badgeText: "#BE123C",
    badgeBorder: "#FECDD3",
  },
};

let cachedLogoSrc: string | null = null;

async function getLogoDataUrl(): Promise<string> {
  if (cachedLogoSrc) return cachedLogoSrc;
  const logoBuffer = await readFile(join(process.cwd(), "public", "logo.png"));
  cachedLogoSrc = `data:image/png;base64,${logoBuffer.toString("base64")}`;
  return cachedLogoSrc;
}

function clampText(value: string, maxChars: number): string {
  const normalized = value.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxChars) return normalized;
  const sliced = normalized.slice(0, maxChars - 1);
  const lastSpace = sliced.lastIndexOf(" ");
  const boundary =
    lastSpace > maxChars * 0.6 ? sliced.slice(0, lastSpace) : sliced;
  return `${boundary.replace(/[,;:\-–—]+$/, "").trimEnd()}…`;
}

export interface BrandedOgCardOptions {
  badge?: string;
  title: string;
  subtitle?: string;
  pills?: string[];
  accent?: OgAccent;
  footerRight?: string;
}

export async function renderBrandedOgImage({
  badge,
  title,
  subtitle,
  pills = [],
  accent = "blue",
  footerRight = "zapiski.si",
}: BrandedOgCardOptions): Promise<ImageResponse> {
  const logoSrc = await getLogoDataUrl();
  const palette = ACCENT_MAP[accent];
  const displayTitle = clampText(title, 96);
  const displaySubtitle = subtitle ? clampText(subtitle, 165) : "";
  const titleFontSize =
    displayTitle.length > 68 ? 44 : displayTitle.length > 42 ? 52 : 60;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          backgroundColor: "#FAF9F6",
          padding: 44,
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            backgroundColor: "#FFFFFF",
            borderRadius: 28,
            border: "2px solid #E7E5E0",
            overflow: "hidden",
            boxShadow: "0 18px 40px rgba(15, 23, 42, 0.06)",
          }}
        >
          {/* Top accent bar */}
          <div
            style={{
              width: "100%",
              height: 10,
              backgroundColor: palette.bar,
              display: "flex",
            }}
          />

          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              padding: "42px 52px 40px 52px",
            }}
          >
            {/* Header row: brand + section badge */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                width: "100%",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={logoSrc}
                  width={48}
                  height={48}
                  alt=""
                  style={{ objectFit: "contain" }}
                />
                <div
                  style={{
                    display: "flex",
                    fontSize: 30,
                    fontWeight: 800,
                    letterSpacing: "-0.02em",
                    color: "#0F172A",
                  }}
                >
                  <span>Zapiski</span>
                  <span style={{ color: "#1D4ED8" }}>.si</span>
                </div>
              </div>

              {badge ? (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    padding: "10px 20px",
                    borderRadius: 999,
                    backgroundColor: palette.badgeBg,
                    border: `1.5px solid ${palette.badgeBorder}`,
                    color: palette.badgeText,
                    fontSize: 21,
                    fontWeight: 700,
                  }}
                >
                  {clampText(badge, 36)}
                </div>
              ) : null}
            </div>

            {/* Center: headline and subtitle */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 18,
                marginTop: 12,
                marginBottom: 12,
              }}
            >
              <div
                style={{
                  display: "flex",
                  fontSize: titleFontSize,
                  fontWeight: 800,
                  lineHeight: 1.14,
                  letterSpacing: "-0.03em",
                  color: "#0F172A",
                }}
              >
                {displayTitle}
              </div>

              {displaySubtitle ? (
                <div
                  style={{
                    display: "flex",
                    fontSize: 25,
                    lineHeight: 1.42,
                    color: "#57534E",
                    fontWeight: 500,
                  }}
                >
                  {displaySubtitle}
                </div>
              ) : null}
            </div>

            {/* Footer row: metadata pills + domain */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                borderTop: "1.5px solid #F0EEE9",
                paddingTop: 22,
                gap: 16,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 10,
                }}
              >
                {pills.slice(0, 3).map((pill) => (
                  <div
                    key={pill}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      padding: "8px 16px",
                      borderRadius: 12,
                      backgroundColor: "#FAF9F6",
                      border: "1.5px solid #E7E5E0",
                      color: "#334155",
                      fontSize: 19,
                      fontWeight: 600,
                    }}
                  >
                    {clampText(pill, 34)}
                  </div>
                ))}
              </div>

              <div
                style={{
                  display: "flex",
                  fontSize: 22,
                  fontWeight: 700,
                  color: "#1D4ED8",
                  letterSpacing: "-0.01em",
                }}
              >
                {footerRight}
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...OG_IMAGE_SIZE,
    }
  );
}
