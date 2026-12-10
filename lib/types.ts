export type EducationLevel = "high_school" | "university";

export type NoteCategory =
  | "notes"
  | "summary"
  | "exam"
  | "matura"
  | "seminar";

export type NoteStatus = "published" | "pending" | "flagged" | "removed";

export type UserPlan = "free" | "pro";

export type UserRole = "user" | "moderator" | "admin";

export type ReportReason =
  | "copyright"
  | "inaccurate"
  | "spam"
  | "inappropriate"
  | "other";

export interface Institution {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  type: EducationLevel;
  parentName?: string;
  city: string;
  region?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  notesCount?: number;
}

export interface Program {
  id: string;
  slug: string;
  name: string;
  level: EducationLevel;
  institutionSlug: string;
  degreeType?: string;
  durationYears?: number;
  subjectSlugs?: string[];
}

export interface Subject {
  id: string;
  slug: string;
  name: string;
  level: EducationLevel;
  institutionSlug?: string;
  category?: string;
}

export interface AuthorSummary {
  id: string;
  username: string;
  displayName: string;
  schoolName?: string;
  plan: UserPlan;
}

export interface NoteItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  level: EducationLevel;
  category: NoteCategory;
  institutionSlug: string;
  institutionName: string;
  institutionShortName: string;
  subjectSlug: string;
  subjectName: string;
  yearLevel: string;
  academicYear: string;
  authorId: string;
  authorName: string;
  authorUsername: string;
  fileType: "pdf" | "markdown" | "image";
  fileName: string;
  fileSizeBytes: number;
  pageCount: number;
  fileUrl?: string;
  previewMarkdown: string;
  extractedText: string;
  upvotesCount: number;
  downloadsCount: number;
  commentsCount: number;
  status: NoteStatus;
  createdAt: number;
}

export interface NoteComment {
  id: string;
  noteId: string;
  authorId: string;
  authorName: string;
  authorUsername: string;
  body: string;
  createdAt: number;
}

export interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  email: string;
  level?: EducationLevel;
  institutionSlug?: string;
  plan: UserPlan;
  role: UserRole;
  createdAt: number;
}

export interface NoteFilters {
  query?: string;
  level?: EducationLevel | "all";
  institutionSlug?: string;
  subjectSlug?: string;
  category?: NoteCategory | "all";
  yearLevel?: string;
  sort?: "popular" | "newest" | "downloads";
}

export type ForumFlair =
  | "vprasanje"
  | "razprava"
  | "iscem_zapiske"
  | "nasvet"
  | "izpit"
  | "vir";

export type ForumPostType = "text" | "link" | "note";

export type ForumSort = "hot" | "new" | "top" | "discussed";

export type ForumTopRange = "day" | "week" | "month" | "all";

export type ForumCommentSort = "best" | "new" | "old";

export type VoteDirection = 1 | -1;

export interface ForumCommunity {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  accentColor: string;
  rules: string[];
  membersCount: number;
  postsCount: number;
  createdBy: string;
  createdAt: number;
}

export interface ForumPost {
  id: string;
  slug: string;
  communityId: string;
  communitySlug: string;
  communityName: string;
  title: string;
  body: string;
  postType: ForumPostType;
  flair: ForumFlair;
  linkUrl?: string;
  linkedNoteSlug?: string;
  linkedNoteTitle?: string;
  institutionSlug?: string;
  institutionShortName?: string;
  authorId: string;
  authorName: string;
  authorUsername: string;
  upvotesCount: number;
  downvotesCount: number;
  score: number;
  commentsCount: number;
  isPinned: boolean;
  status: "published" | "removed";
  createdAt: number;
}

export interface ForumComment {
  id: string;
  postId: string;
  parentCommentId?: string;
  authorId: string;
  authorName: string;
  authorUsername: string;
  body: string;
  upvotesCount: number;
  downvotesCount: number;
  score: number;
  isDeleted: boolean;
  createdAt: number;
}
