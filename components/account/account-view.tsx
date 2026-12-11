"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Bookmark, LogOut, MessageSquare, Upload, User } from "lucide-react";
import { SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import { useZapiski } from "@/components/providers/zapiski-provider";
import { useForum } from "@/components/providers/forum-provider";
import { NoteCard } from "@/components/notes/note-card";
import { ForumPostCard } from "@/components/forum/forum-post-card";
import { useNowMs } from "@/components/forum/use-now-ms";

export function AccountView() {
  const { user, signOut, notes, bookmarkedNoteIds } = useZapiski();
  const { posts: forumPosts, communities, savedPostIds } = useForum();

  const [tab, setTab] = useState<"saved" | "uploaded" | "forum">("saved");
  const nowMs = useNowMs();

  const savedNotes = useMemo(
    () => notes.filter((n) => bookmarkedNoteIds.has(n.id)),
    [notes, bookmarkedNoteIds]
  );

  const myNotes = useMemo(() => {
    if (!user) return [];
    return notes.filter(
      (n) => n.authorId === user.id || n.authorUsername === user.username
    );
  }, [notes, user]);

  const myForumPosts = useMemo(() => {
    if (!user) return [];
    return forumPosts.filter(
      (p) =>
        p.authorId === user.id ||
        p.authorUsername === user.username ||
        savedPostIds.has(p.id)
    );
  }, [forumPosts, savedPostIds, user]);

  const communitiesBySlug = useMemo(() => {
    const map = new Map<string, (typeof communities)[number]>();
    for (const c of communities) map.set(c.slug, c);
    return map;
  }, [communities]);

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-stone-200/90 bg-white p-6 shadow-2xs sm:p-8">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
            <User className="h-5 w-5" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900">
            Ustvari profil ali se prijavi
          </h1>
          <p className="mt-1.5 text-sm text-stone-600">
            Shranjuj priljubljene zapiske, objavljaj pod svojim imenom in spremljaj
            zahvale skupnosti. Popolnoma brezplačno.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <SignInButton>
              <button
                type="button"
                className="flex-1 cursor-pointer rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
              >
                Prijava
              </button>
            </SignInButton>
            <SignUpButton>
              <button
                type="button"
                className="flex-1 cursor-pointer rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-stone-50"
              >
                Registracija
              </button>
            </SignUpButton>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-10">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-stone-200/90 bg-white p-4 sm:flex-row sm:items-center sm:p-6">
        <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
          <div className="shrink-0">
            <UserButton />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-lg font-extrabold text-slate-900 sm:text-xl">
                {user.displayName}
              </h1>
              <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                {user.plan === "pro" ? "Pro" : "Brezplačen račun"}
              </span>
            </div>
            <p className="mt-0.5 truncate text-xs text-stone-500 sm:text-sm">
              {user.email} · @{user.username}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-2.5">
          <Link
            href="/nalozi"
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800 sm:min-h-0 sm:px-4 sm:text-sm"
          >
            <Upload className="h-4 w-4" />
            Naloži zapisek
          </Link>
          <button
            type="button"
            onClick={signOut}
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-stone-200 px-3.5 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50 sm:min-h-0 sm:text-sm"
          >
            <LogOut className="h-4 w-4" />
            Odjava
          </button>
        </div>
      </div>

      {/* Tabs (horizontally scrollable on mobile) */}
      <div className="-mx-4 mt-6 flex gap-2 overflow-x-auto border-b border-stone-200 px-4 pb-3 no-scrollbar sm:mx-0 sm:mt-7 sm:px-0">
        <button
          type="button"
          onClick={() => setTab("saved")}
          className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors sm:px-4 sm:text-sm ${
            tab === "saved"
              ? "bg-slate-900 text-white"
              : "text-stone-600 hover:bg-stone-200/50"
          }`}
        >
          <Bookmark className="h-4 w-4" />
          Shranjeni zapiski ({savedNotes.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("uploaded")}
          className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors sm:px-4 sm:text-sm ${
            tab === "uploaded"
              ? "bg-slate-900 text-white"
              : "text-stone-600 hover:bg-stone-200/50"
          }`}
        >
          <Upload className="h-4 w-4" />
          Moji naloženi ({myNotes.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("forum")}
          className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors sm:px-4 sm:text-sm ${
            tab === "forum"
              ? "bg-slate-900 text-white"
              : "text-stone-600 hover:bg-stone-200/50"
          }`}
        >
          <MessageSquare className="h-4 w-4" />
          Forum ({myForumPosts.length})
        </button>
      </div>

      <div className="mt-6">
        {tab === "saved" ? (
          savedNotes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center">
              <p className="text-base font-bold text-slate-900">
                Še nimaš shranjenih zapiskov
              </p>
              <p className="mt-1 text-sm text-stone-600">
                Klikni ikono zaznamka na kateremkoli zapisku, da ga hitro najdeš
                pred testom ali izpitom.
              </p>
              <Link
                href="/gradiva"
                className="mt-4 inline-flex rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
              >
                Razišči gradiva
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {savedNotes.map((note) => (
                <NoteCard key={note.id} note={note} />
              ))}
            </div>
          )
        ) : tab === "uploaded" ? (
          myNotes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center">
              <p className="text-base font-bold text-slate-900">
                Še nisi naložil/a nobenega zapiska
              </p>
              <p className="mt-1 text-sm text-stone-600">
                Deli svoje zapiske ali povzetke s sošolci in kolegi na faksu.
              </p>
              <Link
                href="/nalozi"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white"
              >
                <Upload className="h-4 w-4" />
                Naloži prvi zapisek
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {myNotes.map((note) => (
                <NoteCard key={note.id} note={note} />
              ))}
            </div>
          )
        ) : myForumPosts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center">
            <p className="text-base font-bold text-slate-900">
              Še nimaš objav ali shranjenih razprav na forumu
            </p>
            <p className="mt-1 text-sm text-stone-600">
              Sodeluj v skupnostih, zastavljaj vprašanja ali shrani koristne
              razprave.
            </p>
            <Link
              href="/forum"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white"
            >
              <MessageSquare className="h-4 w-4" />
              Odpri forum
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {myForumPosts.map((post) => (
              <ForumPostCard
                key={post.id}
                post={post}
                community={communitiesBySlug.get(post.communitySlug)}
                nowMs={nowMs}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
