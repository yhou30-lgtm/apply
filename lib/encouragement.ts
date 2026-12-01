import type { AppData } from "./types";
import { daysUntil } from "./dates";

export const DAILY = [
  "One application at a time. You're making progress.",
  "You don't need to have everything figured out today.",
  "Every small step brings you closer to where you want to be.",
  "Progress is still progress, even when it feels slow.",
  "Focus on what you can control. Let the rest unfold.",
  "You've come further than you think.",
  "Your future is bigger than a list of university decisions.",
  "Take a breath. You're doing better than you think.",
  "A meaningful journey is rarely a perfectly organized one.",
  "Keep going. Your effort matters, regardless of the outcome.",
];

export const OVERWHELMED = [
  "You don't have to finish everything today. Just start somewhere.",
  "Take it one deadline, one essay, and one day at a time.",
  "It's okay to pause. Rest is part of the process.",
  "A long to-do list doesn't mean you're falling behind.",
  "Don't let tomorrow's worries take away today's progress.",
  "Break the big things into smaller steps. You've got this.",
];

export const BEFORE_SUBMIT = [
  "You've put so much of yourself into this. Now it's time to let your work speak.",
  "It doesn't have to be perfect. It has to be yours.",
  "You've done the preparation. Trust the work you've put in.",
  "Take one final breath, check everything, and press submit.",
  "Be proud of the effort behind this application, whatever comes next.",
];

export const AFTER_SUBMIT = [
  "One more application submitted. Take a moment to appreciate how far you've come.",
  "You've done your part. Now give yourself permission to breathe.",
  "You cannot control the outcome, but you can be proud of the effort.",
  "Submitting an application is an achievement in itself. Don't overlook it.",
  "The waiting begins, but your life doesn't have to stop.",
];

export const AFTER_REJECTION = [
  "One university's decision cannot define your potential.",
  "This door closing doesn't mean there aren't other doors worth opening.",
  "You are not a rejection letter. You are a person with an entire future ahead.",
  "It's okay to be disappointed. Give yourself time, then keep moving.",
  "Sometimes the path we didn't plan becomes the one we're most grateful for.",
  "Your worth was never something an admissions committee could measure.",
];

/** The quotes that fit where the student is right now. Daily quotes are always included. */
export function quotePool(d: AppData): string[] {
  const openTasks = d.tasks.filter((t) => t.status !== "done");
  const overdue = openTasks.filter((t) => t.dueDate && daysUntil(t.dueDate) < 0).length;
  const dueSoon = [
    ...d.universities.filter((u) => u.deadline && !["submitted", "interview", "offer", "rejected", "withdrawn"].includes(u.status)).map((u) => u.deadline),
    ...d.deadlines.filter((x) => !x.completed).map((x) => x.date),
  ].filter((date) => daysUntil(date) >= 0 && daysUntil(date) <= 7).length;

  const pool = [...DAILY];
  if (openTasks.length >= 10 || overdue > 0 || dueSoon >= 2) pool.push(...OVERWHELMED);
  if (d.universities.some((u) => u.status === "ready")) pool.push(...BEFORE_SUBMIT);
  if (d.universities.some((u) => u.status === "submitted")) pool.push(...AFTER_SUBMIT);
  if (d.universities.some((u) => u.status === "rejected") || d.offers.some((o) => o.status === "rejected")) pool.push(...AFTER_REJECTION);
  return pool;
}

export function shuffled<T>(items: T[], avoidFirst?: T): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  if (a.length > 1 && a[0] === avoidFirst) [a[0], a[1]] = [a[1], a[0]]; // no repeat across a reshuffle
  return a;
}
