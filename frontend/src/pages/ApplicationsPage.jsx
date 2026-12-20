import { useMemo, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useApplications } from "../hooks/useApplications";
import { APPLICATION_STATUSES, EMPLOYMENT_TYPES } from "../constants/applicationConstants";
import ApplicationForm from "../components/applications/ApplicationForm";
import Modal from "../components/common/Modal";
import Card from "../components/common/Card";
import Button from "../components/common/Button";
import Loading from "../components/common/Loading";
import EmptyState from "../components/common/EmptyState";

export default function ApplicationsPage() {
  const { applications, loading, createApplication, updateApplication, deleteApplication } = useApplications();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [employmentType, setEmploymentType] = useState("");
  const [sort, setSort] = useState("-applicationDate");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return applications
      .filter((item) => !status || item.status === status)
      .filter((item) => !employmentType || item.employmentType === employmentType)
      .filter((item) => !term || item.companyName?.toLowerCase().includes(term) || item.jobRole?.toLowerCase().includes(term))
      .sort((a, b) => {
        if (sort === "companyName") return (a.companyName || "").localeCompare(b.companyName || "");
        const descending = sort.startsWith("-");
        const key = sort.replace("-", "");
        return descending
          ? new Date(b[key] || 0) - new Date(a[key] || 0)
          : new Date(a[key] || 0) - new Date(b[key] || 0);
      });
  }, [applications, search, status, employmentType, sort]);

  const save = async (payload) => {
    setSaving(true);
    try {
      if (editing) await updateApplication(editing._id, payload);
      else await createApplication(payload);
      setFormOpen(false);
      setEditing(null);
    } catch {
      // API client displays the error.
    } finally {
      setSaving(false);
    }
  };

  const remove = async (application) => {
    if (!window.confirm(`Delete application for ${application.companyName}?`)) return;
    try {
      await deleteApplication(application._id);
    } catch {
      // API client displays the error.
    }
  };

  if (loading) return <Loading />;

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-indigo-600">Career pipeline</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">Applications</h1>
        </div>
        <Button onClick={() => { setEditing(null); setFormOpen(true); }}><Plus size={18} className="mr-2" /> Add application</Button>
      </div>

      <Card className="mt-6">
        <div className="grid gap-3 md:grid-cols-4">
          <input className="rounded-xl border border-slate-200 px-3.5 py-3 text-sm" placeholder="Search company or role" value={search} onChange={(event) => setSearch(event.target.value)} />
          <select className="rounded-xl border border-slate-200 px-3.5 py-3 text-sm" value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="">All statuses</option>
            {APPLICATION_STATUSES.map((value) => <option key={value}>{value}</option>)}
          </select>
          <select className="rounded-xl border border-slate-200 px-3.5 py-3 text-sm" value={employmentType} onChange={(event) => setEmploymentType(event.target.value)}>
            <option value="">All employment types</option>
            {EMPLOYMENT_TYPES.map((value) => <option key={value}>{value}</option>)}
          </select>
          <select className="rounded-xl border border-slate-200 px-3.5 py-3 text-sm" value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="-applicationDate">Newest applied</option>
            <option value="applicationDate">Oldest applied</option>
            <option value="assessmentDeadline">Assessment deadline</option>
            <option value="interviewDate">Interview date</option>
          </select>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <div className="mt-6">
          <EmptyState title="No applications found" description="Add an application or adjust your filters." action={<Button onClick={() => { setEditing(null); setFormOpen(true); }}>Add application</Button>} />
        </div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((application) => (
            <Card key={application._id} className="flex flex-col">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-bold text-slate-900">{application.companyName}</h2>
                  <p className="mt-1 text-sm text-slate-500">{application.jobRole}</p>
                </div>
                <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">{application.status}</span>
              </div>
              <div className="mt-4 space-y-2 text-sm text-slate-600">
                <p>{application.employmentType} · {application.location || "Location not set"}</p>
                <p>Applied: {application.applicationDate ? new Date(application.applicationDate).toLocaleDateString() : "Not set"}</p>
                {application.assessmentDeadline && <p>Assessment: {new Date(application.assessmentDeadline).toLocaleDateString()}</p>}
                {application.interviewDate && <p>Interview: {new Date(application.interviewDate).toLocaleDateString()}</p>}
              </div>
              <div className="mt-5 flex gap-2 border-t border-slate-100 pt-4">
                <Button variant="secondary" className="flex-1" onClick={() => { setEditing(application); setFormOpen(true); }}><Pencil size={16} className="mr-2" /> Edit</Button>
                <Button variant="danger" className="px-3" onClick={() => remove(application)} aria-label={`Delete ${application.companyName}`}><Trash2 size={16} /></Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={formOpen} title={editing ? "Edit application" : "Add application"} onClose={() => { setFormOpen(false); setEditing(null); }}>
        <ApplicationForm initialValue={editing} loading={saving} onCancel={() => { setFormOpen(false); setEditing(null); }} onSubmit={save} />
      </Modal>
    </div>
  );
}
