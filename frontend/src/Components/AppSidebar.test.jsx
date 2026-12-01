import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import AppSidebar from "./AppSidebar";
import { APP_PAGE_NAMES, getSidebarPageLabel } from "./sidebarNavigation";

const expectedRoutes = [
  "Dashboard",
  "DailyRoutine",
  "DailyTracker",
  "Study Plan",
  "Topics",
  "Past Paper Solver",
  "Ask Tutor",
  "Mock Exam",
  "Mistake Book",
  "Flashcards",
  "Notes",
  "Saved",
  "Progress",
  "Achievements",
  "Profile",
  "General Settings",
  "FAQ",
  "About Us",
];

function renderSidebar(page = "Dashboard", overrides = {}) {
  return renderToStaticMarkup(createElement(AppSidebar, {
    page,
    subject: "Physics 5054",
    setSubject: vi.fn(),
    subjects: ["Physics 5054", "Chemistry 5070"],
    collapsed: false,
    onToggleCollapsed: vi.fn(),
    mobileOpen: false,
    onCloseMobile: vi.fn(),
    onNavigate: vi.fn(),
    isAdmin: false,
    onLogout: vi.fn(),
    sidebarRef: null,
    ...overrides,
  }));
}

describe("AppSidebar", () => {
  it("keeps all current application destinations in the sidebar route map", () => {
    expectedRoutes.forEach((route) => {
      expect(APP_PAGE_NAMES).toContain(route);
    });
    expect(getSidebarPageLabel("Topics")).toBe("Syllabus & Topics");
    expect(getSidebarPageLabel("Past Paper Solver")).toBe("Past Papers");
    expect(getSidebarPageLabel("Achievements")).toBe("Achievements");
  });

  it("highlights the current route and opens Library for its active child", () => {
    const markup = renderSidebar("Saved");

    expect(markup).toContain('aria-current="page"');
    expect(markup).toContain("Library");
    expect(markup).toContain("Notes");
    expect(markup).toContain("Saved Items");
    expect(markup).toContain('value="Physics 5054" selected');
    expect(markup).toContain('value="Chemistry 5070"');
  });

  it("keeps both day-tracking routes available under My Day", () => {
    const markup = renderSidebar("DailyTracker");

    expect(markup).toContain("My Day");
    expect(markup).toContain("Daily Routine");
    expect(markup).toContain("Daily Tracker");
    expect(markup).toContain('aria-current="page"');
  });

  it("keeps Progress and Achievements available under their shared destination", () => {
    const markup = renderSidebar("Achievements");

    expect(markup).toContain("Progress &amp; Achievements");
    expect(markup).toContain("Progress");
    expect(markup).toContain("Achievements");
    expect(markup).toContain('aria-current="page"');
  });

  it("exposes modal drawer semantics and existing admin navigation when enabled", () => {
    const markup = renderSidebar("Admin Upload", {
      mobileOpen: true,
      isAdmin: true,
    });

    expect(markup).toContain('role="dialog"');
    expect(markup).toContain('aria-modal="true"');
    expect(markup).toContain("Admin Upload");
    expect(markup).toContain("General Settings");
    expect(markup).toContain("Help &amp; FAQ");
  });
});
