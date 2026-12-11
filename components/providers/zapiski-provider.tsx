"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import {
  ConvexProvider,
  ConvexReactClient,
  useMutation,
  useQuery,
} from "convex/react";
import { useClerk, useUser } from "@clerk/nextjs";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import {
  SEED_COMMENTS,
  SEED_INSTITUTIONS,
  SEED_NOTES,
  SEED_SUBJECTS,
} from "@/lib/seed-data";
import { LiveForumBridge, LocalForumBridge } from "./forum-provider";
import { slugify } from "@/lib/constants";
import type {
  EducationLevel,
  Institution,
  NoteCategory,
  NoteComment,
  NoteItem,
  ReportReason,
  Subject,
  UserProfile,
} from "@/lib/types";

export interface CreateNoteInput {
  title: string;
  description: string;
  level: EducationLevel;
  category: NoteCategory;
  institutionSlug: string;
  programSlug?: string;
  customInstitutionName?: string;
  customInstitutionCity?: string;
  subjectSlug: string;
  customSubjectName?: string;
  yearLevel: string;
  academicYear: string;
  file?: File | null;
  previewMarkdown: string;
  pageCount: number;
}

export interface CreateSubjectInput {
  name: string;
  level: EducationLevel;
  institutionSlug?: string;
  programSlug?: string;
  category?: string;
}

export interface SubmitReportInput {
  noteId?: string;
  noteSlug?: string;
  reporterEmail?: string;
  reason: ReportReason;
  details: string;
}

export type FeedbackCategory =
  | "idea"
  | "bug"
  | "content"
  | "collaboration"
  | "other";

export interface SubmitFeedbackInput {
  category: FeedbackCategory;
  message: string;
  email?: string;
  name?: string;
  pagePath?: string;
}

export interface SubscribeNewsletterInput {
  email: string;
  level?: EducationLevel;
  source?: string;
}

export interface SubscribeNewsletterResult {
  status: "subscribed" | "already_subscribed" | "resubscribed";
  email: string;
}

interface ZapiskiContextValue {
  isConvexLive: boolean;
  isLoading: boolean;
  isAuthLoaded: boolean;
  needsSeed: boolean;
  seedConvex: () => Promise<void>;
  institutions: Institution[];
  subjects: Subject[];
  notes: NoteItem[];
  commentsByNoteId: Record<string, NoteComment[]>;
  user: UserProfile | null;
  votedNoteIds: Set<string>;
  bookmarkedNoteIds: Set<string>;
  requireAuth: () => boolean;
  signIn: (input: {
    displayName: string;
    email: string;
    level?: EducationLevel;
    institutionSlug?: string;
  }) => Promise<void>;
  signOut: () => void;
  toggleVote: (noteId: string) => Promise<void>;
  toggleBookmark: (noteId: string) => Promise<void>;
  incrementDownload: (noteId: string) => Promise<void>;
  addComment: (noteId: string, body: string) => Promise<void>;
  createSubject: (
    input: CreateSubjectInput
  ) => Promise<{ slug: string; name: string; alreadyExisted: boolean }>;
  createNote: (input: CreateNoteInput) => Promise<{ slug: string }>;
  submitReport: (input: SubmitReportInput) => Promise<void>;
  submitFeedback: (input: SubmitFeedbackInput) => Promise<void>;
  subscribeNewsletter: (
    input: SubscribeNewsletterInput
  ) => Promise<SubscribeNewsletterResult>;
  unsubscribeNewsletter: (email: string) => Promise<{ unsubscribed: boolean }>;
}

const ZapiskiContext = createContext<ZapiskiContextValue | null>(null);

const STORAGE_KEYS = {
  user: "zapiski_user_v2",
  voterId: "zapiski_voter_key_v2",
  notes: "zapiski_local_notes_v2",
  comments: "zapiski_local_comments_v2",
  votes: "zapiski_local_votes_v2",
  bookmarks: "zapiski_local_bookmarks_v2",
  institutions: "zapiski_local_institutions_v3",
  subjects: "zapiski_local_subjects_v3",
  newsletter: "zapiski_local_newsletter_v1",
  feedback: "zapiski_local_feedback_v1",
};

const storageListeners = new Set<() => void>();

