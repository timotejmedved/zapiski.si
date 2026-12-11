"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Bookmark,
  Check,
  ChevronDown,
  Compass,
  Flame,
  Home,
  Menu,
  Plus,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { useForum } from "@/components/providers/forum-provider";
import { useZapiski } from "@/components/providers/zapiski-provider";
import type { ForumCommunity } from "@/lib/types";
import { CommunityIcon } from "./community-icon";
import { CreateCommunityModal } from "./create-community-modal";

export type ForumFeedMode = "home" | "popular" | "saved" | "community";

interface ForumShellProps {
  activeMode: ForumFeedMode;
  activeCommunity?: ForumCommunity;
  onSelectMode?: (mode: "home" | "popular" | "saved") => void;
  children: React.ReactNode;
}

export function ForumShell({
  activeMode,
  activeCommunity,
  onSelectMode,
  children,
}: ForumShellProps) {
  const { requireAuth } = useZapiski();
  const {
    communities,
    posts,
    joinedCommunitySlugs,
    savedPostIds,
    toggleMembership,
  } = useForum();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [mobileRulesOpen, setMobileRulesOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileNavOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileNavOpen]);

  function openCreateCommunityModal() {
    setMobileNavOpen(false);
    if (!requireAuth()) return;
    setCreateModalOpen(true);
  }

  const joinedCommunities = communities.filter((c) =>
    joinedCommunitySlugs.has(c.slug)
  );

  const renderFeedLink = (
    mode: "home" | "popular" | "saved",
    label: string,
    icon: React.ReactNode,
    badge?: number
  ) => {
    const isActive = activeMode === mode;
    const classes = `flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? "bg-slate-900 text-white"
        : "text-stone-700 hover:bg-stone-200/60 hover:text-slate-900"
    }`;

    if (onSelectMode) {
      return (
        <button
          type="button"
          onClick={() => {
            onSelectMode(mode);
            setMobileNavOpen(false);
          }}
          className={classes}
        >
          <span className="flex items-center gap-2.5">
            {icon}
            {label}
          </span>
          {badge !== undefined && badge > 0 && (
            <span
              className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold ${
                isActive
                  ? "bg-white/20 text-white"
                  : "bg-stone-200 text-stone-700"
              }`}
            >
              {badge}
            </span>
          )}
        </button>
      );
    }

    const href =
      mode === "home"
        ? "/forum"
        : mode === "popular"
          ? "/forum?tab=popular"
          : "/forum?tab=saved";

    return (
      <Link
        href={href}
        onClick={() => setMobileNavOpen(false)}
        className={classes}
      >
        <span className="flex items-center gap-2.5">
          {icon}
          {label}
        </span>
        {badge !== undefined && badge > 0 && (
          <span className="rounded-full bg-stone-200 px-2 py-0.5 font-mono text-[11px] font-semibold text-stone-700">
            {badge}
          </span>
        )}
      </Link>
    );
  };

  const leftSidebarContent = (
    <div className="space-y-5">
      {/* Primary Feeds */}
      <div className="space-y-1">
        {renderFeedLink("home", "Domov", <Home className="h-4 w-4" />)}
        {renderFeedLink(
          "popular",
          "Priljubljeno",
          <Flame className="h-4 w-4" />
        )}
        {renderFeedLink(
          "saved",
          "Shranjeno",
          <Bookmark className="h-4 w-4" />,
          savedPostIds.size
        )}
      </div>

      {/* Joined Communities */}
      {joinedCommunities.length > 0 && (
        <div className="border-t border-stone-200/80 pt-4">
          <div className="px-2 text-[11px] font-bold uppercase tracking-wider text-stone-400">
            Moje skupnosti
          </div>
          <div className="mt-2 space-y-0.5">
            {joinedCommunities.map((c) => {
              const active =
                activeMode === "community" && activeCommunity?.slug === c.slug;
              return (
                <Link
                  key={c.id}
                  href={`/forum/z/${c.slug}`}
                  onClick={() => setMobileNavOpen(false)}
                  className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm transition-colors ${
                    active
                      ? "bg-blue-50 font-semibold text-blue-800"
                      : "text-stone-700 hover:bg-stone-200/50 hover:text-slate-900"
                  }`}
                >
                  <CommunityIcon
                    icon={c.icon}
                    accentColor={c.accentColor}
                    size="xs"
                  />
                  <span className="truncate">z/{c.slug}</span>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* All Communities */}
      <div className="border-t border-stone-200/80 pt-4">
        <div className="flex items-center justify-between px-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
            Skupnosti
          </span>
          <button
            type="button"
            onClick={openCreateCommunityModal}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-semibold text-blue-700 hover:bg-blue-50"
          >
            <Plus className="h-3 w-3" />
            Nova
          </button>
        </div>
        <div className="mt-2 space-y-0.5">
          {communities.map((c) => {
            const active =
              activeMode === "community" && activeCommunity?.slug === c.slug;
            return (
              <Link
                key={c.id}
                href={`/forum/z/${c.slug}`}
                onClick={() => setMobileNavOpen(false)}
                className={`flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-sm transition-colors ${
                  active
                    ? "bg-blue-50 font-semibold text-blue-800"
                    : "text-stone-700 hover:bg-stone-200/50 hover:text-slate-900"
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <CommunityIcon
                    icon={c.icon}
                    accentColor={c.accentColor}
                    size="xs"
                  />
                  <span className="truncate">z/{c.slug}</span>
                </span>
                <span className="font-mono text-[11px] text-stone-400">
                  {c.membersCount}
                </span>
              </Link>
            );
          })}
        </div>

        <button
          type="button"
          onClick={openCreateCommunityModal}
          className="mt-3 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 transition-colors hover:border-blue-400 hover:text-blue-700"
        >
          <Plus className="h-3.5 w-3.5" />
          Ustvari skupnost
        </button>
      </div>
    </div>
  );

  const isJoinedActiveCommunity = activeCommunity
    ? joinedCommunitySlugs.has(activeCommunity.slug)
    : false;

  return (
    <div className="mx-auto max-w-[1340px] px-3.5 py-4 sm:px-6 sm:py-6">
      {/* Mobile Communities Bar + Quick Feed Switcher */}
      <div className="mb-3.5 space-y-2.5 lg:hidden">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            className="inline-flex min-h-[40px] min-w-0 cursor-pointer items-center gap-2 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 shadow-2xs"
          >
            <Menu className="h-4 w-4 shrink-0 text-stone-500" />
            <span className="truncate">
              {activeCommunity
                ? `z/${activeCommunity.slug}`
                : "Skupnosti in viri"}
            </span>
          </button>

          <Link
            href={
              activeCommunity
                ? `/forum/nova?z=${activeCommunity.slug}`
                : "/forum/nova"
            }
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl bg-blue-700 px-3.5 py-2 text-sm font-semibold text-white shadow-2xs hover:bg-blue-800"
          >
            <Plus className="h-4 w-4" />
            Nova objava
          </Link>
        </div>

        {/* Inline Quick Feed Pills on Mobile */}
        {!activeCommunity && onSelectMode && (
          <div className="grid grid-cols-3 gap-1 rounded-xl border border-stone-200 bg-white p-1">
            {(
              [
                { id: "home", label: "Domov", icon: Home },
                { id: "popular", label: "Priljubljeno", icon: Flame },
                {
                  id: "saved",
                  label:
                    savedPostIds.size > 0
                      ? `Shranjeno (${savedPostIds.size})`
                      : "Shranjeno",
                  icon: Bookmark,
                },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = activeMode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectMode(item.id)}
                  className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-slate-900 text-white"
                      : "text-stone-600 hover:bg-stone-100"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Collapsible Community Rules on Mobile/Tablet */}
        {activeCommunity && activeCommunity.rules.length > 0 && (
          <div className="rounded-xl border border-stone-200/90 bg-white xl:hidden">
            <button
              type="button"
              onClick={() => setMobileRulesOpen((v) => !v)}
              aria-expanded={mobileRulesOpen}
              className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-xs font-semibold text-stone-700"
            >
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-blue-700" />
                Pravila skupnosti z/{activeCommunity.slug} (
                {activeCommunity.rules.length})
              </span>
              <ChevronDown
                className={`h-4 w-4 text-stone-400 transition-transform ${
                  mobileRulesOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {mobileRulesOpen && (
              <ol className="space-y-2 border-t border-stone-100 px-3.5 py-3">
                {activeCommunity.rules.map((rule, idx) => (
                  <li
                    key={idx}
                    className="flex gap-2 text-xs leading-relaxed text-stone-600"
                  >
                    <span className="font-mono font-bold text-slate-900">
                      {idx + 1}.
                    </span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        )}
      </div>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Meni skupnosti foruma"
        >
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col overflow-y-auto bg-[#FAF9F6] p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                <Compass className="h-4 w-4 text-blue-700" />
                Forum Zapiski.si
              </span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-500 hover:bg-stone-100"
                aria-label="Zapri meni"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {leftSidebarContent}
          </div>
        </div>
      )}

      {/* 3-Column Reddit Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[230px_minmax(0,1fr)] xl:grid-cols-[230px_minmax(0,1fr)_300px]">
        {/* Left Sidebar (Desktop) */}
        <aside className="hidden lg:block">
          <div className="sticky top-22 max-h-[calc(100vh-6.5rem)] overflow-y-auto pr-1">
            {leftSidebarContent}
          </div>
        </aside>

        {/* Center Main Feed / Thread */}
        <div className="min-w-0">{children}</div>

        {/* Right Info Sidebar (XL Desktop) */}
        <aside className="hidden xl:block">
          <div className="sticky top-22 space-y-4">
            {activeCommunity ? (
              <>
                <div className="rounded-2xl border border-stone-200/90 bg-white p-5 shadow-2xs">
                  <div className="flex items-center gap-3">
                    <CommunityIcon
                      icon={activeCommunity.icon}
                      accentColor={activeCommunity.accentColor}
                      size="md"
                    />
                    <div className="min-w-0">
                      <h2 className="truncate text-base font-extrabold text-slate-900">
                        z/{activeCommunity.slug}
                      </h2>
                      <p className="truncate text-xs text-stone-500">
                        {activeCommunity.name}
                      </p>
                    </div>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-stone-600">
                    {activeCommunity.description}
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-3 border-y border-stone-100 py-3">
                    <div>
                      <div className="font-mono text-base font-bold text-slate-900">
                        {activeCommunity.membersCount.toLocaleString("sl-SI")}
                      </div>
                      <div className="text-xs text-stone-500">članov</div>
                    </div>
                    <div>
                      <div className="font-mono text-base font-bold text-slate-900">
                        {posts.filter(
                          (p) => p.communitySlug === activeCommunity.slug
                        ).length}
                      </div>
                      <div className="text-xs text-stone-500">objav</div>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-col gap-2">
                    <Link
                      href={`/forum/nova?z=${activeCommunity.slug}`}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
                    >
                      <Plus className="h-4 w-4" />
                      Ustvari objavo
                    </Link>
                    <button
                      type="button"
                      onClick={() => void toggleMembership(activeCommunity.id)}
                      className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
                        isJoinedActiveCommunity
                          ? "border-stone-200 bg-stone-100 text-slate-800 hover:bg-stone-200/70"
                          : "border-slate-900 bg-slate-900 text-white hover:bg-slate-800"
                      }`}
                    >
                      {isJoinedActiveCommunity ? (
                        <>
                          <Check className="h-4 w-4" />
                          Pridružen/a
                        </>
                      ) : (
                        <>
                          <Users className="h-4 w-4" />
                          Pridruži se skupnosti
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {activeCommunity.rules.length > 0 && (
                  <div className="rounded-2xl border border-stone-200/90 bg-white p-5 shadow-2xs">
                    <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-stone-500">
                      <ShieldCheck className="h-4 w-4 text-blue-700" />
                      Pravila z/{activeCommunity.slug}
                    </h3>
                    <ol className="mt-3 space-y-2.5">
                      {activeCommunity.rules.map((rule, idx) => (
                        <li
                          key={idx}
                          className="flex gap-2.5 border-b border-stone-100 pb-2.5 text-xs leading-relaxed text-stone-600 last:border-b-0 last:pb-0"
                        >
                          <span className="font-mono font-bold text-slate-900">
                            {idx + 1}.
                          </span>
                          <span>{rule}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="rounded-2xl border border-stone-200/90 bg-white p-5 shadow-2xs">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700">
                    Študentski & dijaški forum
                  </div>
                  <h2 className="mt-3 text-base font-extrabold text-slate-900">
                    Dobrodošli na Forumu Zapiski.si
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
                    Sprašuj o nalogah, izpitih, maturi in fakultetah, išči
                    manjkajoče zapiske ter glasuj za najboljše odgovore.
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-3 border-y border-stone-100 py-3">
                    <div>
                      <div className="font-mono text-base font-bold text-slate-900">
                        {communities.length}
                      </div>
                      <div className="text-xs text-stone-500">skupnosti</div>
                    </div>
                    <div>
                      <div className="font-mono text-base font-bold text-slate-900">
                        {posts.length}
                      </div>
                      <div className="text-xs text-stone-500">razprav</div>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-col gap-2">
                    <Link
                      href="/forum/nova"
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
                    >
                      <Plus className="h-4 w-4" />
                      Ustvari objavo
                    </Link>
                    <button
                      type="button"
                      onClick={openCreateCommunityModal}
                      className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-stone-50"
                    >
                      Ustvari skupnost
                    </button>
                  </div>
                </div>

                {/* Popular Communities Leaderboard */}
                <div className="rounded-2xl border border-stone-200/90 bg-white p-5 shadow-2xs">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                    Priljubljene skupnosti
                  </h3>
                  <div className="mt-3 space-y-3">
                    {communities.slice(0, 6).map((c) => {
                      const joined = joinedCommunitySlugs.has(c.slug);
                      return (
                        <div
                          key={c.id}
                          className="flex items-center justify-between gap-2"
                        >
                          <Link
                            href={`/forum/z/${c.slug}`}
                            className="flex min-w-0 items-center gap-2.5 group"
                          >
                            <CommunityIcon
                              icon={c.icon}
                              accentColor={c.accentColor}
                              size="sm"
                            />
                            <div className="min-w-0">
                              <div className="truncate text-xs font-bold text-slate-900 group-hover:text-blue-700">
                                z/{c.slug}
                              </div>
                              <div className="text-[11px] text-stone-500">
                                {c.membersCount.toLocaleString("sl-SI")} članov
                              </div>
                            </div>
                          </Link>
                          <button
                            type="button"
                            onClick={() => void toggleMembership(c.id)}
                            className={`shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                              joined
                                ? "bg-stone-100 text-stone-700 hover:bg-stone-200"
                                : "bg-blue-50 text-blue-700 hover:bg-blue-100"
                            }`}
                          >
                            {joined ? "Član" : "Pridruži se"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        </aside>
      </div>

      <CreateCommunityModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
      />
    </div>
  );
}
