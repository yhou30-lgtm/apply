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

export interface ReqRow { id: string; label: string; custom?: boolean }
export interface ReqCell {
  id: string; rowId: string; universityId: string;
  value: string; note: string; source: string; done: boolean; demo?: boolean;
}

export type DocCategory =
  | "personal_statement" | "supplemental" | "transcript" | "predicted" | "language"
  | "sat_act" | "recommendation" | "cv" | "certificate" | "other";
export type DocStatus = "not_started" | "drafting" | "ready" | "submitted";
export interface DocVersion {
  id: string; label: string; at: string; note: string;
  fileId?: string; fileName?: string; size?: number;
}
export interface Doc {
  id: string; title: string; category: DocCategory; status: DocStatus;
  description: string; notes: string;
  universityIds: string[]; // universities that require this document
  versions: DocVersion[]; createdAt: string; demo?: boolean;
}

export type DecisionStatus =
  | "awaiting" | "interview" | "conditional" | "unconditional"
  | "rejected" | "waitlisted" | "withdrawn";
export type Choice = "" | "firm" | "insurance" | "final";
export interface Offer {
  id: string; universityId: string; course: string; decisionDate: string;
  status: DecisionStatus; offerType: string; conditions: string; requiredGrades: string;
  responseDeadline: string; notes: string; choice: Choice; demo?: boolean;
}

export interface AppData {
  version: 1;
  profile: Profile;
  universities: University[];
  tasks: Task[];
  deadlines: Deadline[];
  activity: Activity[];
  requirementRows: ReqRow[];
  requirementCells: ReqCell[];
  documents: Doc[];
  offers: Offer[];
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
export const DOC_CATEGORY_LABEL: Record<DocCategory, string> = {
  personal_statement: "Personal statement", supplemental: "Supplemental essays",
  transcript: "Academic transcripts", predicted: "Predicted grades",
  language: "IELTS / TOEFL results", sat_act: "SAT / ACT results",
  recommendation: "Recommendation letters", cv: "CV / Resume",
  certificate: "Certificates", other: "Other supporting documents",
};
export const DOC_STATUS_LABEL: Record<DocStatus, string> = {
  not_started: "Not started", drafting: "Drafting", ready: "Ready", submitted: "Submitted",
};
export const DECISION_LABEL: Record<DecisionStatus, string> = {
  awaiting: "Awaiting decision", interview: "Interview invitation", conditional: "Conditional offer",
  unconditional: "Unconditional offer", rejected: "Rejected", waitlisted: "Waitlisted", withdrawn: "Withdrawn",
};
export const CHOICE_LABEL: Record<Choice, string> = { "": "No choice yet", firm: "Firm choice", insurance: "Insurance choice", final: "Final choice" };
export const PLATFORMS = ["UCAS", "Common App", "Coalition / Scoir", "University portal", "OUAC / Provincial portal", "Other"];
export const COUNTRIES = ["United Kingdom", "United States", "Hong Kong", "Singapore", "Canada", "Australia", "Other"];
export const CURRICULA = ["A-Level", "IB", "AP", "Other"];

/** Statuses after which the application deadline no longer matters. */
export const CLOSED_STATUSES: Status[] = ["submitted", "interview", "offer", "rejected", "withdrawn"];
