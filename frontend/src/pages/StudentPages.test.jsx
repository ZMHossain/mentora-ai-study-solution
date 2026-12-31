import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import useStudentData from "../utils/useStudentData";
import MistakeBook from "./MistakeBook";
import Progress from "./Progress";
import Saved from "./Saved";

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
});
