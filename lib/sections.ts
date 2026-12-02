/** One accent color per section. Used for sidebar icons, page header marks and the Home page. */
export interface Section { href: string; label: string; color: string; soft: string }

export const SECTIONS: Section[] = [
  { href: "/home", label: "Home", color: "#D9573B", soft: "#FCEDE8" },
  { href: "/overview", label: "Overview", color: "#0F766E", soft: "#E3F3F0" },
  { href: "/universities", label: "My Universities", color: "#2F5BC2", soft: "#E8EEFB" },
  { href: "/calendar", label: "Deadline Calendar", color: "#B7791F", soft: "#FBF1DC" },
  { href: "/requirements", label: "Requirements", color: "#7A4FD0", soft: "#F0EAFB" },
  { href: "/documents", label: "Documents", color: "#C2418E", soft: "#FBE9F3" },
  { href: "/tasks", label: "Tasks & Checklist", color: "#0A7EA4", soft: "#E1F2F8" },
  { href: "/offers", label: "Offers & Decisions", color: "#6A8F1E", soft: "#EFF5E0" },
  { href: "/essays", label: "Essays & Writing", color: "#C2418E", soft: "#FBE9F3" },
  { href: "/activities", label: "Activities & Achievements", color: "#B7791F", soft: "#FBF1DC" },
  { href: "/recommendations", label: "Recommendations", color: "#0A7EA4", soft: "#E1F2F8" },
  { href: "/scores", label: "Test Scores & Academic Records", color: "#7A4FD0", soft: "#F0EAFB" },
  { href: "/explorer", label: "University Explorer", color: "#2F5BC2", soft: "#E8EEFB" },
  { href: "/research-notes", label: "Research Notes", color: "#6A8F1E", soft: "#EFF5E0" },
  { href: "/settings", label: "Settings", color: "#6B6A66", soft: "#F1EEE8" },
];
export const sectionFor = (path: string): Section | undefined => SECTIONS.find((s) => path.startsWith(s.href));
