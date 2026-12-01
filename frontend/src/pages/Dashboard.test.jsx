import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import Dashboard from "./Dashboard";
import { dashboardCards, quickActions } from "../data/appData";
import { APP_PAGE_NAMES, getSidebarPageLabel } from "../Components/sidebarNavigation";

describe("Dashboard navigation labels", () => {
  it("uses the current sidebar names for feature cards and quick actions", () => {
    const markup = renderToStaticMarkup(createElement(Dashboard, {
      greeting: "Welcome",
      subject: "Physics 5054",
      navigate: vi.fn(),
      isBangla: false,
    })).replaceAll("&amp;", "&");

    ["AI Tutor", "Past Papers", "Study Plan", "Syllabus & Topics"].forEach((label) => {
      expect(markup).toContain(label);
    });
    ["Mistake Book", "Mock Exams", "Library · Notes", "Flashcards"].forEach((label) => {
      expect(markup).toContain(label);
    });
    expect(markup).not.toContain("Ask AI Tutor");
    expect(markup).not.toContain("Past Paper Solver");
    expect(markup).not.toContain("Ask Tutor");
  });

  it("keeps every Dashboard shortcut mapped to an existing app page", () => {
    [...dashboardCards, ...quickActions].forEach((shortcut) => {
      expect(APP_PAGE_NAMES).toContain(shortcut.target);
    });
    expect(getSidebarPageLabel("Topics")).toBe("Syllabus & Topics");
    expect(APP_PAGE_NAMES).toContain("DailyRoutine");
    expect(APP_PAGE_NAMES).toContain("DailyTracker");
    expect(APP_PAGE_NAMES).toContain("Progress");
    expect(APP_PAGE_NAMES).toContain("Achievements");
    expect(APP_PAGE_NAMES).toContain("Saved");
  });
});
