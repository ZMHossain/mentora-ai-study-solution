import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { after, before, beforeEach, describe, test } from "node:test";
import { fileURLToPath } from "node:url";

const PDF = "data:application/pdf;base64,JVBERi0xLjQK";
const PNG = "data:image/png;base64,iVBORw0KGgo=";
const base = { subject: "Physics", topic: "Forces", question: "Help with 2(b)" };

describe("tutor attachments", () => {
  let aiServer;
  let ask;
  let sent;
  let aiStatus;

  before(async () => {
    aiServer = createServer(async (req, res) => {
      let body = "";
      for await (const chunk of req) body += chunk;
      sent.push(JSON.parse(body));
      res.writeHead(aiStatus, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ choices: [{ message: { content: "An answer" } }] }));
    }).listen(0, "127.0.0.1");
    await new Promise((resolve) => aiServer.once("listening", resolve));
    process.env.OPENAI_API_KEY = "test-key";
    process.env.OPENAI_BASE_URL = `http://127.0.0.1:${aiServer.address().port}`;

    const { TutorQuestion } = await import("../models/tutorQuestion.js");
    TutorQuestion.create = async (question) => question;
    const { askOpenAITutor } = await import("../controllers/aiController.js");
    ask = async (body) => {
      const result = { status: 200 };
      const res = {
        status(code) { result.status = code; return res; },
        json(value) { result.body = value; return res; },
      };
      await askOpenAITutor({ body: { ...base, ...body }, user: { userId: "u" } }, res);
      return result;
    };
  });
  beforeEach(() => { sent = []; aiStatus = 200; });
  after(() => aiServer.close());

  test("sends a PDF to the AI with the question", async () => {
    const result = await ask({ pdfData: PDF, pdfName: "paper.pdf" });
    assert.equal(result.status, 200);
    const content = sent[0].messages.at(-1).content;
    assert.match(content[0].text, /Subject: Physics[\s\S]*Help with 2\(b\)/);
    assert.deepEqual(content[1], {
      type: "file",
      file: { filename: "paper.pdf", file_data: PDF },
    });
    assert.match(sent[0].messages[0].content, /attached a PDF/);
  });

  test("keeps the PDF available on a follow-up", async () => {
    await ask({
      pdfData: PDF,
      messages: [{ role: "user", content: "Q" }, { role: "assistant", content: "A" }],
    });
    assert.equal(sent[0].messages.length, 4);
    assert.equal(sent[0].messages.at(-1).content[1].type, "file");
  });

  test("still sends images, and plain text without a file", async () => {
    await ask({ imageData: PNG, imageType: "image/png" });
    await ask({});
    assert.deepEqual(sent[0].messages.at(-1).content[1], {
      type: "image_url",
      image_url: { url: PNG },
    });
    assert.equal(typeof sent[1].messages.at(-1).content, "string");
    assert.doesNotMatch(sent[1].messages[0].content, /attached a PDF/);
  });

  test("refuses data that is not a PDF without calling the AI", async () => {
    for (const pdfData of [PNG, "data:application/pdf;base64,", { a: 1 }]) {
      const result = await ask({ pdfData });
      assert.equal(result.status, 400);
      assert.match(result.body.error, /PDF could not be read/);
    }
    assert.equal(sent.length, 0);
  });

  test("tells the student when the AI rejects the PDF", async () => {
    aiStatus = 400;
    const result = await ask({ pdfData: PDF });
    assert.equal(result.status, 502);
    assert.match(result.body.error, /with this PDF/);
  });
});

test("the server accepts the largest file the page allows", { timeout: 15000 }, async (t) => {
  const probe = createServer().listen(0, "127.0.0.1");
  await new Promise((resolve) => probe.once("listening", resolve));
  const { port } = probe.address();
  await new Promise((resolve) => probe.close(resolve));

  // Nothing listens on port 1, so this cannot reach a real database.
  const child = spawn(process.execPath, ["server.js"], {
    cwd: fileURLToPath(new URL("..", import.meta.url)),
    env: {
      ...process.env,
      PORT: String(port),
      JWT_SECRET: "only-for-this-test",
      MONGO_URI: "mongodb://127.0.0.1:1/test",
    },
  });
  t.after(() => child.kill());
  await new Promise((resolve, reject) => {
    child.stdout.on("data", (chunk) => {
      if (String(chunk).includes("Server is running")) resolve();
    });
    child.once("close", () => reject(new Error("Server stopped early")));
  });

  const pdfData = `data:application/pdf;base64,${Buffer.alloc(8 * 1024 * 1024).toString("base64")}`;
  const response = await fetch(`http://127.0.0.1:${port}/api/tutor/ask`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...base, pdfData }),
  });
  // 401 means the body was accepted and the login check ran; 413 means too big.
  assert.equal(response.status, 401);
});