function subscribeLocalStorage(callback: () => void) {
  storageListeners.add(callback);
  const onStorage = () => callback();
  window.addEventListener("storage", onStorage);
  return () => {
    storageListeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function writeLocalStorage(key: string, value: string | null) {
  if (typeof window === "undefined") return;
  if (value === null) {
    window.localStorage.removeItem(key);
  } else {
    window.localStorage.setItem(key, value);
  }
  storageListeners.forEach((cb) => cb());
}

function useLocalJson<T>(key: string, fallback: T): [T, (updater: T | ((prev: T) => T)) => void] {
  const raw = useSyncExternalStore(
    subscribeLocalStorage,
    () => (typeof window === "undefined" ? null : window.localStorage.getItem(key)),
    () => null
  );

  const value = useMemo(() => {
    if (!raw) return fallback;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }, [raw, fallback]);

  const setValue = useCallback(
    (updater: T | ((prev: T) => T)) => {
      const currentRaw =
        typeof window === "undefined" ? null : window.localStorage.getItem(key);
      let current = fallback;
      if (currentRaw) {
        try {
          current = JSON.parse(currentRaw) as T;
        } catch {
          current = fallback;
        }
      }
      const next =
        typeof updater === "function"
          ? (updater as (prev: T) => T)(current)
          : updater;
      writeLocalStorage(key, JSON.stringify(next));
    },
    [key, fallback]
  );

  return [value, setValue];
}

function getOrCreateAnonKey(): string {
  if (typeof window === "undefined") return "anon-ssr";
  const existing = window.localStorage.getItem(STORAGE_KEYS.voterId);
  if (existing) return existing;
  const created = `anon-${Math.random().toString(36).slice(2, 10)}`;
  window.localStorage.setItem(STORAGE_KEYS.voterId, created);
  return created;
}

function useStoredUser() {
  const { user: clerkUser, isLoaded: isAuthLoaded } = useUser();
  const { signOut: clerkSignOut, openSignIn } = useClerk();
  const anonKey = useSyncExternalStore(
    subscribeLocalStorage,
    getOrCreateAnonKey,
    () => "anon-ssr"
  );

  const user = useMemo<UserProfile | null>(() => {
    if (!clerkUser) return null;
    const email = clerkUser.primaryEmailAddress?.emailAddress ?? "";
    const displayName =
      clerkUser.fullName ||
      clerkUser.firstName ||
      clerkUser.username ||
      email.split("@")[0] ||
      "Uporabnik";
    const username =
      clerkUser.username || slugify(displayName) || clerkUser.id.slice(0, 12);

    return {
      id: clerkUser.id,
      email: email.toLowerCase(),
      displayName,
      username,
      plan: "free",
      role: "user",
      createdAt: clerkUser.createdAt?.getTime() ?? 0,
    };
  }, [clerkUser]);

  const signOutClerk = useCallback(() => {
    void clerkSignOut();
  }, [clerkSignOut]);

  const requireAuth = useCallback(() => {
    if (!clerkUser) {
      openSignIn();
      return false;
    }
    return true;
  }, [clerkUser, openSignIn]);

  const userKey = clerkUser?.id ?? anonKey;

  return { user, userKey, isAuthLoaded, signOutClerk, requireAuth };
}

function LiveConvexBridge({ children }: { children: React.ReactNode }) {
  const { user, userKey, isAuthLoaded, signOutClerk, requireAuth } =
    useStoredUser();
  const [seeding, setSeeding] = useState(false);

  const rawInstitutions = useQuery(api.institutions.list, {});
  const rawSubjects = useQuery(api.subjects.list, {});
  const rawNotes = useQuery(api.notes.list, { sort: "popular" });
  const interactions = useQuery(
    api.notes.getUserInteractions,
    user ? { userKey: user.id } : "skip"
  );

  const generateUploadUrl = useMutation(api.notes.generateUploadUrl);
  const createNoteMutation = useMutation(api.notes.create);
  const createInstitutionMutation = useMutation(api.institutions.create);
  const createSubjectMutation = useMutation(api.subjects.create);
  const toggleVoteMutation = useMutation(api.notes.toggleVote);
  const toggleBookmarkMutation = useMutation(api.notes.toggleBookmark);
  const incrementDownloadMutation = useMutation(api.notes.incrementDownload);
  const createCommentMutation = useMutation(api.comments.create);
  const createReportMutation = useMutation(api.reports.create);
  const submitFeedbackMutation = useMutation(api.feedback.submit);
  const subscribeNewsletterMutation = useMutation(api.newsletter.subscribe);
  const unsubscribeNewsletterMutation = useMutation(api.newsletter.unsubscribe);
  const upsertUserMutation = useMutation(api.users.upsertProfile);
  const seedMutation = useMutation(api.seed.seedInitialData);

  const isLoading =
    rawInstitutions === undefined ||
    rawSubjects === undefined ||
    rawNotes === undefined;

  const institutions: Institution[] = useMemo(
    () =>
      (rawInstitutions ?? []).map((inst) => ({
        id: String(inst._id),
        slug: inst.slug,
        name: inst.name,
        shortName: inst.shortName,
        type: inst.type,
        parentName: inst.parentName,
        city: inst.city,
        region: inst.region,
        address: inst.address,
        latitude: inst.latitude,
        longitude: inst.longitude,
        notesCount: inst.notesCount,
      })),
    [rawInstitutions]
  );

  const subjects: Subject[] = useMemo(
    () =>
      (rawSubjects ?? []).map((s) => ({
        id: String(s._id),
        slug: s.slug,
        name: s.name,
        level: s.level,
        institutionSlug: s.institutionSlug,
        category: s.category,
      })),
    [rawSubjects]
  );

  const notes: NoteItem[] = useMemo(
    () =>
      (rawNotes ?? []).map((n) => ({
        id: String(n._id),
        slug: n.slug,
        title: n.title,
        description: n.description,
        level: n.level,
        category: n.category,
        institutionSlug: n.institutionSlug,
        institutionName: n.institutionName,
        institutionShortName: n.institutionShortName,
        subjectSlug: n.subjectSlug,
        subjectName: n.subjectName,
        yearLevel: n.yearLevel,
        academicYear: n.academicYear,
        authorId: n.authorId,
        authorName: n.authorName,
        authorUsername: n.authorUsername,
        fileType: n.fileType,
        fileName: n.fileName,
        fileSizeBytes: n.fileSizeBytes,
        pageCount: n.pageCount,
        fileUrl: n.fileUrl,
        previewMarkdown: n.previewMarkdown,
        extractedText: n.extractedText,
        upvotesCount: n.upvotesCount,
        downloadsCount: n.downloadsCount,
        commentsCount: n.commentsCount,
        status: n.status,
        createdAt: n.createdAt,
      })),
    [rawNotes]
  );

  const votedNoteIds = useMemo(
    () => new Set((interactions?.votedNoteIds ?? []).map(String)),
    [interactions]
  );
  const bookmarkedNoteIds = useMemo(
    () => new Set((interactions?.bookmarkedNoteIds ?? []).map(String)),
    [interactions]
  );

  const needsSeed = !isLoading && institutions.length === 0 && !seeding;

  const seedConvex = useCallback(async () => {
    setSeeding(true);
    try {
      await seedMutation({});
    } finally {
      setSeeding(false);
    }
  }, [seedMutation]);

  const signIn = useCallback(
    async (input: {
      displayName: string;
      email: string;
      level?: EducationLevel;
      institutionSlug?: string;
    }) => {
      const username =
        slugify(input.displayName) || input.email.split("@")[0] || "uporabnik";
      await upsertUserMutation({
        email: input.email,
        displayName: input.displayName,
        username,
        level: input.level,
        institutionSlug: input.institutionSlug,
      });
    },
    [upsertUserMutation]
  );

  const signOut = signOutClerk;

  const toggleVote = useCallback(
    async (noteId: string) => {
      if (!user) {
        requireAuth();
        return;
      }
      await toggleVoteMutation({
        noteId: noteId as Id<"notes">,
        voterKey: user.id,
      });
    },
    [toggleVoteMutation, user, requireAuth]
  );

  const toggleBookmark = useCallback(
    async (noteId: string) => {
      if (!user) {
        requireAuth();
        return;
      }
      await toggleBookmarkMutation({
        noteId: noteId as Id<"notes">,
        userKey: user.id,
      });
    },
    [toggleBookmarkMutation, user, requireAuth]
  );

  const incrementDownload = useCallback(
    async (noteId: string) => {
      if (!user) {
        requireAuth();
        return;
      }
      await incrementDownloadMutation({ noteId: noteId as Id<"notes"> });
    },
    [incrementDownloadMutation, user, requireAuth]
  );

  const addComment = useCallback(
    async (noteId: string, body: string) => {
      if (!user) {
        requireAuth();
        return;
      }
      await createCommentMutation({
        noteId: noteId as Id<"notes">,
        authorId: user.id,
        authorName: user.displayName,
        authorUsername: user.username,
        body,
      });
    },
    [createCommentMutation, user, requireAuth]
  );

  const createSubject = useCallback(
    async (input: CreateSubjectInput) => {
      if (!user) {
        requireAuth();
        throw new Error("Za dodajanje novega predmeta se moraš prijaviti.");
      }
      const trimmed = input.name.trim();
      const result = await createSubjectMutation({
        slug: slugify(trimmed),
        name: trimmed,
        level: input.level,
        institutionSlug: input.institutionSlug,
        programSlug: input.programSlug,
        category: input.category,
      });
      return {
        slug: result.slug,
        name: result.name,
        alreadyExisted: result.alreadyExisted,
      };
    },
    [createSubjectMutation, user, requireAuth]
  );

  const createNote = useCallback(
    async (input: CreateNoteInput) => {
      if (!user) {
        requireAuth();
        throw new Error("Za objavo zapiskov se moraš prijaviti.");
      }
      let institutionSlug = input.institutionSlug;
      let institutionName =
        institutions.find((i) => i.slug === institutionSlug)?.name ?? "";
      let institutionShortName =
        institutions.find((i) => i.slug === institutionSlug)?.shortName ?? "";

      if (institutionSlug === "__custom__" && input.customInstitutionName) {
        institutionName = input.customInstitutionName.trim();
        institutionSlug = slugify(institutionName);
        institutionShortName = institutionName.slice(0, 14);
        await createInstitutionMutation({
          slug: institutionSlug,
          name: institutionName,
          shortName: institutionShortName,
          type: input.level,
          city: input.customInstitutionCity?.trim() || "Slovenija",
        });
      }

      let subjectSlug = input.subjectSlug;
      let subjectName =
        subjects.find((s) => s.slug === subjectSlug)?.name ?? "";

      if (subjectSlug === "__custom__" && input.customSubjectName) {
        const createdSubject = await createSubjectMutation({
          slug: slugify(input.customSubjectName.trim()),
          name: input.customSubjectName.trim(),
          level: input.level,
          institutionSlug:
            input.institutionSlug && input.institutionSlug !== "__custom__"
              ? institutionSlug
              : undefined,
          programSlug: input.programSlug || undefined,
        });
        subjectName = createdSubject.name;
        subjectSlug = createdSubject.slug;
      }

      let storageId: Id<"_storage"> | undefined;
      let fileType: "pdf" | "markdown" | "image" = "markdown";
      let fileName = `${slugify(input.title) || "zapisek"}.md`;
      let fileSizeBytes = new Blob([input.previewMarkdown]).size;

      if (input.file) {
        const uploadUrl = await generateUploadUrl({});
        const res = await fetch(uploadUrl, {
          method: "POST",
          headers: {
            "Content-Type": input.file.type || "application/octet-stream",
          },
          body: input.file,
        });
        if (!res.ok) {
          throw new Error("Nalaganje datoteke v Convex Storage ni uspelo.");
        }
        const json = (await res.json()) as { storageId: Id<"_storage"> };
        storageId = json.storageId;
        fileName = input.file.name;
        fileSizeBytes = input.file.size;
        if (input.file.type.includes("pdf") || fileName.endsWith(".pdf")) {
          fileType = "pdf";
        } else if (input.file.type.startsWith("image/")) {
          fileType = "image";
        } else {
          fileType = "markdown";
        }
      }

      const result = await createNoteMutation({
        slug: slugify(`${subjectName}-${input.title}`),
        title: input.title.trim(),
        description: input.description.trim(),
        level: input.level,
        category: input.category,
        institutionSlug,
        institutionName,
        institutionShortName,
        subjectSlug,
        subjectName,
        yearLevel: input.yearLevel,
        academicYear: input.academicYear,
        authorId: user.id,
        authorName: user.displayName,
        authorUsername: user.username,
        storageId,
        fileType,
        fileName,
        fileSizeBytes,
        pageCount: Math.max(1, input.pageCount),
        previewMarkdown: input.previewMarkdown.trim(),
        extractedText: `${input.title} ${input.description} ${input.previewMarkdown}`.slice(
          0,
          4000
        ),
      });

      return { slug: result.slug };
    },
    [
      createInstitutionMutation,
      createNoteMutation,
      createSubjectMutation,
      generateUploadUrl,
      institutions,
      requireAuth,
      subjects,
      user,
    ]
  );

  const submitReport = useCallback(
    async (input: SubmitReportInput) => {
      await createReportMutation({
        noteId: input.noteId ? (input.noteId as Id<"notes">) : undefined,
        noteSlug: input.noteSlug,
        reporterEmail: input.reporterEmail,
        reason: input.reason,
        details: input.details,
      });
    },
    [createReportMutation]
  );

  const submitFeedback = useCallback(
    async (input: SubmitFeedbackInput) => {
      await submitFeedbackMutation({
        category: input.category,
        message: input.message,
        email: input.email?.trim() || undefined,
        name: input.name?.trim() || user?.displayName || undefined,
        pagePath: input.pagePath,
        userId: user?.id,
      });
    },
    [submitFeedbackMutation, user]
  );

  const subscribeNewsletter = useCallback(
    async (input: SubscribeNewsletterInput): Promise<SubscribeNewsletterResult> => {
      return await subscribeNewsletterMutation({
        email: input.email,
        level: input.level,
        source: input.source,
        userId: user?.id,
      });
    },
    [subscribeNewsletterMutation, user]
  );

  const unsubscribeNewsletter = useCallback(
    async (email: string) => {
      return await unsubscribeNewsletterMutation({ email });
    },
    [unsubscribeNewsletterMutation]
  );

  const value: ZapiskiContextValue = {
    isConvexLive: true,
    isLoading,
    isAuthLoaded,
    needsSeed,
    seedConvex,
    institutions,
    subjects,
    notes,
    commentsByNoteId: {},
    user,
    votedNoteIds,
    bookmarkedNoteIds,
    requireAuth,
    signIn,
    signOut,
    toggleVote,
    toggleBookmark,
    incrementDownload,
    addComment,
    createSubject,
    createNote,
    submitReport,
    submitFeedback,
    subscribeNewsletter,
    unsubscribeNewsletter,
  };

  return (
    <ZapiskiContext.Provider value={value}>
      <LiveForumBridge
        user={user}
        userKey={userKey}
        requireAuth={requireAuth}
      >
        {children}
      </LiveForumBridge>
    </ZapiskiContext.Provider>
  );
}

const EMPTY_STRING_LIST: string[] = [];

interface LocalNewsletterRecord {
  email: string;
  status: "subscribed" | "unsubscribed";
  level?: EducationLevel;
  source: string;
  updatedAt: number;
}

const EMPTY_NEWSLETTER_LIST: LocalNewsletterRecord[] = [];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function LocalPreviewBridge({ children }: { children: React.ReactNode }) {
  const { user, userKey, isAuthLoaded, signOutClerk, requireAuth } =
    useStoredUser();
  const [institutions, setInstitutions] = useLocalJson<Institution[]>(
    STORAGE_KEYS.institutions,
    SEED_INSTITUTIONS
  );
  const [subjects, setSubjects] = useLocalJson<Subject[]>(
    STORAGE_KEYS.subjects,
    SEED_SUBJECTS
  );
  const [notes, setNotes] = useLocalJson<NoteItem[]>(
    STORAGE_KEYS.notes,
    SEED_NOTES
  );
  const [comments, setComments] = useLocalJson<NoteComment[]>(
    STORAGE_KEYS.comments,
    SEED_COMMENTS
  );
  const [votedIds, setVotedIds] = useLocalJson<string[]>(
    STORAGE_KEYS.votes,
    EMPTY_STRING_LIST
  );
  const [bookmarkedIds, setBookmarkedIds] = useLocalJson<string[]>(
    STORAGE_KEYS.bookmarks,
    EMPTY_STRING_LIST
  );
  const [newsletterSubs, setNewsletterSubs] = useLocalJson<
    LocalNewsletterRecord[]
  >(STORAGE_KEYS.newsletter, EMPTY_NEWSLETTER_LIST);

  const institutionsWithCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const n of notes) {
      counts.set(n.institutionSlug, (counts.get(n.institutionSlug) ?? 0) + 1);
    }
    return institutions
      .map((inst) => ({ ...inst, notesCount: counts.get(inst.slug) ?? 0 }))
      .sort(
        (a, b) =>
          (b.notesCount ?? 0) - (a.notesCount ?? 0) ||
          a.name.localeCompare(b.name, "sl")
      );
  }, [institutions, notes]);

  const commentsByNoteId = useMemo(() => {
    const map: Record<string, NoteComment[]> = {};
    for (const c of comments) {
      if (!map[c.noteId]) map[c.noteId] = [];
      map[c.noteId].push(c);
    }
    for (const key of Object.keys(map)) {
      map[key].sort((a, b) => b.createdAt - a.createdAt);
    }
    return map;
  }, [comments]);

  const signIn = useCallback(async () => {}, []);

  const signOut = signOutClerk;

  const toggleVote = useCallback(
    async (noteId: string) => {
      if (!user) {
        requireAuth();
        return;
      }
      const wasVoted = votedIds.includes(noteId);
      setVotedIds((prev) =>
        wasVoted ? prev.filter((id) => id !== noteId) : [...prev, noteId]
      );
      setNotes((prev) =>
        prev.map((n) =>
          n.id === noteId
            ? {
                ...n,
                upvotesCount: Math.max(0, n.upvotesCount + (wasVoted ? -1 : 1)),
              }
            : n
        )
      );
    },
    [votedIds, setVotedIds, setNotes, user, requireAuth]
  );

  const toggleBookmark = useCallback(
    async (noteId: string) => {
      if (!user) {
        requireAuth();
        return;
      }
      setBookmarkedIds((prev) =>
        prev.includes(noteId)
          ? prev.filter((id) => id !== noteId)
          : [...prev, noteId]
      );
    },
    [setBookmarkedIds, user, requireAuth]
  );

  const incrementDownload = useCallback(
    async (noteId: string) => {
      if (!user) {
        requireAuth();
        return;
      }
      setNotes((prev) =>
        prev.map((n) =>
          n.id === noteId ? { ...n, downloadsCount: n.downloadsCount + 1 } : n
        )
      );
    },
    [setNotes, user, requireAuth]
  );

  const addComment = useCallback(
    async (noteId: string, body: string) => {
      if (!user) {
        requireAuth();
        return;
      }
      const trimmed = body.trim();
      if (trimmed.length < 2) return;
      const newComment: NoteComment = {
        id: `com-${Date.now()}`,
        noteId,
        authorId: user.id,
        authorName: user.displayName,
        authorUsername: user.username,
        body: trimmed,
        createdAt: Date.now(),
      };
      setComments((prev) => [newComment, ...prev]);
      setNotes((prev) =>
        prev.map((n) =>
          n.id === noteId ? { ...n, commentsCount: n.commentsCount + 1 } : n
        )
      );
    },
    [user, requireAuth, setComments, setNotes]
  );

  const createSubject = useCallback(
    async (input: CreateSubjectInput) => {
      if (!user) {
        requireAuth();
        throw new Error("Za dodajanje novega predmeta se moraš prijaviti.");
      }
      const trimmed = input.name.trim();
      if (trimmed.length < 2) {
        throw new Error("Ime predmeta mora imeti vsaj 2 znaka.");
      }
      const baseSlug = slugify(trimmed);
      const existing = subjects.find(
        (s) =>
          s.slug === baseSlug &&
          s.level === input.level &&
          (!s.institutionSlug ||
            !input.institutionSlug ||
            s.institutionSlug === input.institutionSlug)
      );
      if (existing) {
        return {
          slug: existing.slug,
          name: existing.name,
          alreadyExisted: true,
        };
      }
      const finalSlug = subjects.some((s) => s.slug === baseSlug)
        ? `${input.institutionSlug ?? input.level}-${baseSlug}`
        : baseSlug;
      const newSubject: Subject = {
        id: `sub-${Date.now()}`,
        slug: finalSlug,
        name: trimmed,
        level: input.level,
        institutionSlug: input.institutionSlug,
        category: input.category || "Dodani predmeti",
      };
      setSubjects((prev) => [...prev, newSubject]);
      return { slug: finalSlug, name: trimmed, alreadyExisted: false };
    },
    [subjects, setSubjects, user, requireAuth]
  );

  const createNote = useCallback(
    async (input: CreateNoteInput) => {
      if (!user) {
        requireAuth();
        throw new Error("Za objavo zapiskov se moraš prijaviti.");
      }
      let institutionSlug = input.institutionSlug;
      let institutionName =
        institutions.find((i) => i.slug === institutionSlug)?.name ?? "";
      let institutionShortName =
        institutions.find((i) => i.slug === institutionSlug)?.shortName ?? "";

      if (institutionSlug === "__custom__" && input.customInstitutionName) {
        institutionName = input.customInstitutionName.trim();
        institutionSlug = slugify(institutionName);
        institutionShortName = institutionName.slice(0, 14);
        const newInst: Institution = {
          id: `inst-${Date.now()}`,
          slug: institutionSlug,
          name: institutionName,
          shortName: institutionShortName,
          type: input.level,
          city: input.customInstitutionCity?.trim() || "Slovenija",
        };
        setInstitutions((prev) => [...prev, newInst]);
      }

      let subjectSlug = input.subjectSlug;
      let subjectName =
        subjects.find((s) => s.slug === subjectSlug)?.name ?? "";

      if (subjectSlug === "__custom__" && input.customSubjectName) {
        subjectName = input.customSubjectName.trim();
        subjectSlug = slugify(subjectName);
        const newSubject: Subject = {
          id: `sub-${Date.now()}`,
          slug: subjectSlug,
          name: subjectName,
          level: input.level,
          institutionSlug:
            input.level === "university" ? institutionSlug : undefined,
        };
        setSubjects((prev) => [...prev, newSubject]);
      }

      let fileUrl: string | undefined;
      let fileType: "pdf" | "markdown" | "image" = "markdown";
      let fileName = `${slugify(input.title) || "zapisek"}.md`;
      let fileSizeBytes = new Blob([input.previewMarkdown]).size;

      if (input.file) {
        fileUrl = URL.createObjectURL(input.file);
        fileName = input.file.name;
        fileSizeBytes = input.file.size;
        if (input.file.type.includes("pdf") || fileName.endsWith(".pdf")) {
          fileType = "pdf";
        } else if (input.file.type.startsWith("image/")) {
          fileType = "image";
        }
      }

      const slug = `${slugify(`${subjectName}-${input.title}`)}-${Date.now()
        .toString(36)
        .slice(-3)}`;

      const newNote: NoteItem = {
        id: `note-${Date.now()}`,
        slug,
        title: input.title.trim(),
        description: input.description.trim(),
        level: input.level,
        category: input.category,
        institutionSlug,
        institutionName,
        institutionShortName,
        subjectSlug,
        subjectName,
        yearLevel: input.yearLevel,
        academicYear: input.academicYear,
        authorId: user.id,
        authorName: user.displayName,
        authorUsername: user.username,
        fileType,
        fileName,
        fileSizeBytes,
        pageCount: Math.max(1, input.pageCount),
        fileUrl,
        previewMarkdown: input.previewMarkdown.trim(),
        extractedText: `${input.title} ${input.description} ${input.previewMarkdown}`,
        upvotesCount: 1,
        downloadsCount: 0,
        commentsCount: 0,
        status: "published",
        createdAt: Date.now(),
      };

      setNotes((prev) => [newNote, ...prev]);

      return { slug };
    },
    [institutions, subjects, user, requireAuth, setInstitutions, setSubjects, setNotes]
  );

  const submitReport = useCallback(async () => {
    // Stored locally in preview mode; sent to Convex `reports` table once connected
  }, []);

  const submitFeedback = useCallback(
    async (input: SubmitFeedbackInput) => {
      const message = input.message.trim();
      if (message.length < 5) {
        throw new Error("Prosimo, vnesi vsaj 5 znakov sporočila.");
      }
      if (input.email && input.email.trim().length > 0) {
        const normalized = input.email.trim().toLowerCase();
        if (normalized.length > 254 || !EMAIL_PATTERN.test(normalized)) {
          throw new Error("Vnesi veljaven e-poštni naslov.");
        }
      }
      if (typeof window !== "undefined") {
        try {
          const existing = JSON.parse(
            window.localStorage.getItem(STORAGE_KEYS.feedback) || "[]"
          ) as unknown[];
          existing.push({
            ...input,
            message,
            createdAt: Date.now(),
          });
          writeLocalStorage(STORAGE_KEYS.feedback, JSON.stringify(existing));
        } catch {
          // Ignore storage quota errors in local preview mode
        }
      }
    },
    []
  );

  const subscribeNewsletter = useCallback(
    async (input: SubscribeNewsletterInput): Promise<SubscribeNewsletterResult> => {
      const normalized = input.email.trim().toLowerCase();
      if (
        normalized.length === 0 ||
        normalized.length > 254 ||
        !EMAIL_PATTERN.test(normalized)
      ) {
        throw new Error("Vnesi veljaven e-poštni naslov.");
      }

      const existing = newsletterSubs.find((s) => s.email === normalized);
      const now = Date.now();
      const source = input.source?.trim() || "website";

      if (existing) {
        if (existing.status === "subscribed") {
          if (input.level && input.level !== existing.level) {
            setNewsletterSubs((prev) =>
              prev.map((s) =>
                s.email === normalized
                  ? { ...s, level: input.level, updatedAt: now }
                  : s
              )
            );
          }
          return { status: "already_subscribed", email: normalized };
        }
        setNewsletterSubs((prev) =>
          prev.map((s) =>
            s.email === normalized
              ? {
                  ...s,
                  status: "subscribed",
                  level: input.level ?? s.level,
                  source,
                  updatedAt: now,
                }
              : s
          )
        );
        return { status: "resubscribed", email: normalized };
      }

      setNewsletterSubs((prev) => [
        ...prev,
        {
          email: normalized,
          status: "subscribed",
          level: input.level,
          source,
          updatedAt: now,
        },
      ]);
      return { status: "subscribed", email: normalized };
    },
    [newsletterSubs, setNewsletterSubs]
  );

  const unsubscribeNewsletter = useCallback(
    async (email: string) => {
      const normalized = email.trim().toLowerCase();
      const existing = newsletterSubs.find(
        (s) => s.email === normalized && s.status === "subscribed"
      );
      if (!existing) {
        return { unsubscribed: false };
      }
      setNewsletterSubs((prev) =>
        prev.map((s) =>
          s.email === normalized
            ? { ...s, status: "unsubscribed", updatedAt: Date.now() }
            : s
        )
      );
      return { unsubscribed: true };
    },
    [newsletterSubs, setNewsletterSubs]
  );

  const value: ZapiskiContextValue = {
    isConvexLive: false,
    isLoading: false,
    isAuthLoaded,
    needsSeed: false,
    seedConvex: async () => {},
    institutions: institutionsWithCounts,
    subjects,
    notes,
    commentsByNoteId,
    user,
    votedNoteIds: user ? new Set(votedIds) : new Set(),
    bookmarkedNoteIds: user ? new Set(bookmarkedIds) : new Set(),
    requireAuth,
    signIn,
    signOut,
    toggleVote,
    toggleBookmark,
    incrementDownload,
    addComment,
    createSubject,
    createNote,
    submitReport,
    submitFeedback,
    subscribeNewsletter,
    unsubscribeNewsletter,
  };

  return (
    <ZapiskiContext.Provider value={value}>
      <LocalForumBridge
        user={user}
        userKey={userKey}
        requireAuth={requireAuth}
      >
        {children}
      </LocalForumBridge>
    </ZapiskiContext.Provider>
  );
}

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
const convexClient = convexUrl ? new ConvexReactClient(convexUrl) : null;

