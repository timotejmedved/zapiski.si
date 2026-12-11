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
import Image from "next/image";
import { useOffline } from "next/offline";
import {
  Download,
  PlusSquare,
  Share,
  Smartphone,
  WifiOff,
  X,
} from "lucide-react";
import { useCookieConsent } from "@/components/legal/cookie-consent";

const INSTALL_DISMISSED_KEY = "zapiski_pwa_install_dismissed_v1";
const SSR_SENTINEL = "__ssr__";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt(): Promise<void>;
}

interface NavigatorWithStandalone extends Navigator {
  standalone?: boolean;
}

interface PwaContextValue {
  isStandalone: boolean;
  isIOS: boolean;
  isOffline: boolean;
  canPromptInstall: boolean;
  canShowInstallUi: boolean;
  promptInstall: () => Promise<void>;
  openInstallGuide: () => void;
}

const PwaContext = createContext<PwaContextValue | null>(null);

const dismissListeners = new Set<() => void>();

function subscribeDismissStore(callback: () => void) {
  dismissListeners.add(callback);
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === INSTALL_DISMISSED_KEY) {
      callback();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    dismissListeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getDismissSnapshot(): string {
  if (typeof window === "undefined") return SSR_SENTINEL;
  try {
    return window.localStorage.getItem(INSTALL_DISMISSED_KEY) ?? "";
  } catch {
    return "";
  }
}

function getDismissServerSnapshot(): string {
  return SSR_SENTINEL;
}

function persistInstallDismissed() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(INSTALL_DISMISSED_KEY, "1");
  } catch {
    // Ignore storage quota or private browsing errors
  }
  dismissListeners.forEach((listener) => listener());
}

function subscribeDisplayMode(callback: () => void) {
  const mediaQuery = window.matchMedia("(display-mode: standalone)");
  mediaQuery.addEventListener("change", callback);
  window.addEventListener("appinstalled", callback);
  return () => {
    mediaQuery.removeEventListener("change", callback);
    window.removeEventListener("appinstalled", callback);
  };
}

function getStandaloneSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as NavigatorWithStandalone;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    nav.standalone === true
  );
}

function getStandaloneServerSnapshot(): boolean {
  return false;
}

function subscribeNoop() {
  return () => {};
}

function getIsIOSSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent;
  const isAppleMobile = /iPad|iPhone|iPod/.test(ua);
  const isIPadOSDesktopMode =
    window.navigator.platform === "MacIntel" &&
    window.navigator.maxTouchPoints > 1;
  return isAppleMobile || isIPadOSDesktopMode;
}

function getIsIOSServerSnapshot(): boolean {
  return false;
}

