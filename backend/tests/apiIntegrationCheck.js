const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const mongoose = require("mongoose");
const User = require("../models/User");
const Application = require("../models/Application");

const BASE_URL = process.env.API_TEST_URL || "http://localhost:5000";
const suffix = `${Date.now()}-${process.pid}`;
const testEmails = [
  `careertrack-api-a-${suffix}@example.com`,
  `careertrack-api-b-${suffix}@example.com`,
];
const testPassword = "Temporary123!";

const testUserIds = new Set();
const testApplicationIds = new Set();
let passed = 0;
let failed = 0;

function pass(name) {
  passed += 1;
  console.log(`PASS ${name}`);
}

function fail(name, detail) {
  failed += 1;
  console.log(`FAIL ${name}${detail ? `: ${detail}` : ""}`);
}

async function request(method, route, options = {}) {
  const headers = { "Content-Type": "application/json", ...options.headers };
  let response;

  try {
    response = await fetch(`${BASE_URL}${route}`, {
      method,
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
  } catch (error) {
    if (error?.name === "TypeError") {
      throw new Error(
        `API server is unavailable at ${BASE_URL}. Start the backend before running this test.`
      );
    }
    throw error;
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  return { status: response.status, data };
}

function expectStatus(actual, expected, name) {
  if (actual === expected) {
    pass(name);
    return true;
  }
  fail(name, `expected HTTP ${expected}, received HTTP ${actual}`);
  return false;
}

async function cleanup() {
  if (testApplicationIds.size) {
    await Application.deleteMany({
      _id: { $in: [...testApplicationIds] },
    }).catch(() => {});
  }

  if (testUserIds.size) {
    await Application.deleteMany({ user: { $in: [...testUserIds] } }).catch(
      () => {}
    );
    await User.deleteMany({ _id: { $in: [...testUserIds] } }).catch(() => {});
  }
}

function printSafeError(error) {
  failed += 1;
  const type = typeof error?.name === "string" ? error.name : "Error";
  let detail =
    type === "TypeError" || type === "Error"
      ? error.message
      : "Unexpected test exception";

  detail = detail
    .replace(/Bearer\s+[A-Za-z0-Z._-]+/gi, "Bearer [redacted]")
    .replace(/password["']?\s*[:=]\s*[^,\s}]+/gi, "password=[redacted]")
    .replace(/mongodb(?:\+srv)?:\/\/[^@\s]+@[^\s]+/gi, "MongoDB URI=[redacted]");

  console.log(`FAIL Unexpected test failure: ${type}`);
  console.log(`DETAIL ${detail}`);

  const locations =
    typeof error?.stack === "string"
      ? error.stack
          .split("\n")
          .slice(1, 4)
          .map((line) => line.match(/\(([^()]+):(\d+):(\d+)\)|at ([^()\s]+):(\d+):(\d+)/))
          .filter(Boolean)
          .map((match) => {
            const location = match[1] || match[4];
            const line = match[2] || match[5];
            const column = match[3] || match[6];
            const file = location ? location.split(/[\\\\/]/).pop() : "unknown";
            return `${file}:${line}:${column}`;
          })
      : [];

  if (locations.length) {
    console.log(`LOCATION ${locations.join(" <- ")}`);
  }
}

async function run() {
  let aToken = null;
  let bToken = null;

  try {
    if (!process.env.MONGO_URI) {
      fail("Test configuration", "MONGO_URI is not configured");
      process.exitCode = 1;
      return;
    }

    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000,
    });

    const health = await request("GET", "/");
    if (expectStatus(health.status, 200, "Server health")) {
      // Continue only when the server is reachable.
    } else {
      return;
    }

    const unauthorized = await request("GET", "/api/applications");
    expectStatus(
      unauthorized.status,
      401,
      "Applications require authentication"
    );

    const invalidRegister = await request("POST", "/api/auth/register", {
      body: { name: "A", email: "invalid", password: "12" },
    });
    expectStatus(invalidRegister.status, 400, "Invalid registration input");

    const registerA = await request("POST", "/api/auth/register", {
      body: {
        name: "CareerTrack API A",
        email: testEmails[0],
        password: testPassword,
      },
    });
    if (expectStatus(registerA.status, 201, "User A registration")) {
      aToken = registerA.data?.data?.token;
      testUserIds.add(registerA.data?.data?.user?.id);
    }

    const duplicate = await request("POST", "/api/auth/register", {
      body: {
        name: "CareerTrack API A",
        email: testEmails[0],
        password: testPassword,
      },
    });
    expectStatus(duplicate.status, 409, "Duplicate registration");

    const registerB = await request("POST", "/api/auth/register", {
      body: {
        name: "CareerTrack API B",
        email: testEmails[1],
        password: testPassword,
      },
    });
    if (expectStatus(registerB.status, 201, "User B registration")) {
      bToken = registerB.data?.data?.token;
      testUserIds.add(registerB.data?.data?.user?.id);
    }

    if (!aToken || !bToken) {
      fail("Authentication setup", "tokens were not issued");
      return;
    }

    const loginA = await request("POST", "/api/auth/login", {
      body: { email: testEmails[0], password: testPassword },
    });
    expectStatus(loginA.status, 200, "Valid login");

    const invalidLogin = await request("POST", "/api/auth/login", {
      body: { email: testEmails[0], password: "WrongPassword!" },
    });
    expectStatus(invalidLogin.status, 401, "Invalid login credentials");

    const me = await request("GET", "/api/auth/me", {
      headers: { Authorization: `Bearer ${aToken}` },
    });
    expectStatus(me.status, 200, "JWT authenticated user lookup");

    const invalidApplication = await request("POST", "/api/applications", {
      headers: { Authorization: `Bearer ${aToken}` },
      body: { companyName: "", employmentType: "Freelance", status: "Unknown" },
    });
    expectStatus(invalidApplication.status, 400, "Invalid application input");

    const createA = await request("POST", "/api/applications", {
      headers: { Authorization: `Bearer ${aToken}` },
      body: {
        companyName: "CareerTrack Test A",
        jobRole: "Software Developer Intern",
        employmentType: "Internship",
        location: "Remote - Bengaluru",
        salary: 30000,
        currency: "INR",
        applicationDate: new Date().toISOString(),
        status: "Applied",
        applicationLink: "https://example.com/test-a",
        notes: "Temporary API test record",
      },
    });
    const applicationAId = createA.data?.data?.application?._id;
    if (applicationAId) testApplicationIds.add(applicationAId);
    if (expectStatus(createA.status, 201, "Create application")) {
      if (!applicationAId) fail("Create application", "application ID missing");
    }

    const createB = await request("POST", "/api/applications", {
      headers: { Authorization: `Bearer ${bToken}` },
      body: {
        companyName: "CareerTrack Test B",
        jobRole: "QA Intern",
        employmentType: "Internship",
        location: "Pune",
        applicationDate: new Date().toISOString(),
        status: "Applied",
      },
    });
    const applicationBId = createB.data?.data?.application?._id;
    if (applicationBId) testApplicationIds.add(applicationBId);
    expectStatus(createB.status, 201, "Create another user's application");

    const listA = await request("GET", "/api/applications", {
      headers: { Authorization: `Bearer ${aToken}` },
    });
    if (expectStatus(listA.status, 200, "List owned applications")) {
      const owned = listA.data?.data?.applications || [];
      if (owned.length === 1 && owned[0]._id === applicationAId) {
        pass("Application list user isolation");
      } else {
        fail("Application list user isolation", "unexpected application set");
      }
    }

    const getA = await request("GET", `/api/applications/${applicationAId}`, {
      headers: { Authorization: `Bearer ${aToken}` },
    });
    expectStatus(getA.status, 200, "Retrieve owned application");

    const crossGet = await request(
      "GET",
      `/api/applications/${applicationAId}`,
      { headers: { Authorization: `Bearer ${bToken}` } }
    );
    expectStatus(crossGet.status, 404, "Cross-user application retrieval denied");

    const updateA = await request("PUT", `/api/applications/${applicationAId}`, {
      headers: { Authorization: `Bearer ${aToken}` },
      body: {
        status: "Interview",
        notes: "Updated by temporary test",
        assessmentDeadline: null,
        interviewDate: null,
        salary: null,
      },
    });
    if (expectStatus(updateA.status, 200, "Update owned application")) {
      const updated = updateA.data?.data?.application;
      if (
        updated?.assessmentDeadline === null &&
        updated?.interviewDate === null
      ) {
        pass("Clear optional application dates");
      } else {
        fail("Clear optional application dates", "saved dates were not cleared");
      }
      if (updated?.salary === null) {
        pass("Clear application salary");
      } else {
        fail("Clear application salary", "saved salary was not cleared");
      }
    }

    const invalidDateUpdate = await request(
      "PUT",
      `/api/applications/${applicationAId}`,
      {
        headers: { Authorization: `Bearer ${aToken}` },
        body: { assessmentDeadline: "not-a-date" },
      }
    );
    expectStatus(invalidDateUpdate.status, 400, "Reject invalid application date");

    const crossUpdate = await request(
      "PUT",
      `/api/applications/${applicationAId}`,
      {
        headers: { Authorization: `Bearer ${bToken}` },
        body: { status: "Rejected" },
      }
    );
    expectStatus(crossUpdate.status, 404, "Cross-user application update denied");

    const crossDelete = await request(
      "DELETE",
      `/api/applications/${applicationAId}`,
      { headers: { Authorization: `Bearer ${bToken}` } }
    );
    expectStatus(crossDelete.status, 404, "Cross-user application deletion denied");

    const deleteA = await request(
      "DELETE",
      `/api/applications/${applicationAId}`,
      { headers: { Authorization: `Bearer ${aToken}` } }
    );
    expectStatus(deleteA.status, 200, "Delete owned application");

    if (failed === 0) {
      console.log(`RESULT passed=${passed} failed=${failed}`);
    } else {
      console.log(`RESULT passed=${passed} failed=${failed}`);
      process.exitCode = 1;
    }
  } catch (error) {
    printSafeError(error);
    console.log(`RESULT passed=${passed} failed=${failed}`);
    process.exitCode = 1;
  } finally {
    await cleanup();
    await mongoose.disconnect().catch(() => {});
    if (failed > 0) {
      process.exitCode = 1;
    }
  }
}

run();
