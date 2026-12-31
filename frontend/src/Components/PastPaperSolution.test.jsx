import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import PastPaperSolution from "./PastPaperSolution";

const solution = {
  questionLabel: "Q4",
  questionText: "",
  questionParts: [
    {
      label: "a",
      text: "Find $x^2$ when $x=3$.",
      marks: 2,
      subparts: [{ label: "i", text: "State the units.", marks: 1 }],
    },
  ],
  finalAnswer: "$x^2 = 9$",
  steps: [
    {
      explanation: "Use $\\frac{18}{2}$.",
      equation: "$$\\frac{18}{2}=9$$",
      mark: "[M1]",
    },
  ],
  examinerPitfall: "Do not write $2x$.",
};

function render(overrides) {
  return renderToStaticMarkup(
    createElement(PastPaperSolution, {
      solution: { ...solution, ...overrides },
      onAskAboutStep: () => {},
    }),
  );
}

describe("PastPaperSolution", () => {
  it("typesets maths in every solution field", () => {
    const html = render();

    expect(html).not.toContain("$");
    // 2 in the part, 1 answer, 1 equation, 1 explanation, 1 pitfall
    expect(html.match(/class="katex"/g)).toHaveLength(6);
  });

  it("shows parts and nested subparts when there is no opening text", () => {
    const html = render();

    expect(html).toContain("(a)");
    expect(html).toContain("[2]");
    expect(html).toContain("(i)");
    expect(html).toContain("State the units.");
  });

  it("shows the diagram, or the reason it is missing", () => {
    expect(
      render({ illustration: { src: "data:image/png;base64,AA", alt: "Ray" } }),
    ).toContain('<img src="data:image/png;base64,AA" alt="Ray"');
    expect(render({ illustration: { error: "No diagram." } })).toContain(
      "No diagram.",
    );
    expect(render()).not.toContain("tutor-illustration");
  });
});
