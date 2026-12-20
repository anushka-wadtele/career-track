// Must match allowedFields in backend/middleware/validationMiddleware.js.
export const EDITABLE_FIELDS = [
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

export const OPTIONAL_DATE_FIELDS = [
  "assessmentDeadline",
  "interviewDate",
];

export function normalizeDateInput(value) {
  if (typeof value !== "string") return null;

  const trimmed = value.trim();
  if (!trimmed) return null;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return null;

  const date = new Date(`${trimmed}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) return null;

  if (date.toISOString().slice(0, 10) !== trimmed) return null;

  return trimmed;
}

export function normalizeApplicationPayload(form, mode = "create") {
  // Saved records also carry _id, user, timestamps, etc., which the API rejects.
  const payload = Object.fromEntries(
    EDITABLE_FIELDS.filter((field) => field in form).map((field) => [field, form[field]])
  );

  if (payload.salary === "" || payload.salary == null) {
    if (mode === "update") payload.salary = null;
    else delete payload.salary;
  } else if (typeof payload.salary === "string") {
    payload.salary = Number(payload.salary);
  }

  for (const field of OPTIONAL_DATE_FIELDS) {
    const normalized = normalizeDateInput(payload[field]);

    if (normalized) {
      payload[field] = normalized;
    } else if (mode === "update") {
      payload[field] = null;
    } else {
      delete payload[field];
    }
  }

  if (typeof payload.applicationDate === "string") {
    payload.applicationDate = normalizeDateInput(payload.applicationDate);
  }

  return payload;
}
