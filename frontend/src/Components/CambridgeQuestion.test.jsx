import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import CambridgeQuestion from "./CambridgeQuestion";

function renderQuestion(props) {
  return renderToStaticMarkup(createElement(CambridgeQuestion, props));
}

describe("CambridgeQuestion", () => {
  it("separates all lettered parts and nested roman subparts from plain question text", () => {
    const html = renderQuestion({
      questionNumber: 3,
      questionText: `3
(a) Give the general formula of the homologous series of alcohols. [1]
(b) State two characteristics of a homologous series. [2]
(c) The equation for ethanol reacting with sodium is:

$$
2\\mathrm{Na}+2\\mathrm{C_2H_5OH}\\rightarrow\\mathrm{H_2}+2\\mathrm{C_2H_5ONa}
$$

A 1.35 g sample of sodium is added to excess ethanol.
(c)(i) Calculate the volume of hydrogen formed using $\\frac{1.35}{23}=0.0587$. [2]
(c)(ii) Water is added to the mixture. The litmus changes blue; name the ion. [1]
(d) State two uses for ethanol. [2]
(e) Describe the manufacture of ethanol from ethene.`,
    });

    expect(html).toContain('<h2 class="cambridge-question-number">3</h2>');
    expect(html).toContain("<msub>");
    expect(html).toContain("<mfrac>");
    expect(html).toContain('class="katex-display"');
    expect(html).toContain("[1]");
    expect(html).toContain("[2]");
    expect(html).toContain("(ii)");
    expect(html.indexOf("Give the general formula")).toBeLessThan(
      html.indexOf("State two characteristics"),
    );
    expect(html.indexOf("(c)")).toBeLessThan(html.indexOf("(i)"));
    expect(html.indexOf("(i)")).toBeLessThan(html.indexOf("(ii)"));
    expect(html.indexOf("(ii)")).toBeLessThan(html.indexOf("(d)"));
    expect(html).toContain("Describe the manufacture of ethanol from ethene.");
  });

  it("splits inline part and subpart labels only at clear punctuation boundaries", () => {
    const html = renderQuestion({
      questionNumber: 3,
      questionText:
        "3 (a) Give the formula. [1] (b) State two properties. [2] " +
        "(c) Sodium reacts with ethanol. (i) Calculate the gas volume. [2] " +
        "(ii) Name the ion. [1] (d) State two uses.",
    });

    expect(html).toContain("Give the formula.");
    expect(html).toContain("State two properties.");
    expect(html).toContain("Sodium reacts with ethanol.");
    expect(html).toContain("Calculate the gas volume.");
    expect(html).toContain("Name the ion.");
    expect(html).toContain("State two uses.");
    expect(html.indexOf("Give the formula.")).toBeLessThan(
      html.indexOf("State two properties."),
    );
    expect(html.indexOf("Calculate the gas volume.")).toBeLessThan(
      html.indexOf("Name the ion."),
    );
    expect(html.indexOf("Name the ion.")).toBeLessThan(
      html.indexOf("State two uses."),
    );
    expect(html).toContain("[1]");
    expect(html).toContain("[2]");
  });

  it("renders nested structured parts and aligns supplied marks without inventing them", () => {
    const html = renderQuestion({
      questionNumber: "Q3",
      questionText: "A sample of sodium reacts with excess ethanol.",
      parts: [
        { label: "a", text: "Give the general formula.", marks: 1 },
        {
          label: "c",
          text: "The reaction forms hydrogen.",
          marks: 3,
          subparts: [
            { label: "i", text: "Calculate the gas volume.", marks: 2 },
            { label: "ii", text: "Name the ion.", marks: 1 },
          ],
        },
      ],
    });

    expect(html).toContain('<h2 class="cambridge-question-number">3</h2>');
    expect(html).toContain("A sample of sodium reacts with excess ethanol.");
    expect(html).toContain('<span class="cambridge-question-mark">[1]</span>');
    expect(html).toContain('<span class="cambridge-question-mark">[3]</span>');
    expect(html).toContain('<span class="cambridge-question-mark">[2]</span>');
    expect(html).toContain('<span class="cambridge-question-mark">[1]</span>');
    expect(html).toContain("(c)");
    expect(html).toContain("(i)");
    expect(html).toContain("(ii)");
    expect(html).not.toContain("[undefined]");
  });

  it("does not mistake parenthetical math, prose, tables, or fenced code for question labels", () => {
    const html = renderQuestion({
      questionNumber: 4,
      questionText: `The expression $(a+b)$ has parentheses, and the temperature is 25 °C (i).

| Label | Value |
| --- | --- |
| (a) | 25 °C |

\`\`\`text
(b) this is literal code
\`\`\`

![apparatus diagram](https://example.com/apparatus.png)`,
    });

    expect(html).toContain("The expression");
    expect(html).toContain("<table>");
    expect(html).toContain("<pre><code");
    expect(html).toContain('<img src="https://example.com/apparatus.png"');
    expect(html).not.toContain("cambridge-question-part-label");
  });

  it("keeps a no-subpart question intact, including long text and inline equations", () => {
    const longPrompt = "word ".repeat(120);
    const html = renderQuestion({
      questionNumber: 1,
      questionText: `Calculate the acceleration using $F=ma$ and explain your answer. ${longPrompt}`,
    });

    expect(html).toContain('<h2 class="cambridge-question-number">1</h2>');
    expect(html).toContain("<mi>F</mi>");
    expect(html).toContain(longPrompt.trim());
    expect(html).not.toContain("cambridge-question-part-label");
  });
});
