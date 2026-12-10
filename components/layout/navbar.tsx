"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";
import { Menu, Upload, User, X, Database } from "lucide-react";
import { Show, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import { Logo } from "./logo";
import { useZapiski } from "@/components/providers/zapiski-provider";

const NAV_LINKS = [
  { href: "/gradiva", label: "Gradiva" },
  { href: "/ustanove", label: "Šole in faksi" },
  { href: "/forum", label: "Forum" },
  { href: "/ucenje", label: "Učenje" },
  { href: "/igre", label: "Igre" },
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

export function Navbar() {
  const { needsSeed, seedConvex, isConvexLive } = useZapiski();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {isConvexLive && needsSeed && (
        <div className="bg-blue-700 px-4 py-2 text-center text-xs font-medium text-white">
          <span>Convex baza je povezana in prazna. </span>
          <button
            type="button"
            onClick={() => void seedConvex()}
            className="ml-2 inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 font-semibold underline-offset-2 hover:bg-white/25"
          >
            <Database className="h-3 w-3" />
            Napolni začetne šole in zapiske
          </button>
        </div>
      )}
      <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-[#FAF9F6]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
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

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-stone-200 bg-white text-slate-700 md:hidden"
            aria-label="Odpri meni"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-stone-200 bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col gap-1.5">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-stone-100"
                >
                  {link.label}
                </Link>
              ))}
              <Show when="signed-out">
                <div className="mt-1 flex gap-2">
                  <SignInButton>
                    <button
                      type="button"
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 cursor-pointer rounded-lg border border-stone-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-stone-50"
                    >
                      Prijava
                    </button>
                  </SignInButton>
                  <SignUpButton>
                    <button
                      type="button"
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 cursor-pointer rounded-lg bg-slate-900 px-3 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
                    >
                      Registracija
                    </button>
                  </SignUpButton>
                </div>
              </Show>
              <Show when="signed-in">
                <div className="flex items-center justify-between rounded-lg px-3 py-2">
                  <Link
                    href="/moj-racun"
                    onClick={() => setMobileOpen(false)}
                    className="text-sm font-medium text-slate-800 hover:text-blue-700"
                  >
                    Moj račun
                  </Link>
                  <UserButton />
                </div>
              </Show>
              <Link
                href="/nalozi"
                onClick={() => setMobileOpen(false)}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white"
              >
                <Upload className="h-4 w-4" />
                Naloži zapiske
              </Link>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