export function ZapiskiProvider({ children }: { children: React.ReactNode }) {
  if (convexClient) {
    return (
      <ConvexProvider client={convexClient}>
        <LiveConvexBridge>{children}</LiveConvexBridge>
      </ConvexProvider>
    );
  }
  return <LocalPreviewBridge>{children}</LocalPreviewBridge>;
}

export function useZapiski() {
  const ctx = useContext(ZapiskiContext);
  if (!ctx) {
    throw new Error("useZapiski mora biti uporabljen znotraj ZapiskiProvider.");
  }
  return ctx;
}

export function useNoteDetail(slug: string): {
  note: NoteItem | null;
  isLoading: boolean;
} {
  const { isConvexLive, notes, user, isAuthLoaded } = useZapiski();
  const liveNote = useQuery(
    api.notes.getBySlug,
    isConvexLive && user && slug ? { slug } : "skip"
  );

  if (!isAuthLoaded) {
    return { note: null, isLoading: true };
  }

  if (!user) {
    return { note: null, isLoading: false };
  }

  if (isConvexLive) {
    if (liveNote === undefined) {
      return { note: null, isLoading: true };
    }
    if (liveNote === null) {
      return { note: null, isLoading: false };
    }
    return {
      note: {
        id: String(liveNote._id),
        slug: liveNote.slug,
        title: liveNote.title,
        description: liveNote.description,
        level: liveNote.level,
        category: liveNote.category,
        institutionSlug: liveNote.institutionSlug,
        institutionName: liveNote.institutionName,
        institutionShortName: liveNote.institutionShortName,
        subjectSlug: liveNote.subjectSlug,
        subjectName: liveNote.subjectName,
        yearLevel: liveNote.yearLevel,
        academicYear: liveNote.academicYear,
        authorId: liveNote.authorId,
        authorName: liveNote.authorName,
        authorUsername: liveNote.authorUsername,
        fileType: liveNote.fileType,
        fileName: liveNote.fileName,
        fileSizeBytes: liveNote.fileSizeBytes,
        pageCount: liveNote.pageCount,
        fileUrl: liveNote.fileUrl,
        previewMarkdown: liveNote.previewMarkdown,
        extractedText: liveNote.extractedText,
        upvotesCount: liveNote.upvotesCount,
        downloadsCount: liveNote.downloadsCount,
        commentsCount: liveNote.commentsCount,
        status: liveNote.status,
        createdAt: liveNote.createdAt,
      },
      isLoading: false,
    };
  }

  const localNote = notes.find((n) => n.slug === slug) ?? null;
  return { note: localNote, isLoading: false };
}

export function useNoteComments(noteId: string | undefined): NoteComment[] {
  const { isConvexLive, commentsByNoteId, user } = useZapiski();
  const liveComments = useQuery(
    api.comments.listByNote,
    isConvexLive && user && noteId ? { noteId: noteId as Id<"notes"> } : "skip"
  );

  if (!user) return [];

  if (isConvexLive) {
    return (liveComments ?? []).map((c) => ({
      id: String(c._id),
      noteId: String(c.noteId),
      authorId: c.authorId,
      authorName: c.authorName,
      authorUsername: c.authorUsername,
      body: c.body,
      createdAt: c.createdAt,
    }));
  }

  return noteId ? commentsByNoteId[noteId] ?? [] : [];
}