export function PwaProvider({ children }: { children: ReactNode }) {
  const { hasConsented } = useCookieConsent();
  const isOffline = useOffline();

  const dismissSnapshot = useSyncExternalStore(
    subscribeDismissStore,
    getDismissSnapshot,
    getDismissServerSnapshot
  );
  const isClient = dismissSnapshot !== SSR_SENTINEL;
  const isDismissed = dismissSnapshot === "1";

  const detectedStandalone = useSyncExternalStore(
    subscribeDisplayMode,
    getStandaloneSnapshot,
    getStandaloneServerSnapshot
  );
  const isIOS = useSyncExternalStore(
    subscribeNoop,
    getIsIOSSnapshot,
    getIsIOSServerSnapshot
  );

  const [justInstalled, setJustInstalled] = useState(false);
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  const isStandalone = detectedStandalone || justInstalled;

  // Register Service Worker and check for updates when returning to the app
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
      return;
    }

    let registration: ServiceWorkerRegistration | undefined;
    let cancelled = false;

    const register = async () => {
      try {
        const reg = await navigator.serviceWorker.register("/sw.js", {
          scope: "/",
          updateViaCache: "none",
        });
        if (!cancelled) {
          registration = reg;
        }
      } catch {
        // Ignore service worker registration errors in restricted contexts
      }
    };

    void register();

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible" && registration) {
        void registration.update().catch(() => {});
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  // Capture Chromium's native install prompt event
  useEffect(() => {
    if (typeof window === "undefined") return;

    const onBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const onAppInstalled = () => {
      setDeferredPrompt(null);
      setJustInstalled(true);
      setIsGuideOpen(false);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  // Escape key closes the install guide dialog
  useEffect(() => {
    if (!isGuideOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsGuideOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isGuideOpen]);

  const dismissBanner = useCallback(() => {
    persistInstallDismissed();
  }, []);

  const openInstallGuide = useCallback(() => {
    setIsGuideOpen(true);
  }, []);

  const promptInstall = useCallback(async () => {
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === "accepted") {
          setJustInstalled(true);
        }
      } catch {
        // Prompt may already have been consumed
      } finally {
        setDeferredPrompt(null);
      }
      return;
    }

    setIsGuideOpen(true);
  }, [deferredPrompt]);

  const canPromptInstall = deferredPrompt !== null;
  const canShowInstallUi = isClient && !isStandalone && (canPromptInstall || isIOS);

  const showFloatingPrompt =
    canShowInstallUi && hasConsented && !isDismissed && !isGuideOpen;

  const contextValue = useMemo<PwaContextValue>(
    () => ({
      isStandalone,
      isIOS,
      isOffline,
      canPromptInstall,
      canShowInstallUi,
      promptInstall,
      openInstallGuide,
    }),
    [
      isStandalone,
      isIOS,
      isOffline,
      canPromptInstall,
      canShowInstallUi,
      promptInstall,
      openInstallGuide,
    ]
  );

  return (
    <PwaContext.Provider value={contextValue}>
      {isOffline && (
        <div
          role="status"
          aria-live="polite"
          className="border-b border-amber-200 bg-amber-50 px-4 py-2 pt-[calc(0.5rem+env(safe-area-inset-top,0px))] text-center text-xs font-medium text-amber-950"
        >
          <span className="inline-flex items-center justify-center gap-2">
            <WifiOff className="h-3.5 w-3.5 shrink-0 text-amber-700" />
            Brez internetne povezave — predpomnjene strani ostajajo na voljo.
          </span>
        </div>
      )}

      {children}

      {showFloatingPrompt && (
        <aside
          role="region"
          aria-label="Namestitev aplikacije Zapiski.si"
          className="fixed inset-x-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom,0px))] z-40 sm:left-auto sm:right-5 sm:w-[360px] md:bottom-5"
        >
          <div className="rounded-2xl border border-stone-200 bg-white/95 p-3.5 shadow-lg shadow-slate-900/10 backdrop-blur-md">
            <div className="flex items-start gap-3">
              <Image
                src="/icons/icon-192x192.png"
                alt=""
                width={44}
                height={44}
                className="h-11 w-11 shrink-0 rounded-xl border border-stone-200/80 bg-[#FAF9F6] p-1"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-bold text-slate-900">
                    Namesti Zapiski.si
                  </p>
                  <button
                    type="button"
                    onClick={dismissBanner}
                    aria-label="Skrij predlog za namestitev"
                    className="-mr-1 -mt-1 cursor-pointer rounded-lg p-1 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-stone-600">
                  Hiter dostop z začetnega zaslona in branje obiskanih gradiv
                  tudi brez povezave.
                </p>
                <div className="mt-2.5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void promptInstall()}
                    className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Namesti aplikacijo
                  </button>
                  <button
                    type="button"
                    onClick={dismissBanner}
                    className="min-h-[36px] cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-medium text-stone-500 transition-colors hover:bg-stone-100 hover:text-stone-800"
                  >
                    Kasneje
                  </button>
                </div>
              </div>
            </div>
          </div>
        </aside>
      )}

      {isGuideOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-guide-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setIsGuideOpen(false);
            }
          }}
        >
          <div className="w-full max-w-md rounded-t-3xl border border-stone-200 bg-white p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] shadow-2xl sm:rounded-2xl sm:p-6 sm:pb-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <Smartphone className="h-5 w-5" />
                </div>
                <div>
                  <h2
                    id="pwa-install-guide-title"
                    className="text-lg font-extrabold text-slate-900"
                  >
                    Namesti Zapiski.si
                  </h2>
                  <p className="text-xs text-stone-500">
                    Dodaj aplikacijo na začetni zaslon
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsGuideOpen(false)}
                aria-label="Zapri navodila za namestitev"
                className="cursor-pointer rounded-lg p-1.5 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-5 space-y-3 text-sm text-stone-700">
                <li className="flex items-start gap-3 rounded-xl border border-stone-200 bg-[#FAF9F6] p-3.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-700 font-mono text-xs font-bold text-white">
                    1
                  </span>
                  <div className="leading-relaxed">
                    V brskalniku Safari tapnite ikono za{" "}
                    <strong className="inline-flex items-center gap-1 font-semibold text-slate-900">
                      Deli
                      <Share className="h-3.5 w-3.5 text-blue-700" />
                    </strong>{" "}
                    v spodnji ali zgornji vrstici.
                  </div>
                </li>
                <li className="flex items-start gap-3 rounded-xl border border-stone-200 bg-[#FAF9F6] p-3.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-700 font-mono text-xs font-bold text-white">
                    2
                  </span>
                  <div className="leading-relaxed">
                    Izberite{" "}
                    <strong className="inline-flex items-center gap-1 font-semibold text-slate-900">
                      Dodaj na začetni zaslon
                      <PlusSquare className="h-3.5 w-3.5 text-blue-700" />
                    </strong>{" "}
                    in potrdite z <strong>Dodaj</strong>.
                  </div>
                </li>
              </ol>
            ) : (
              <div className="mt-5 rounded-xl border border-stone-200 bg-[#FAF9F6] p-4 text-sm leading-relaxed text-stone-700">
                V meniju brskalnika (ali z ikono za namestitev v naslovni
                vrstici) izberite{" "}
                <strong className="font-semibold text-slate-900">
                  Namesti aplikacijo
                </strong>{" "}
                oziroma{" "}
                <strong className="font-semibold text-slate-900">
                  Dodaj na začetni zaslon
                </strong>
                .
              </div>
            )}

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setIsGuideOpen(false)}
                className="min-h-[40px] cursor-pointer rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
              >
                Razumem
              </button>
            </div>
          </div>
        </div>
      )}
    </PwaContext.Provider>
  );
}

export function usePwa() {
  const ctx = useContext(PwaContext);
  if (!ctx) {
    throw new Error("usePwa must be used within a PwaProvider");
  }
  return ctx;
}

export function PwaInstallButton({
  variant = "footer",
  onAfterClick,
}: {
  variant?: "footer" | "drawer";
  onAfterClick?: () => void;
}) {
  const { isStandalone, canShowInstallUi, promptInstall } = usePwa();

  if (isStandalone) return null;

  // On desktop/Android without native prompt yet, still allow footer link to show guide if desired,
  // or keep drawer clean and show only when installable.
  if (variant === "drawer" && !canShowInstallUi) {
    return null;
  }

  const handleClick = () => {
    onAfterClick?.();
    void promptInstall();
  };

  if (variant === "drawer") {
    return (
      <button
        type="button"
        onClick={handleClick}
        className="mt-2.5 flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-stone-200 bg-[#FAF9F6] px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-stone-100"
      >
        <Download className="h-4 w-4 text-blue-700" />
        Namesti aplikacijo
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="cursor-pointer text-left hover:text-blue-700"
    >
      Namesti aplikacijo (PWA)
    </button>
  );
}
