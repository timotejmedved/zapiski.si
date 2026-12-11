"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import Link from "next/link";
import Script from "next/script";
import { Cookie, ShieldCheck, SlidersHorizontal, X } from "lucide-react";

const CONSENT_STORAGE_KEY = "zapiski_cookie_consent_v1";
const CONSENT_VERSION = 1;
const GTM_ID = "GTM-MV36KQQM";
const SSR_SENTINEL = "__ssr__";

export interface CookieConsentState {
  version: number;
  necessary: true;
  analytics: boolean;
  updatedAt: string;
}

interface CookieConsentContextValue {
  consent: CookieConsentState | null;
  hasConsented: boolean;
  analyticsAllowed: boolean;
  openSettings: () => void;
  closeSettings: () => void;
  acceptAll: () => void;
  rejectOptional: () => void;
  savePreferences: (analytics: boolean) => void;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const CookieConsentContext = createContext<CookieConsentContextValue | null>(
  null
);

const consentListeners = new Set<() => void>();

function subscribeConsentStore(callback: () => void) {
  consentListeners.add(callback);
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === CONSENT_STORAGE_KEY) {
      callback();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    consentListeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getConsentSnapshot(): string {
  if (typeof window === "undefined") return SSR_SENTINEL;
  try {
    return window.localStorage.getItem(CONSENT_STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

function getConsentServerSnapshot(): string {
  return SSR_SENTINEL;
}

function writeConsentStorage(state: CookieConsentState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private browsing errors
  }
  consentListeners.forEach((listener) => listener());
}

function parseConsent(raw: string): CookieConsentState | null {
  if (!raw || raw === SSR_SENTINEL) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<CookieConsentState>;
    if (
      parsed &&
      parsed.version === CONSENT_VERSION &&
      typeof parsed.analytics === "boolean"
    ) {
      return {
        version: CONSENT_VERSION,
        necessary: true,
        analytics: parsed.analytics,
        updatedAt:
          typeof parsed.updatedAt === "string"
            ? parsed.updatedAt
            : new Date().toISOString(),
      };
    }
  } catch {
    return null;
  }
  return null;
}

function clearAnalyticsCookies() {
  if (typeof document === "undefined" || typeof window === "undefined") return;

  const cookieNames = document.cookie
    .split(";")
    .map((entry) => entry.trim().split("=")[0])
    .filter(
      (name) =>
        name === "_ga" ||
        name === "_gid" ||
        name === "_gat" ||
        name.startsWith("_ga_") ||
        name.startsWith("_gat_") ||
        name.startsWith("_gcl_")
    );

  if (cookieNames.length === 0) return;

  const hostParts = window.location.hostname.split(".");
  const domains = new Set<string>(["", window.location.hostname]);
  if (hostParts.length >= 2) {
    domains.add(`.${hostParts.slice(-2).join(".")}`);
    domains.add(`.${window.location.hostname}`);
  }

  for (const name of cookieNames) {
    for (const domain of domains) {
      const domainAttr = domain ? `; domain=${domain}` : "";
      document.cookie = `${name}=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT${domainAttr}`;
    }
  }
}

function syncGoogleConsent(analytics: boolean) {
  if (typeof window === "undefined") return;
  if (typeof window.gtag === "function") {
    window.gtag("consent", "update", {
      analytics_storage: analytics ? "granted" : "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
  }
  if (!analytics) {
    clearAnalyticsCookies();
  }
}

export function CookieConsentProvider({ children }: { children: ReactNode }) {
  const rawSnapshot = useSyncExternalStore(
    subscribeConsentStore,
    getConsentSnapshot,
    getConsentServerSnapshot
  );

  const isClient = rawSnapshot !== SSR_SENTINEL;
  const consent = useMemo(() => parseConsent(rawSnapshot), [rawSnapshot]);

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [draftAnalytics, setDraftAnalytics] = useState(false);

  const analyticsAllowed = consent?.analytics === true;

  const openSettings = useCallback(() => {
    setDraftAnalytics(consent?.analytics ?? false);
    setIsSettingsOpen(true);
  }, [consent]);

  const closeSettings = useCallback(() => {
    setIsSettingsOpen(false);
  }, []);

  const savePreferences = useCallback((analytics: boolean) => {
    const nextState: CookieConsentState = {
      version: CONSENT_VERSION,
      necessary: true,
      analytics,
      updatedAt: new Date().toISOString(),
    };
    writeConsentStorage(nextState);
    syncGoogleConsent(analytics);
    setIsSettingsOpen(false);
  }, []);

  const acceptAll = useCallback(() => {
    savePreferences(true);
  }, [savePreferences]);

  const rejectOptional = useCallback(() => {
    savePreferences(false);
  }, [savePreferences]);

  useEffect(() => {
    if (!isSettingsOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsSettingsOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isSettingsOpen]);

  const contextValue = useMemo<CookieConsentContextValue>(
    () => ({
      consent,
      hasConsented: consent !== null,
      analyticsAllowed,
      openSettings,
      closeSettings,
      acceptAll,
      rejectOptional,
      savePreferences,
    }),
    [
      consent,
      analyticsAllowed,
      openSettings,
      closeSettings,
      acceptAll,
      rejectOptional,
      savePreferences,
    ]
  );

  const showBanner = isClient && consent === null && !isSettingsOpen;

  return (
    <CookieConsentContext.Provider value={contextValue}>
      {children}

      {analyticsAllowed && (
        <>
          <Script id="google-analytics-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              window.gtag = gtag;
              gtag('consent', 'default', {
                analytics_storage: 'granted',
                ad_storage: 'denied',
                ad_user_data: 'denied',
                ad_personalization: 'denied',
              });
              gtag('js', new Date());
              window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
            `}
          </Script>
          <Script
            id="google-tag-manager"
            src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`}
            strategy="afterInteractive"
          />
        </>
      )}

      {showBanner && (
        <aside
          role="region"
          aria-label="Obvestilo o piškotkih"
          className="fixed inset-x-0 bottom-0 z-50 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] sm:p-5 sm:pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))]"
        >
          <div className="mx-auto max-w-4xl rounded-2xl border border-stone-200 bg-white/95 p-4 shadow-xl shadow-slate-900/10 backdrop-blur-md sm:p-5">
            <div className="flex flex-col gap-3.5 md:flex-row md:items-center md:justify-between">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <Cookie className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-sm font-bold text-slate-900">
                    Piškotki in zasebnost na Zapiski.si
                  </h2>
                  <p className="text-xs leading-relaxed text-stone-600 sm:text-sm">
                    Uporabljamo nujne piškotke in lokalno shrambo za prijavo ter
                    delovanje strani. Z vašim soglasjem uporabljamo tudi
                    analitične piškotke (Google Analytics / GTM) za izboljšanje
                    platforme. Več v{" "}
                    <Link
                      href="/piskotki"
                      className="font-semibold text-blue-700 underline underline-offset-2 hover:text-blue-800"
                    >
                      Politiki piškotkov
                    </Link>{" "}
                    in{" "}
                    <Link
                      href="/zasebnost"
                      className="font-semibold text-blue-700 underline underline-offset-2 hover:text-blue-800"
                    >
                      Politiki zasebnosti
                    </Link>
                    .
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center md:shrink-0">
                <button
                  type="button"
                  onClick={openSettings}
                  className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-700 transition-colors hover:bg-stone-50 sm:px-3.5 sm:text-sm"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Prilagodi
                </button>
                <button
                  type="button"
                  onClick={rejectOptional}
                  className="min-h-[40px] cursor-pointer rounded-xl border border-stone-300 bg-stone-100 px-3 py-2 text-xs font-semibold text-slate-900 transition-colors hover:bg-stone-200 sm:px-3.5 sm:text-sm"
                >
                  Samo nujni
                </button>
                <button
                  type="button"
                  onClick={acceptAll}
                  className="col-span-2 min-h-[42px] cursor-pointer rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800 sm:col-span-1 sm:min-h-[40px] sm:text-sm"
                >
                  Sprejmi vse
                </button>
              </div>
            </div>
          </div>
        </aside>
      )}

      {isSettingsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-settings-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              closeSettings();
            }
          }}
        >
          <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-stone-200 bg-white p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] shadow-2xl sm:rounded-2xl sm:p-6 sm:pb-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h2
                    id="cookie-settings-title"
                    className="text-lg font-extrabold text-slate-900"
                  >
                    Nastavitve piškotkov
                  </h2>
                  <p className="text-xs text-stone-500">
                    Svojo izbiro lahko kadar koli spremenite.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeSettings}
                aria-label="Zapri nastavitve piškotkov"
                className="rounded-lg p-1.5 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-3">
              <div className="rounded-xl border border-stone-200 bg-[#FAF9F6] p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Nujni piškotki in lokalna shramba
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-stone-600">
                      Potrebni za osnovno delovanje strani, varno prijavo
                      (Clerk), shranjevanje napredka učenja, zaznamkov in vaše
                      izbire glede piškotkov. Teh ni mogoče izklopiti.
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-700">
                    Vedno aktivno
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-stone-200 bg-white p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Analitični piškotki (Google Analytics / GTM)
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-stone-600">
                      Pomagajo nam razumeti, katera gradiva in funkcionalnosti
                      so najbolj uporabne (Google Tag Manager{" "}
                      <span className="font-mono">{GTM_ID}</span>). Oglasnih
                      piškotkov ne uporabljamo.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={draftAnalytics}
                    aria-label="Dovoli analitične piškotke"
                    onClick={() => setDraftAnalytics((prev) => !prev)}
                    className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                      draftAnalytics ? "bg-blue-700" : "bg-stone-300"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                        draftAnalytics ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-stone-500">
                Za osnovno merjenje obiska uporabljamo tudi{" "}
                <strong className="font-semibold text-stone-700">
                  Cloudflare Web Analytics
                </strong>
                , ki deluje brez piškotkov in ne sledi posameznim uporabnikom.
                Podrobnosti so navedene v{" "}
                <Link
                  href="/piskotki"
                  onClick={closeSettings}
                  className="font-semibold text-blue-700 underline underline-offset-2"
                >
                  Politiki piškotkov
                </Link>
                .
              </p>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2 border-t border-stone-200/80 pt-4 sm:mt-6 sm:flex sm:flex-wrap sm:items-center sm:justify-end">
              <button
                type="button"
                onClick={rejectOptional}
                className="min-h-[42px] cursor-pointer rounded-xl border border-stone-300 bg-stone-100 px-3.5 py-2 text-xs font-semibold text-slate-900 transition-colors hover:bg-stone-200 sm:min-h-0 sm:text-sm"
              >
                Samo nujni
              </button>
              <button
                type="button"
                onClick={() => savePreferences(draftAnalytics)}
                className="min-h-[42px] cursor-pointer rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-800 transition-colors hover:bg-blue-100 sm:min-h-0 sm:text-sm"
              >
                Shrani izbiro
              </button>
              <button
                type="button"
                onClick={acceptAll}
                className="col-span-2 min-h-[44px] cursor-pointer rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800 sm:col-span-1 sm:min-h-0 sm:text-sm"
              >
                Sprejmi vse
              </button>
            </div>
          </div>
        </div>
      )}
    </CookieConsentContext.Provider>
  );
}

export function useCookieConsent() {
  const ctx = useContext(CookieConsentContext);
  if (!ctx) {
    throw new Error(
      "useCookieConsent must be used within a CookieConsentProvider"
    );
  }
  return ctx;
}

export function CookieSettingsButton({
  variant = "link",
  className,
}: {
  variant?: "link" | "button";
  className?: string;
}) {
  const { openSettings } = useCookieConsent();

  if (variant === "button") {
    return (
      <button
        type="button"
        onClick={openSettings}
        className={
          className ??
          "inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 cursor-pointer"
        }
      >
        <SlidersHorizontal className="h-4 w-4" />
        Spremeni nastavitve piškotkov
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={openSettings}
      className={className ?? "hover:text-blue-700 cursor-pointer text-left"}
    >
      Nastavitve piškotkov
    </button>
  );
}
