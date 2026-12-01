import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { apiRequest } from "../api";
import AIResponse from "./AIResponse";
import CambridgeQuestion from "./CambridgeQuestion";
import MathText from "./MathText";

const malformedChemistryResponse = String.raw`(a) \\( \text{C}\_n\text{H}\_{2n+1}\text{OH} \\)

3. \text{Moles of Na} = \frac{1.35}{23} = 0.0587

Calculate the moles of sodium used: \\( \frac{1.35\text{ g}}{23\text{ g/mol}} = 0.0587\text{ mol} \\).

5. \text{Volume} = 0.02935 \times 24 = 0.7044\text{ dm}^3 \approx 0.70\text{ dm}^3`;

function renderResponse(markdown) {
  return renderToStaticMarkup(createElement(AIResponse, null, markdown));
}

describe("AIResponse", () => {
  it("renders inline and display math", () => {
    const html = renderResponse(
      String.raw`Inline \(x_1\) and display:

\[ \frac{a+b}{c} \]`,
    );

    expect(html).toContain("<msub>");
    expect(html).toContain("<mfrac>");
    expect(html).toContain('class="katex-display"');
  });

  it("normalizes double-escaped math delimiters", () => {
    const response = String.raw`Inline \\(x_1\\) and display \\[ \frac{1}{2} \\]`;
    const jsonBody = JSON.stringify({ response });
    const parsedResponse = JSON.parse(jsonBody).response;
    const html = renderResponse(parsedResponse);

    expect(jsonBody).toContain(String.raw`\\\\(`);
    expect(parsedResponse).toBe(response);
    expect(html).toContain("<msub>");
    expect(html).toContain("<mfrac>");
    expect(html).toContain('class="katex-display"');
  });

  it("supports dollar inline and display math delimiters", () => {
    const html = renderResponse(String.raw`Inline $x_1$, $10^{-3}$, $\Delta H$, and $\alpha$.

$$
\frac{a+b}{c}
$$`);

    expect(html).toContain("<msub>");
    expect(html).toContain("<msup>");
    expect(html).toContain("<mfrac>");
    expect(html).toContain("Δ");
    expect(html).toContain("α");
    expect(html).toContain('class="katex-display"');
  });

  it("renders Chemistry 2025 May/June Paper 2 Variant 1 notation", () => {
    const html = renderResponse(String.raw`### Question 3

\(\mathrm{CH_4 + Cl_2 \rightarrow CH_3Cl + HCl}\)

\(\Delta H = 652 - 771 = -119\ \text{kJ mol}^{-1}\)

The fraction is \(\frac{1}{2}\), the activation energy is \(E_a\), and
\(\sqrt{2} \leq \alpha + \beta\).`);

    expect(html).toContain("<h3>Question 3</h3>");
    expect(html).toContain("<msub>");
    expect(html).toContain("<msup>");
    expect(html).toContain("<mfrac>");
    expect(html).toContain("<msqrt>");
    expect(html).toContain("rightarrow");
    expect(html).toContain("Δ");
    expect(html).toContain("α");
    expect(html).toContain("β");
    expect(html).toContain("≤");
    expect(html).toContain("kJ mol");
  });

  it("renders the malformed chemistry solution without losing equations or list steps", () => {
    const html = renderResponse(malformedChemistryResponse);

    expect(html).toContain("<msub>");
    expect(html).toContain("<msup>");
    expect(html).toContain("<mfrac>");
    expect(html).toContain("<mo>=</mo>");
    expect(html).toContain('<ol start="3">');
    expect(html).toContain('<ol start="5">');
    expect(html).toContain("0.7044");
    expect(html).toContain("≈");
    expect(html).not.toContain(String.raw`\\(`);
    expect(html).not.toContain(String.raw`\_n`);
  });

  it("only repairs escaped subscripts outside text commands", () => {
    const html = renderResponse(
      String.raw`Formula $\mathrm{C}\_n$ and literal text $\text{file\_name}$.`,
    );

    expect(html).toContain("<msub>");
    expect(html).toContain(String.raw`\text{file\_name}`);
  });

  it("renders bare inline scientific notation in prose", () => {
    const html = renderResponse(
      String.raw`The energy is x^{2}, E_a, and \text{hydroxide ion } (OH^-).`,
    );

    expect(html).toContain("<msup>");
    expect(html).toContain("<msub>");
    expect(html).toContain("hydroxide ion");
  });

  it("preserves API response math through JSON parsing and the chat renderer", async () => {
    const responseText = malformedChemistryResponse;
    const networkBody = JSON.stringify({ response: responseText });
    expect(networkBody).toContain(String.raw`\\\\(`);
    vi.stubGlobal(
      "localStorage",
      { getItem: () => null },
    );
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(networkBody, {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      ),
    );

    try {
      const result = await apiRequest("/tutor/ask", {
        method: "POST",
        body: JSON.stringify({ question: "Calculate enthalpy." }),
      });
      const message = { role: "assistant", content: result.response };
      const html = renderToStaticMarkup(
        createElement(MathText, null, message.content),
      );

      expect(result.response).toBe(responseText);
      expect(message.content).toBe(responseText);
      expect(html).toContain("<msub>");
      expect(html).toContain("<mfrac>");
      expect(html).toContain("<msup>");
      expect(html).toContain("0.7044");
      expect(html).not.toContain(String.raw`\\(`);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("renders math fields from the past-paper solver JSON response", async () => {
    const solution = {
      questionLabel: "Q3",
      questionText: String.raw`(a) \\( \text{C}\_n\text{H}\_{2n+1}\text{OH} \\)`,
      finalAnswer: String.raw`5. \text{Volume} = 0.02935 \times 24 = 0.7044\text{ dm}^3 \approx 0.70\text{ dm}^3`,
      steps: [
        {
          explanation: String.raw`3. \text{Moles of Na} = \frac{1.35}{23} = 0.0587`,
        },
        {
          explanation: String.raw`Calculate the moles of sodium used: \\( \frac{1.35\text{ g}}{23\text{ g/mol}} = 0.0587\text{ mol} \\).`,
          equation: String.raw`\text{Volume} = 0.02935 \times 24 = 0.7044\text{ dm}^3 \approx 0.70\text{ dm}^3`,
        },
      ],
      examinerPitfall: String.raw`Do not round until the final value: $10^{-3}\text{ mol}$.`,
    };
    vi.stubGlobal("localStorage", { getItem: () => null });
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ solutions: [solution] }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      ),
    );

    try {
      const result = await apiRequest("/past-papers/solve-upload", {
        method: "POST",
        body: JSON.stringify({ questionSelection: "3" }),
      });
      const activeSolution = result.solutions[0];
      const html = renderToStaticMarkup(
        createElement(
          "section",
          null,
          createElement(CambridgeQuestion, {
            key: "question",
            questionNumber: activeSolution.questionLabel,
            questionText: activeSolution.questionText,
            parts: activeSolution.questionParts,
          }),
          createElement(MathText, { key: "answer" }, activeSolution.finalAnswer),
          ...activeSolution.steps.flatMap((step, index) => [
            ...(step.equation
              ? [
                  createElement(
                    MathText,
                    { key: `equation-${index}` },
                    step.equation,
                  ),
                ]
              : []),
            createElement(
              MathText,
              { key: `explanation-${index}` },
              step.explanation,
            ),
          ]),
          createElement(
            MathText,
            { key: "pitfall" },
            activeSolution.examinerPitfall,
          ),
        ),
      );

      expect(activeSolution).toEqual(solution);
      expect(html).toContain("<msub>");
      expect(html).toContain("<msup>");
      expect(html).toContain("<mfrac>");
      expect(html).toContain('<ol start="3">');
      expect(html).toContain('<ol start="5">');
      expect(html).toContain("0.7044");
      expect(html).not.toContain(String.raw`\\(`);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("keeps Unicode subscripts and superscripts readable", () => {
    const html = renderResponse("The sulfate ion is SO₄²⁻ and cm³.");

    expect(html).toContain("SO₄²⁻");
    expect(html).toContain("cm³");
  });

  it("preserves ordinary Markdown and GFM tables", () => {
    const html = renderResponse(`## Worked solution

**Important**

- First step
- Second step

[Mark scheme](https://example.com)

| Quantity | Value |
| --- | --- |
| Enthalpy | -119 kJ/mol |`);

    expect(html).toContain("<h2>Worked solution</h2>");
    expect(html).toContain("<strong>Important</strong>");
    expect(html).toContain("<ul>");
    expect(html).toContain('<a href="https://example.com">Mark scheme</a>');
    expect(html).toContain("<table>");
  });

  it("does not interpret math inside fenced or inline code", () => {
    const fenced = ["```latex", String.raw`\(\frac{1}{2}\)`, "```"].join("\n");
    const inline = `Use ${"`"}${String.raw`\[x^2\]`}${"`"} literally.`;
    const html = renderResponse(`${fenced}\n\n${inline}`);

    expect(html).toContain("<pre><code class=\"language-latex\">");
    expect(html).toContain(String.raw`\(\frac{1}{2}\)`);
    expect(html).toContain(String.raw`\[x^2\]`);
    expect(html).not.toContain('class="katex"');
  });

  it("does not crash on malformed or incomplete math", () => {
    expect(() =>
      renderResponse(String.raw`Malformed: $\notACommand{x}$`),
    ).not.toThrow();
    expect(() =>
      renderResponse(String.raw`Partial response: \( \frac{1}{`),
    ).not.toThrow();
  });
});
