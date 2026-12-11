"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import {
  BookOpen,
  Brain,
  Database,
  Gamepad2,
  Menu,
  MessageSquare,
  School,
  Upload,
  User,
  X,
} from "lucide-react";
import { Show, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import { Logo } from "./logo";
import { useZapiski } from "@/components/providers/zapiski-provider";
import { PwaInstallButton } from "@/components/pwa/pwa-provider";

const NAV_LINKS = [
  { href: "/gradiva", label: "Gradiva", shortLabel: "Gradiva", icon: BookOpen },
  { href: "/ustanove", label: "Šole in faksi", shortLabel: "Šole", icon: School },
  { href: "/forum", label: "Forum", shortLabel: "Forum", icon: MessageSquare },
  { href: "/ucenje", label: "Učenje", shortLabel: "Učenje", icon: Brain },
  { href: "/igre", label: "Igre", shortLabel: "Igre", icon: Gamepad2 },
];

function DesktopNavLinks() {
  const pathname = usePathname();
  return (
    <nav
      className="hidden items-center gap-1 md:flex"
      aria-label="Glavna navigacija"
    >
      {NAV_LINKS.map((link) => {
        const active =
          pathname === link.href || pathname.startsWith(`${link.href}/`);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
              active
                ? "bg-stone-200/70 text-slate-900"
                : "text-stone-600 hover:bg-stone-200/40 hover:text-slate-900"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

function StaticDesktopNavLinks() {
  return (
    <nav
      className="hidden items-center gap-1 md:flex"
      aria-label="Glavna navigacija"
    >
      {NAV_LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="rounded-lg px-3.5 py-2 text-sm font-medium text-stone-600 transition-colors hover:bg-stone-200/40 hover:text-slate-900"
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}

function MobileDrawerLinks({ onClose }: { onClose: () => void }) {
  const pathname = usePathname();
  return (
    <div className="flex flex-col gap-1">
      {NAV_LINKS.map((link) => {
        const Icon = link.icon;
        const active =
          pathname === link.href || pathname.startsWith(`${link.href}/`);
        return (
          <Link
            key={link.href}
            href={link.href}
            onClick={onClose}
            className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
              active
                ? "bg-blue-50 text-blue-800"
                : "text-slate-800 hover:bg-stone-100"
            }`}
          >
            <Icon
              className={`h-4 w-4 shrink-0 ${
                active ? "text-blue-700" : "text-stone-400"
              }`}
            />
            {link.label}
          </Link>
        );
      })}
    </div>
  );
}

function StaticMobileDrawerLinks({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex flex-col gap-1">
      {NAV_LINKS.map((link) => {
        const Icon = link.icon;
        return (
          <Link
            key={link.href}
            href={link.href}
            onClick={onClose}
            className="flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-stone-100"
          >
            <Icon className="h-4 w-4 shrink-0 text-stone-400" />
            {link.label}
          </Link>
        );
      })}
    </div>
  );
}

function MobileBottomNavContent() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Mobilna navigacija"
      className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-stone-200/90 bg-[#FAF9F6]/95 backdrop-blur-md md:hidden"
    >
      <div className="mx-auto grid h-15 max-w-lg grid-cols-5 px-1">
        {NAV_LINKS.map((link) => {
          const Icon = link.icon;
          const active =
            pathname === link.href || pathname.startsWith(`${link.href}/`);
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-[11px] font-semibold transition-colors ${
                active
                  ? "text-blue-700"
                  : "text-stone-500 active:bg-stone-200/50 active:text-slate-900"
              }`}
            >
              <span
                className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
                  active ? "bg-blue-100/80 text-blue-700" : ""
                }`}
              >
                <Icon className="h-[18px] w-[18px]" />
              </span>
              <span className="truncate leading-none">{link.shortLabel}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function Navbar() {
  const { needsSeed, seedConvex, isConvexLive } = useZapiski();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  return (
    <>
      {isConvexLive && needsSeed && (
        <div className="bg-blue-700 px-4 py-2 text-center text-xs font-medium text-white">
          <span>Convex baza je povezana in prazna. </span>
          <button
            type="button"
            onClick={() => void seedConvex()}
            className="ml-2 mt-1 inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 font-semibold underline-offset-2 hover:bg-white/25 sm:mt-0"
          >
            <Database className="h-3 w-3" />
            Napolni začetne šole in zapiske
          </button>
        </div>
      )}
      <header className="pt-safe sticky top-0 z-40 border-b border-stone-200/80 bg-[#FAF9F6]/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:h-16 sm:px-6">
          <div className="flex items-center gap-8">
            <Logo />
            <Suspense fallback={<StaticDesktopNavLinks />}>
              <DesktopNavLinks />
            </Suspense>
          </div>

          <div className="hidden items-center gap-2.5 md:flex">
            <Link
              href="/nalozi"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-800"
            >
              <Upload className="h-4 w-4" />
              Naloži zapiske
            </Link>
            <Show when="signed-out">
              <SignInButton>
                <button
                  type="button"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-stone-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-stone-300 hover:bg-stone-50"
                >
                  Prijava
                </button>
              </SignInButton>
              <SignUpButton>
                <button
                  type="button"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
                >
                  Registracija
                </button>
              </SignUpButton>
            </Show>
            <Show when="signed-in">
              <Link
                href="/moj-racun"
                className="inline-flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-stone-300 hover:bg-stone-50"
              >
                <User className="h-4 w-4 text-stone-500" />
                Moj račun
              </Link>
              <UserButton />
            </Show>
          </div>

          {/* Mobile Quick Actions */}
          <div className="flex items-center gap-2 md:hidden">
            <Link
              href="/nalozi"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-blue-700 px-3 text-xs font-semibold text-white shadow-xs active:bg-blue-800"
            >
              <Upload className="h-3.5 w-3.5" />
              Naloži
            </Link>
            <Show when="signed-in">
              <UserButton />
            </Show>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-stone-200 bg-white text-slate-700 active:bg-stone-100"
              aria-label={mobileOpen ? "Zapri meni" : "Odpri meni"}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="fixed inset-0 z-50 md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobilni meni"
        >
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="pb-safe relative ml-auto flex h-full w-full max-w-xs flex-col overflow-y-auto bg-white shadow-2xl">
            <div className="flex h-14 items-center justify-between border-b border-stone-200/80 px-4">
              <Logo />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Zapri meni"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-stone-200 bg-white text-slate-700 active:bg-stone-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-1 flex-col justify-between p-4">
              <div className="space-y-4">
                <Suspense
                  fallback={
                    <StaticMobileDrawerLinks
                      onClose={() => setMobileOpen(false)}
                    />
                  }
                >
                  <MobileDrawerLinks onClose={() => setMobileOpen(false)} />
                </Suspense>

                <div className="border-t border-stone-200/80 pt-4">
                  <Show when="signed-out">
                    <div className="grid grid-cols-2 gap-2">
                      <SignInButton>
                        <button
                          type="button"
                          onClick={() => setMobileOpen(false)}
                          className="min-h-[44px] cursor-pointer rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-800 hover:bg-stone-50"
                        >
                          Prijava
                        </button>
                      </SignInButton>
                      <SignUpButton>
                        <button
                          type="button"
                          onClick={() => setMobileOpen(false)}
                          className="min-h-[44px] cursor-pointer rounded-xl bg-slate-900 px-3 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
                        >
                          Registracija
                        </button>
                      </SignUpButton>
                    </div>
                  </Show>
                  <Show when="signed-in">
                    <Link
                      href="/moj-racun"
                      onClick={() => setMobileOpen(false)}
                      className="flex min-h-[44px] items-center gap-3 rounded-xl border border-stone-200 bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-stone-100"
                    >
                      <User className="h-4 w-4 text-stone-500" />
                      Moj račun in shranjeno
                    </Link>
                  </Show>

                  <Link
                    href="/nalozi"
                    onClick={() => setMobileOpen(false)}
                    className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-blue-800"
                  >
                    <Upload className="h-4 w-4" />
                    Naloži zapiske
                  </Link>
                  <PwaInstallButton
                    variant="drawer"
                    onAfterClick={() => setMobileOpen(false)}
                  />
                </div>
              </div>

              <div className="mt-6 border-t border-stone-100 pt-4 text-xs text-stone-400">
                100 % brezplačno
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Persistent Mobile Bottom Navigation */}
      <Suspense fallback={null}>
        <MobileBottomNavContent />
      </Suspense>
    </>
  );
}
