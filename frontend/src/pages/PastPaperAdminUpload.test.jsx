import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import PastPaperAdminUpload from "./PastPaperAdminUpload";

describe("PastPaperAdminUpload", () => {
  it("keeps the upload action available before both PDFs are selected", () => {
    const markup = renderToStaticMarkup(
      createElement(PastPaperAdminUpload, { collapsible: false }),
    );

    expect(markup).toContain('type="submit"');
    expect(markup).toContain(">Upload PDFs</button>");
    expect(markup).not.toContain('type="submit" disabled=""');
    expect(markup).not.toContain('type="file" accept="application/pdf,.pdf" required');
  });
});
