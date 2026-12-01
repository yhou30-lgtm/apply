export type Status =
  | "researching" | "preparing" | "ready" | "submitted"
  | "interview" | "offer" | "rejected" | "withdrawn";
export type Priority = "high" | "medium" | "low";
export type TaskStatus = "todo" | "in_progress" | "done";
export type TaskCategory =
  | "research" | "essays" | "academic" | "tests"
  | "recommendations" | "interviews" | "submission" | "other";
export type DeadlineCategory =
  | "application" | "essay" | "test" | "recommendation"
  | "interview" | "scholarship" | "other";

export interface Profile {
  name: string;
  curriculum: string;
  countries: string[];
  entryYear: string;
  majors: string;
  onboarded: boolean;
}

export interface University {
  id: string;
  name: string;
  country: string;
  course: string;
  platform: string;
  deadline: string; // YYYY-MM-DD or ""
  status: Status;
  priority: Priority;
  notes: string;
  demo?: boolean;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  universityId: string; // "" means general
  category: TaskCategory;
  dueDate: string;
  priority: Priority;
  status: TaskStatus;
  completedAt?: string;
  demo?: boolean;
}

export interface Deadline {
  id: string;
  title: string;
  date: string;
  category: DeadlineCategory;
  universityId: string;
  completed: boolean;
  demo?: boolean;
}

export interface Activity {
  id: string;
  at: string; // ISO
  text: string;
  universityId?: string;
  kind: "task" | "university" | "status" | "deadline";
}

export interface AppData {
  version: 1;
  profile: Profile;
  universities: University[];
  tasks: Task[];
  deadlines: Deadline[];
  activity: Activity[];
}

/** One row on the calendar. University application deadlines are derived, not stored twice. */
export interface CalendarItem {
  id: string;
  title: string;
  date: string;
  category: DeadlineCategory;
  universityId: string;
  completed: boolean;
  derived: boolean;
  demo?: boolean;
}

export const STATUS_ORDER: Status[] = [
  "researching", "preparing", "ready", "submitted",
  "interview", "offer", "rejected", "withdrawn",
];
export const STATUS_LABEL: Record<Status, string> = {
  researching: "Researching", preparing: "Preparing", ready: "Ready to submit",
  submitted: "Submitted", interview: "Interview", offer: "Offer received",
  rejected: "Rejected", withdrawn: "Withdrawn",
};
export const PRIORITY_LABEL: Record<Priority, string> = { high: "High", medium: "Medium", low: "Low" };
export const TASK_STATUS_LABEL: Record<TaskStatus, string> = {
  todo: "To do", in_progress: "In progress", done: "Done",
};
export const TASK_CATEGORY_LABEL: Record<TaskCategory, string> = {
  research: "Research", essays: "Essays", academic: "Academic documents",
  tests: "Standardized tests", recommendations: "Recommendation letters",
  interviews: "Interviews", submission: "Submission", other: "Other",
};
export const DEADLINE_CATEGORY_LABEL: Record<DeadlineCategory, string> = {
  application: "Application", essay: "Essay", test: "Standardized test",
  recommendation: "Recommendation letter", interview: "Interview",
  scholarship: "Scholarship", other: "Other",
};
export const PLATFORMS = ["UCAS", "Common App", "Coalition / Scoir", "University portal", "OUAC / Provincial portal", "Other"];
export const COUNTRIES = ["United Kingdom", "United States", "Hong Kong", "Singapore", "Canada", "Australia", "Other"];
export const CURRICULA = ["A-Level", "IB", "AP", "Other"];

/** Statuses after which the application deadline no longer matters. */
export const CLOSED_STATUSES: Status[] = ["submitted", "interview", "offer", "rejected", "withdrawn"];
