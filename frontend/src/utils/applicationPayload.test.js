import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizeApplicationPayload,
  normalizeDateInput,
} from "./applicationPayload.js";

test("create payload omits empty optional dates", () => {
  const payload = normalizeApplicationPayload(
    {
      companyName: "Acme",
      assessmentDeadline: "",
      interviewDate: "",
      applicationDate: "2026-12-21",
    },
    "create"
  );

  assert.equal("assessmentDeadline" in payload, false);
  assert.equal("interviewDate" in payload, false);
  assert.equal(payload.applicationDate, "2026-12-21");
});

test("create payload preserves valid optional dates", () => {
  const payload = normalizeApplicationPayload(
    {
      companyName: "Acme",
      assessmentDeadline: "2026-12-30",
      interviewDate: "2027-01-10",
      applicationDate: "2026-12-21",
    },
    "create"
  );

  assert.equal(payload.assessmentDeadline, "2026-12-30");
  assert.equal(payload.interviewDate, "2027-01-10");
});

test("update payload sends null for cleared optional dates", () => {
  const payload = normalizeApplicationPayload(
    {
      companyName: "Acme",
      assessmentDeadline: "",
      interviewDate: "",
    },
    "update"
  );

  assert.equal(payload.assessmentDeadline, null);
  assert.equal(payload.interviewDate, null);
});

test("invalid date inputs are normalized to null", () => {
  assert.equal(normalizeDateInput("2026-02-30"), null);
  assert.equal(normalizeDateInput("not-a-date"), null);
  assert.equal(normalizeDateInput(""), null);
});

test("update payload drops database-managed fields", () => {
  const payload = normalizeApplicationPayload(
    {
      _id: "abc123",
      user: "user123",
      createdAt: "2026-12-20T00:00:00.000Z",
      updatedAt: "2026-12-20T00:00:00.000Z",
      __v: 0,
      companyName: "Acme",
      status: "Assessment",
      salary: 50000,
      applicationDate: "2026-12-20",
      assessmentDeadline: "2026-12-24",
      interviewDate: "2026-12-29",
    },
    "update"
  );

  assert.deepEqual(payload, {
    companyName: "Acme",
    status: "Assessment",
    salary: 50000,
    applicationDate: "2026-12-20",
    assessmentDeadline: "2026-12-24",
    interviewDate: "2026-12-29",
  });
});

test("empty salary is cleared on update and omitted on create", () => {
  assert.equal(normalizeApplicationPayload({ salary: "" }, "update").salary, null);
  assert.equal("salary" in normalizeApplicationPayload({ salary: "" }, "create"), false);
  assert.equal(normalizeApplicationPayload({ salary: 0 }, "update").salary, 0);
});
