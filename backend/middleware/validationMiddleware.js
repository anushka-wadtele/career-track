const ApiError = require("../utils/apiError");
const {
  APPLICATION_STATUSES,
  EMPLOYMENT_TYPES,
} = require("../constants/applicationConstants");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateRegister(req, res, next) {
  const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
  const email =
    typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password =
    typeof req.body.password === "string" ? req.body.password : "";

  if (name.length < 2 || name.length > 50) {
    return next(new ApiError(400, "Name must be between 2 and 50 characters"));
  }
  if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    return next(new ApiError(400, "Please enter a valid email"));
  }
  if (password.length < 6 || password.length > 128) {
    return next(
      new ApiError(400, "Password must be between 6 and 128 characters")
    );
  }

  req.body = { name, email, password };
  next();
}

function validateLogin(req, res, next) {
  const email =
    typeof req.body.email === "string"
      ? req.body.email.trim().toLowerCase()
      : "";
  const password =
    typeof req.body.password === "string" ? req.body.password : "";

  if (!EMAIL_PATTERN.test(email) || !password) {
    return next(new ApiError(400, "Valid email and password are required"));
  }

  req.body = { email, password };
  next();
}

function validateApplication(req, res, next) {
  if (!req.body || typeof req.body !== "object") {
    return next(new ApiError(400, "Application data is required"));
  }

  const allowedFields = [
    "companyName",
    "jobRole",
    "employmentType",
    "location",
    "salary",
    "currency",
    "applicationDate",
    "status",
    "applicationLink",
    "assessmentDeadline",
    "interviewDate",
    "notes",
  ];
  const errors = [];

  for (const key of Object.keys(req.body)) {
    if (!allowedFields.includes(key)) {
      return next(new ApiError(400, `Unknown application field: ${key}`));
    }
  }

  if (req.method === "POST") {
    if (typeof req.body.companyName !== "string" || !req.body.companyName.trim()) {
      errors.push("Company name is required");
    }
    if (typeof req.body.jobRole !== "string" || !req.body.jobRole.trim()) {
      errors.push("Job role is required");
    }
    if (!EMPLOYMENT_TYPES.includes(req.body.employmentType)) {
      errors.push("Valid employment type is required");
    }
  }

  if (
    req.body.employmentType &&
    !EMPLOYMENT_TYPES.includes(req.body.employmentType)
  ) {
    errors.push("Invalid employment type");
  }
  if (req.body.status && !APPLICATION_STATUSES.includes(req.body.status)) {
    errors.push("Invalid application status");
  }
  if (
    req.body.salary !== undefined &&
    req.body.salary !== null &&
    (typeof req.body.salary !== "number" || req.body.salary < 0)
  ) {
    errors.push("Salary must be a non-negative number");
  }
  if (
    req.body.currency &&
    (typeof req.body.currency !== "string" ||
      !/^[A-Za-z]{3}$/.test(req.body.currency))
  ) {
    errors.push("Currency must be a three-letter code");
  }

  for (const field of [
    "applicationDate",
    "assessmentDeadline",
    "interviewDate",
  ]) {
    if (req.body[field] !== undefined && req.body[field] !== null) {
      if (Number.isNaN(new Date(req.body[field]).getTime())) {
        errors.push(`${field} must be a valid date`);
      }
    }
  }

  if (req.body.applicationLink) {
    try {
      const url = new URL(req.body.applicationLink);
      if (url.protocol !== "http:" && url.protocol !== "https:") {
        throw new Error();
      }
    } catch {
      errors.push("Application link must be a valid HTTP or HTTPS URL");
    }
  }

  if (errors.length) {
    return next(new ApiError(400, errors.join(", ")));
  }

  if (req.body.currency) {
    req.body.currency = req.body.currency.toUpperCase();
  }
  next();
}

module.exports = { validateRegister, validateLogin, validateApplication };
