export const SIDEBAR_SECTIONS = [
  {
    title: "OVERVIEW",
    items: [
      { label: "Dashboard", page: "Dashboard", icon: "layout-dashboard" },
      {
        label: "My Day",
        page: "DailyRoutine",
        icon: "calendar-days",
        children: [
          { label: "Daily Routine", page: "DailyRoutine", icon: "calendar-check" },
          { label: "Daily Tracker", page: "DailyTracker", icon: "chart-no-axes-combined" },
        ],
      },
    ],
  },
  {
    title: "STUDY",
    items: [
      { label: "Study Plan", page: "Study Plan", icon: "calendar-check" },
      { label: "Syllabus & Topics", page: "Topics", icon: "book-open" },
    ],
  },
  {
    title: "PRACTICE",
    items: [
      { label: "Past Papers", page: "Past Paper Solver", icon: "file-text" },
      { label: "AI Tutor", page: "Ask Tutor", icon: "sparkles" },
      { label: "Mock Exams", page: "Mock Exam", icon: "clipboard-check" },
    ],
  },
  {
    title: "REVISE",
    items: [
      { label: "Mistake Book", page: "Mistake Book", icon: "notebook-pen" },
      { label: "Flashcards", page: "Flashcards", icon: "layers" },
      {
        label: "Library",
        icon: "library-big",
        children: [
          { label: "Notes", page: "Notes", icon: "file-text" },
          { label: "Saved Items", page: "Saved", icon: "layers" },
        ],
      },
    ],
  },
  {
    title: "INSIGHTS",
    items: [
      {
        label: "Progress & Achievements",
        page: "Progress",
        icon: "chart-no-axes-combined",
        children: [
          { label: "Progress", page: "Progress", icon: "chart-no-axes-combined" },
          { label: "Achievements", page: "Achievements", icon: "sparkles" },
        ],
      },
    ],
  },
];

export const PROFILE_DESTINATIONS = [
  { label: "Profile", page: "Profile", icon: "user-round" },
  { label: "General Settings", page: "General Settings", icon: "settings" },
  { label: "Help & FAQ", page: "FAQ", icon: "circle-help" },
  { label: "About Mentora", page: "About Us", icon: "info" },
];

const PAGE_LABELS = Object.fromEntries(
  SIDEBAR_SECTIONS.flatMap((section) =>
    section.items.flatMap((item) => [
      ...(item.page ? [[item.page, item.label]] : []),
      ...(item.children || []).map((child) => [child.page, child.label]),
    ]),
  ),
);
Object.assign(
  PAGE_LABELS,
  Object.fromEntries(PROFILE_DESTINATIONS.map(({ label, page }) => [page, label])),
  { "Admin Upload": "Admin Upload" },
);

export const APP_PAGE_NAMES = Object.keys(PAGE_LABELS);

export function getSidebarPageLabel(page) {
  return PAGE_LABELS[page] || page;
}
