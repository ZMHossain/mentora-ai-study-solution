import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { after, before, beforeEach, describe, mock, test } from "node:test";
import express from "express";
import jwt from "jsonwebtoken";

// Set before the login check is loaded, because it reads the secret once.
process.env.JWT_SECRET = randomBytes(32).toString("hex");
const { default: studentRoutes } = await import("../routes/studentRoutes.js");
const { MistakeBook } = await import("../models/MistakeBook.js");
const { StudyPlan } = await import("../models/StudyPlan.js");
const { longestStreak } = await import("../controllers/achievementController.js");
const { TutorQuestion } = await import("../models/tutorQuestion.js");

const ME = "64b000000000000000000001";
const SOMEONE_ELSE = "64b000000000000000000002";
const ITEM = "64b0000000000000000000aa";
const token = jwt.sign({ userId: ME }, process.env.JWT_SECRET);

describe("student routes", () => {
  let server;
  let baseUrl;

  before(async () => {
    const app = express();
    app.use(express.json());
    app.use("/api/student", studentRoutes);
    server = app.listen(0, "127.0.0.1");
    await new Promise((resolve) => server.once("listening", resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}/api/student`;
  });
  after(() => server.close());
  beforeEach(() => mock.restoreAll());

  const call = (path, { method = "GET", body, auth = token } = {}) =>
    fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(auth ? { Authorization: `Bearer ${auth}` } : {}),
      },
      body: body && JSON.stringify(body),
    });
  // Stands in for Model.find().select().sort().
  const query = (result) => ({ select: () => ({ sort: async () => result }) });

  test("every route needs a login", async () => {
    for (const [method, path] of [
      ["GET", "/saved-questions"],
      ["DELETE", `/saved-questions/${ITEM}`],
      ["GET", "/mistakes"],
      ["POST", "/mistakes"],
      ["DELETE", `/mistakes/${ITEM}`],
      ["GET", "/progress?subject=Physics"],
      ["GET", "/achievements"],
      ["GET", "/study-tasks?from=2027-01-04&to=2027-01-10"],
      ["POST", "/study-tasks"],
      ["PUT", `/study-tasks/${ITEM}`],
      ["DELETE", `/study-tasks/${ITEM}`],
    ]) {
      const response = await call(path, { method, auth: null });
      assert.equal(response.status, 401, `${method} ${path}`);
    }
  });

  test("lists only the signed-in student's items", async () => {
    const mistakes = mock.method(MistakeBook, "find", () => query([]));
    const saved = mock.method(TutorQuestion, "find", () => query([]));
    await call(`/mistakes?userId=${SOMEONE_ELSE}`);
    await call(`/saved-questions?userId=${SOMEONE_ELSE}`);
    assert.deepEqual(mistakes.mock.calls[0].arguments, [{ userId: ME }]);
    assert.deepEqual(saved.mock.calls[0].arguments, [
      { userId: ME, response: "" },
    ]);
  });

  test("a new mistake belongs to the signed-in student, whatever is sent", async () => {
    const created = mock.method(
      MistakeBook,
      "create",
      async (values) => new MistakeBook(values),
    );
    const response = await call("/mistakes", {
      method: "POST",
      body: {
        userId: SOMEONE_ELSE,
        subject: "Physics 5054",
        topic: "Waves",
        questionText: "Find the period.",
      },
    });
    assert.equal(response.status, 201);
    assert.equal(created.mock.calls[0].arguments[0].userId, ME);
    assert.equal("userId" in (await response.json()), false);
  });

  test("rejects a mistake with no question", async () => {
    const response = await call("/mistakes", {
      method: "POST",
      body: { subject: "Physics 5054", topic: "Waves", questionText: "  " },
    });
    assert.equal(response.status, 400);
  });

  test("removes only the signed-in student's items", async () => {
    for (const [model, path, extra] of [
      [MistakeBook, "/mistakes", {}],
      [TutorQuestion, "/saved-questions", { response: "" }],
      [StudyPlan, "/study-tasks", {}],
    ]) {
      const remove = mock.method(model, "findOneAndDelete", async () => null);
      const response = await call(`${path}/${ITEM}`, { method: "DELETE" });
      assert.equal(response.status, 404);
      assert.deepEqual(remove.mock.calls[0].arguments, [
        { _id: ITEM, userId: ME, ...extra },
      ]);
      const malformed = await call(`${path}/not-an-id`, { method: "DELETE" });
      assert.equal(malformed.status, 404);
    }
  });

  test("progress adds up the student's own topics", async () => {
    const early = new Date("2026-01-01");
    const late = new Date("2026-02-01");
    const questions = mock.method(TutorQuestion, "aggregate", async () => [
      { _id: "Waves", asked: 3, saved: 1, lastActivity: early },
    ]);
    const mistakes = mock.method(MistakeBook, "aggregate", async () => [
      { _id: "Waves", mistakes: 2, lastActivity: late },
      { _id: "Space physics", mistakes: 1, lastActivity: early },
    ]);
    const body = await (await call("/progress?subject=Physics%205054")).json();
    for (const { mock: { calls } } of [questions, mistakes]) {
      const { userId, subject } = calls[0].arguments[0][0].$match;
      assert.equal(String(userId), ME);
      assert.equal(subject, "Physics 5054");
    }
    assert.deepEqual(body, {
      subject: "Physics 5054",
      asked: 3,
      saved: 1,
      mistakes: 3,
      topics: [
        { topic: "Waves", asked: 3, saved: 1, mistakes: 2, lastActivity: late.toISOString() },
        { topic: "Space physics", asked: 0, saved: 0, mistakes: 1, lastActivity: early.toISOString() },
      ],
    });
  });

  test("progress needs a subject", async () => {
    assert.equal((await call("/progress")).status, 400);
  });

  test("study tasks belong to the signed-in student, whatever is sent", async () => {
    const find = mock.method(StudyPlan, "find", () => query([]));
    await call(`/study-tasks?from=2027-01-04&to=2027-01-10&userId=${SOMEONE_ELSE}`);
    assert.deepEqual(find.mock.calls[0].arguments, [
      { userId: ME, day: { $gte: "2027-01-04", $lte: "2027-01-10" } },
    ]);

    const create = mock.method(
      StudyPlan,
      "create",
      async (values) => new StudyPlan(values),
    );
    const made = await call("/study-tasks", {
      method: "POST",
      body: { userId: SOMEONE_ELSE, day: "2027-01-04", taskName: "Revise waves" },
    });
    assert.equal(made.status, 201);
    assert.equal(create.mock.calls[0].arguments[0].userId, ME);

    const update = mock.method(StudyPlan, "findOneAndUpdate", async () => null);
    const missing = await call(`/study-tasks/${ITEM}`, {
      method: "PUT",
      body: { isCompleted: true, userId: SOMEONE_ELSE },
    });
    assert.equal(missing.status, 404);
    const [filter, change] = update.mock.calls[0].arguments;
    assert.deepEqual(filter, { _id: ITEM, userId: ME });
    assert.equal("userId" in change, false);
  });

  test("rejects study tasks and weeks without a proper day", async () => {
    for (const body of [
      { day: "Monday", taskName: "Revise" },
      { day: "2027-01-04", taskName: "  " },
    ]) {
      const response = await call("/study-tasks", { method: "POST", body });
      assert.equal(response.status, 400);
    }
    assert.equal((await call("/study-tasks?from[$gt]=&to=2027-01-10")).status, 400);
  });

  test("a streak needs days in a row", () => {
    assert.equal(longestStreak([]), 0);
    assert.equal(longestStreak(["2027-01-01", "2026-12-31", "2026-12-31", "2027-01-02"]), 3);
    assert.equal(longestStreak(["2027-01-01", "2027-01-03"]), 1);
  });
});
