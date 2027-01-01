import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import useStudentData from "../utils/useStudentData";
import Achievements from "./Achievements";
import Dashboard from "./Dashboard";
import MistakeBook from "./MistakeBook";
import Progress from "./Progress";
import Saved from "./Saved";
import StudyPlan from "./StudyPlan";
import Topics from "./Topics";

vi.mock("../utils/useStudentData", () => ({ default: vi.fn() }));

const subject = "Physics 5054";
const createdAt = "2026-03-04T10:00:00.000Z";
const render = (page, state = {}, signedIn = true) => {
  useStudentData.mockReturnValue({ reload: vi.fn(), setData: vi.fn(), ...state });
  return renderToStaticMarkup(
    createElement(page, { subject, signedIn, navigate: vi.fn(), onLogin: vi.fn() }),
  );
};

describe("per-student pages", () => {
  beforeEach(() => vi.clearAllMocks());

  it.each([
    [Saved, "saved questions"],
    [MistakeBook, "mistakes"],
    [Progress, "progress"],
    [Achievements, "achievements"],
    [StudyPlan, "study plan"],
    [Topics, "progress"],
    [Dashboard, "progress"],
  ])("asks for a login, then shows loading and error states", (page, what) => {
    expect(render(page, {}, false)).toContain(`Log in to see your ${what}`);
    expect(render(page)).toContain(`Loading your ${what}`);
    expect(render(page, { error: new Error("Server is down") })).toContain("Server is down");
    const expired = Object.assign(new Error("Invalid"), { status: 403 });
    expect(render(page, { error: expired })).toContain("Your login has expired");
  });

  it("shows empty states instead of made-up content", () => {
    expect(render(Saved, { data: [] })).toContain("No saved questions yet");
    expect(render(MistakeBook, { data: [] })).toContain("No mistakes recorded yet");
    const progress = render(Progress, {
      data: { subject, asked: 0, saved: 0, mistakes: 0, topics: [] },
    });
    expect(progress).toContain("No Physics 5054 activity yet");
    expect(progress).not.toMatch(/\d%/);
  });

  it("shows the student's own items", () => {
    expect(
      render(Saved, {
        data: [{ _id: "1", subject, topic: "Waves", question: "What is a wave?", createdAt }],
      }),
    ).toContain("What is a wave?");
    const mistakes = render(MistakeBook, {
      data: [
        {
          _id: "1",
          subject,
          topic: "Waves",
          questionText: "Find the period",
          studentAnswer: "5 s",
          correctMarkScheme: "0.2 s",
          createdAt,
        },
      ],
    });
    ["Find the period", "5 s", "0.2 s", "4 Mar 2026"].forEach((text) =>
      expect(mistakes).toContain(text),
    );
  });

  it("shows real totals and lists topics not started", () => {
    const markup = render(Progress, {
      data: {
        subject,
        asked: 3,
        saved: 0,
        mistakes: 1,
        topics: [{ topic: "Waves", asked: 3, saved: 0, mistakes: 1, lastActivity: createdAt }],
      },
    });
    expect(markup).toContain("3 asked · 1 mistake · last on 4 Mar 2026");
    expect(markup).toContain("Not started yet: Motion, forces and energy;");
    expect(markup).not.toMatch(/\d%/);
  });

  it("shows real work on Dashboard and Topics, with no invented scores", () => {
    const data = {
      subject,
      asked: 3,
      saved: 0,
      mistakes: 1,
      topics: [{ topic: "Waves", asked: 3, saved: 0, mistakes: 1, lastActivity: createdAt }],
    };
    const dashboard = render(Dashboard, { data });
    expect(dashboard).toContain("1/6");
    expect(dashboard).toContain("3 asked · 1 mistake");
    const topics = render(Topics, { data });
    expect(topics).toContain("3 asked · 1 mistake · last on 4 Mar 2026");
    expect(topics.match(/Not started yet/g)).toHaveLength(5);
    expect(dashboard + topics).not.toMatch(/\d%/);
    expect(render(Dashboard, {}, false)).not.toContain("Topics started");
  });

  it("shows earned badges and how far the others are", () => {
    const markup = render(Achievements, {
      data: [
        { name: "First Question", goal: "Ask", count: 1, target: 1, unlocked: true },
        { name: "Plan Keeper", goal: "Finish", count: 2, target: 5, unlocked: false },
      ],
    });
    expect(markup).toContain("Unlocked");
    expect(markup).toContain("2 of 5");
  });
});
