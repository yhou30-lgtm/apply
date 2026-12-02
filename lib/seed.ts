import type { AppData, Deadline, Doc, Offer, Profile, ReqCell, ReqRow, Task, University } from "./types";
import { addDays, today } from "./dates";

export const emptyProfile: Profile = {
  name: "", curriculum: "", countries: [], entryYear: "", onboarded: false,
};

export const defaultRows = (): ReqRow[] =>
  [
    ["req-academic", "Academic requirements"], ["req-subjects", "A-Level subjects"], ["req-predicted", "Predicted grades"],
    ["req-english", "IELTS / TOEFL"], ["req-sat", "SAT / ACT"], ["req-ps", "Personal statement"],
    ["req-supp", "Supplemental essays"], ["req-rec", "Recommendation letters"], ["req-interview", "Interviews"],
    ["req-exam", "Entrance examinations"],
  ].map(([id, label]) => ({ id, label }));

export const emptyData = (): AppData => ({
  version: 1, profile: { ...emptyProfile }, universities: [], tasks: [], deadlines: [], activity: [],
  requirementRows: defaultRows(), requirementCells: [], documents: [], offers: [],
  essays: [], extras: [], recs: [], scores: [], explorer: [], notes: [], guideNotes: {},
});

const uid = () => crypto.randomUUID();

/**
 * ILLUSTRATIVE demo data only. University names are real, but every date, course
 * and requirement here is invented to show the interface. None of it is official
 * admissions information. All dates are offsets from today.
 */
