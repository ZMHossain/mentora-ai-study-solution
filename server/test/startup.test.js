import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { createServer } from "node:net";
import { after, before, describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import jwt from "jsonwebtoken";

const serverDir = fileURLToPath(new URL("..", import.meta.url));
const PUBLIC_DEFAULT = "mentora_secret_key_123";

// Values set here win over server/.env, because dotenv keeps existing ones.
// Nothing listens on port 1, so no test can reach a real database.
function startServer(env) {
  const child = spawn(process.execPath, ["server.js"], {
    cwd: serverDir,
    env: {
      ...process.env,
      MONGO_URI: "mongodb://127.0.0.1:1/test",
      OPENAI_API_KEY: "",
      GEMINI_API_KEY: "",
      ...env,
    },
  });
  child.output = "";
  child.stdout.on("data", (chunk) => (child.output += chunk));
  child.stderr.on("data", (chunk) => (child.output += chunk));
  return child;
}

async function freePort() {
  const probe = createServer().listen(0, "127.0.0.1");
  await new Promise((resolve) => probe.once("listening", resolve));
  const { port } = probe.address();
  await new Promise((resolve) => probe.close(resolve));
  return port;
}

describe("startup without a usable JWT_SECRET", () => {
  for (const [name, value] of [
    ["empty", ""],
    ["blank", "   "],
    ["the old public default", PUBLIC_DEFAULT],
  ]) {
    test(`refuses to start when it is ${name}`, { timeout: 15000 }, async (t) => {
      const child = startServer({ JWT_SECRET: value, PORT: "0" });
      t.after(() => child.kill());
      const code = await new Promise((resolve) => child.once("close", resolve));
      assert.equal(code, 1);
      assert.match(child.output, /JWT_SECRET is (not )?set/);
      assert.doesNotMatch(child.output, /Server is running/);
    });
  }
});

describe("running server", () => {
  const secret = randomBytes(32).toString("hex");
  let child;
  let baseUrl;

  before(async () => {
    const port = await freePort();
    baseUrl = `http://127.0.0.1:${port}/api`;
    child = startServer({ JWT_SECRET: secret, PORT: String(port) });
    await new Promise((resolve, reject) => {
      child.stdout.on("data", () => {
        if (child.output.includes("Server is running")) resolve();
      });
      child.once("close", () => reject(new Error(child.output)));
    });
  }, { timeout: 15000 });

  after(() => child?.kill());

  const post = (path, token) =>
    fetch(`${baseUrl}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: "{}",
    });

  test("no longer serves the open evaluate route", async () => {
    assert.equal((await post("/evaluate")).status, 404);
    assert.equal((await post("/tutor/evaluate")).status, 404);
  });

  test("requires a login on every AI route the app uses", async () => {
    for (const path of [
      "/tutor/ask",
      "/past-papers/ask",
      "/past-papers/solve-upload",
      "/past-papers/upload-pdf",
    ]) {
      assert.equal((await post(path)).status, 401, path);
    }
  });

  test("rejects a login forged with the old public default", async () => {
    const forged = jwt.sign({ userId: "forged" }, PUBLIC_DEFAULT);
    assert.equal((await post("/tutor/ask", forged)).status, 403);
  });

  test("accepts a login signed with the configured secret", async () => {
    // 400 comes from the route itself, so the token got past the login check.
    const valid = jwt.sign({ userId: "student" }, secret);
    assert.equal((await post("/tutor/ask", valid)).status, 400);
  });
});
