import { useState } from "react";
import Button from "../common/Button";
import Input from "../common/Input";
import { APPLICATION_STATUSES, EMPLOYMENT_TYPES } from "../../constants/applicationConstants";
import { normalizeApplicationPayload } from "../../utils/applicationPayload";

const emptyForm = {
  companyName: "",
  jobRole: "",
  employmentType: "Full-time",
  location: "",
  salary: "",
  currency: "INR",
  applicationDate: new Date().toISOString().slice(0, 10),
  status: "Applied",
  applicationLink: "",
  assessmentDeadline: "",
  interviewDate: "",
  notes: "",
};

export default function ApplicationForm({ initialValue, onSubmit, onCancel, loading = false }) {
  const [form, setForm] = useState(() => {
    if (!initialValue) return emptyForm;
    return {
      ...emptyForm,
      ...initialValue,
      applicationDate: initialValue.applicationDate?.slice(0, 10) || "",
      assessmentDeadline: initialValue.assessmentDeadline?.slice(0, 10) || "",
      interviewDate: initialValue.interviewDate?.slice(0, 10) || "",
    };
  });

  const setField = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const submit = (event) => {
    event.preventDefault();
    const payload = normalizeApplicationPayload(
      form,
      initialValue ? "update" : "create"
    );
    onSubmit(payload);
  };

  return (
    <form onSubmit={submit} className="grid gap-4 md:grid-cols-2">
      <Input label="Company name" required value={form.companyName} onChange={(event) => setField("companyName", event.target.value)} />
      <Input label="Job role" required value={form.jobRole} onChange={(event) => setField("jobRole", event.target.value)} />
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-slate-900">Employment type</span>
        <select className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm" value={form.employmentType} onChange={(event) => setField("employmentType", event.target.value)}>
          {EMPLOYMENT_TYPES.map((value) => <option key={value}>{value}</option>)}
        </select>
      </label>
      <Input label="Location" value={form.location} onChange={(event) => setField("location", event.target.value)} />
      <Input label="Salary / stipend" type="number" min="0" value={form.salary} onChange={(event) => setField("salary", event.target.value)} />
      <Input label="Currency" maxLength="3" value={form.currency} onChange={(event) => setField("currency", event.target.value.toUpperCase())} />
      <Input label="Application date" type="date" required value={form.applicationDate} onChange={(event) => setField("applicationDate", event.target.value)} />
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-slate-900">Status</span>
        <select className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm" value={form.status} onChange={(event) => setField("status", event.target.value)}>
          {APPLICATION_STATUSES.map((value) => <option key={value}>{value}</option>)}
        </select>
      </label>
      <Input label="Application link" type="url" value={form.applicationLink} onChange={(event) => setField("applicationLink", event.target.value)} />
      <Input label="Assessment deadline" type="date" value={form.assessmentDeadline} onChange={(event) => setField("assessmentDeadline", event.target.value)} />
      <Input label="Interview date" type="date" value={form.interviewDate} onChange={(event) => setField("interviewDate", event.target.value)} />
      <label className="block md:col-span-2">
        <span className="mb-1.5 block text-sm font-medium text-slate-900">Notes</span>
        <textarea className="min-h-28 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm" value={form.notes} onChange={(event) => setField("notes", event.target.value)} />
      </label>
      <div className="flex gap-3 md:col-span-2 md:justify-end">
        <Button variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={loading}>Save application</Button>
      </div>
    </form>
  );
}