export function demoContent(idGen: () => string = uid, base?: string): Pick<AppData, "universities" | "tasks" | "deadlines" | "requirementCells" | "documents" | "offers"> {
  const uid = idGen;
  const t = base ?? today();
  const now = new Date().toISOString();
  const u = (name: string, country: string, course: string, platform: string,
    off: number | null, status: University["status"], priority: University["priority"], notes: string): University => ({
    id: uid(), name, country, course, platform, deadline: off === null ? "" : addDays(t, off),
    status, priority, notes, demo: true, createdAt: now,
  });
  const ucl = u("University College London", "United Kingdom", "Economics", "UCAS", 38, "preparing", "high", "Demo note: check the official course page for subject requirements.");
  const nyu = u("New York University", "United States", "Business and Finance", "Common App", 24, "preparing", "high", "");
  const hku = u("The University of Hong Kong", "Hong Kong", "Economics and Finance", "University portal", 9, "ready", "medium", "");
  const nus = u("National University of Singapore", "Singapore", "Business Analytics", "University portal", -6, "offer", "medium", "");
  const tor = u("University of Toronto", "Canada", "Rotman Commerce", "OUAC / Provincial portal", 60, "researching", "low", "");
  const unis = [ucl, nyu, hku, nus, tor];

  const k = (title: string, uni: University | null, category: Task["category"], off: number | null,
    priority: Task["priority"], status: Task["status"] = "todo", description = ""): Task => ({
    id: uid(), title, description, universityId: uni?.id ?? "", category,
    dueDate: off === null ? "" : addDays(t, off), priority, status,
    completedAt: status === "done" ? now : undefined, demo: true,
  });
  const tasks: Task[] = [
    k("Draft personal statement, version 1", ucl, "essays", 5, "high", "in_progress"),
    k("Ask counselor for predicted grades letter", null, "academic", 2, "high"),
    k("Book IELTS test date", null, "tests", 1, "high"),
    k("Request recommendation from economics teacher", ucl, "recommendations", 7, "medium"),
    k("Write Common App main essay", nyu, "essays", 12, "high", "in_progress"),
    k("List supplemental essay prompts", nyu, "research", 4, "medium"),
    k("Upload transcript", hku, "academic", 3, "medium"),
    k("Review application before submitting", hku, "submission", 6, "high"),
    k("Check subject requirements on official site", tor, "research", 14, "low"),
    k("Submit application", nus, "submission", -6, "high", "done"),
    k("Confirm test score report is sent", nus, "tests", -9, "medium", "done"),
    k("Practice interview questions", hku, "interviews", 20, "low"),
  ];

  const d = (title: string, off: number, category: Deadline["category"], uni: University | null, completed = false): Deadline => ({
    id: uid(), title, date: addDays(t, off), category, universityId: uni?.id ?? "", completed, demo: true,
  });
  const deadlines: Deadline[] = [
    d("IELTS registration closes", 4, "test", null),
    d("Teacher recommendation due", 15, "recommendation", ucl),
    d("Scholarship essay due", 29, "scholarship", nyu),
    d("Common App essay final draft", 18, "essay", nyu),
    d("Interview window opens", 33, "interview", hku),
    d("Test score report sent", -10, "test", nus, true),
  ];

  const cell = (rowId: string, uni: University, value: string, done = false): ReqCell => ({
    id: uid(), rowId, universityId: uni.id, value: `Illustrative: ${value}`, note: "", source: "", done, demo: true,
  });
  const requirementCells: ReqCell[] = [
    cell("req-subjects", ucl, "subjects related to the course"),
    cell("req-ps", ucl, "one personal statement"),
    cell("req-supp", nyu, "essays vary by school"),
    cell("req-sat", nyu, "check the test policy"),
    cell("req-english", hku, "language score required", true),
    cell("req-interview", hku, "an interview may be required"),
  ];
  const doc = (title: string, category: Doc["category"], status: Doc["status"], required: University[], versions: string[]): Doc => ({
    id: uid(), title, category, status, description: "", notes: "", universityIds: required.map((x) => x.id),
    versions: versions.map((label, i) => ({ id: uid(), label, at: now, note: i === 0 ? "Demo entry, no file attached" : "" })),
    createdAt: now, demo: true,
  });
  const documents: Doc[] = [
    doc("Personal statement", "personal_statement", "drafting", [ucl], ["Draft 1", "Draft 2"]),
    doc("Common App main essay", "personal_statement", "drafting", [nyu], ["Draft 1"]),
    doc("School transcript", "transcript", "ready", [ucl, nyu, hku, nus], ["Official copy"]),
    doc("IELTS score report", "language", "not_started", [ucl, hku], []),
    doc("Teacher recommendation", "recommendation", "drafting", [ucl, nyu], []),
    doc("CV", "cv", "ready", [], ["v1"]),
  ];
  const offers: Offer[] = [{
    id: uid(), universityId: nus.id, course: nus.course, decisionDate: addDays(t, -2), status: "conditional",
    offerType: "Standard", conditions: "Illustrative: example condition text", requiredGrades: "Illustrative: example grades",
    responseDeadline: addDays(t, 21), notes: "", choice: "", demo: true,
  }];
  return { universities: unis, tasks, deadlines, requirementCells, documents, offers };
}

/** Starter tasks for a university created by onboarding. Generic process steps, not admissions facts. */
export function starterTasks(uni: University): Task[] {
  const mk = (title: string, category: Task["category"]): Task => ({
    id: uid(), title, description: "", universityId: uni.id, category,
    dueDate: "", priority: "medium", status: "todo",
  });
  return [
    mk(`Find official entry requirements for ${uni.name}`, "research"),
    mk(`Note the application deadline for ${uni.name}`, "research"),
    mk(`Plan essays and personal statement for ${uni.name}`, "essays"),
    mk(`Line up recommenders for ${uni.name}`, "recommendations"),
  ];
}

/**
 * The workspace shown before any saved data exists, and in the server-rendered HTML.
 * Ids and dates are fixed to the build date so the server and the first browser render match.
 */
export function previewData(): AppData {
  let n = 0;
  const base = process.env.NEXT_PUBLIC_BUILD_DATE || today();
  return { ...emptyData(), ...demoContent(() => `demo-${++n}`, base) };
}
/** Same demo workspace with real ids and dates relative to the visitor's today. */
export function freshPreview(): AppData {
  return { ...emptyData(), ...demoContent() };
}
