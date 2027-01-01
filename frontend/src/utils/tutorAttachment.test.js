import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readTutorAttachment } from "./tutorAttachment";

describe("readTutorAttachment", () => {
  beforeEach(() => {
    vi.stubGlobal("FileReader", class {
      readAsDataURL(file) {
        if (file.broken) return this.onerror();
        this.result = `data:${file.type};base64,QUJD`;
        this.onload();
      }
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("sends a PDF with its name", async () => {
    expect(await readTutorAttachment({ name: "paper.pdf", type: "application/pdf" }))
      .toEqual({ pdfData: "data:application/pdf;base64,QUJD", pdfName: "paper.pdf" });
  });

  it("sends an image as an image", async () => {
    expect(await readTutorAttachment({ name: "q.png", type: "image/png" }))
      .toEqual({ imageData: "data:image/png;base64,QUJD", imageType: "image/png" });
  });

  it("sends nothing when no file is chosen", async () => {
    expect(await readTutorAttachment(null)).toEqual({});
  });

  it("reports a file that cannot be read", async () => {
    await expect(readTutorAttachment({ type: "application/pdf", broken: true }))
      .rejects.toThrow("Unable to read the selected file");
  });
});
