import { Link } from "react-router-dom";
import { BriefcaseBusiness, CalendarClock, CheckCircle2, CircleDashed, Trophy, XCircle } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { useApplications } from "../hooks/useApplications";
import Card from "../components/common/Card";
import Button from "../components/common/Button";
import Loading from "../components/common/Loading";

const chartColors = ["#6366f1", "#8b5cf6", "#f59e0b", "#22c55e", "#ef4444"];

export default function DashboardPage() {
  const { applications, loading } = useApplications();
  const now = new Date();

  if (loading) return <Loading />;

  const isUpcoming = (value) => {
    if (!value) return false;
    const date = new Date(value);
    return date >= now;
  };

  const statusData = ["Applied", "Assessment", "Interview", "Selected", "Rejected"].map((status) => ({
    name: status,
    value: applications.filter((item) => item.status === status).length,
  }));

  const cards = [
    { label: "Total applications", value: applications.length, icon: BriefcaseBusiness, color: "text-indigo-600" },
    { label: "Pending", value: applications.filter((item) => ["Applied", "Assessment", "Interview"].includes(item.status)).length, icon: CircleDashed, color: "text-violet-600" },
    { label: "Upcoming assessments", value: applications.filter((item) => isUpcoming(item.assessmentDeadline)).length, icon: CalendarClock, color: "text-amber-600" },
    { label: "Upcoming interviews", value: applications.filter((item) => isUpcoming(item.interviewDate)).length, icon: CalendarClock, color: "text-blue-600" },
    { label: "Selected", value: applications.filter((item) => item.status === "Selected").length, icon: Trophy, color: "text-emerald-600" },
    { label: "Rejected", value: applications.filter((item) => item.status === "Rejected").length, icon: XCircle, color: "text-red-600" },
  ];

  const recent = [...applications]
    .sort((a, b) => new Date(b.applicationDate || 0) - new Date(a.applicationDate || 0))
    .slice(0, 5);

  const upcoming = applications
    .flatMap((item) => [
      item.assessmentDeadline && { ...item, deadlineType: "Assessment", deadline: item.assessmentDeadline },
      item.interviewDate && { ...item, deadlineType: "Interview", deadline: item.interviewDate },
    ].filter(Boolean))
    .filter((item) => isUpcoming(item.deadline))
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
    .slice(0, 6);

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-indigo-600">Overview</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">Dashboard</h1>
        </div>
        <Link to="/applications"><Button><BriefcaseBusiness size={18} className="mr-2" /> Manage applications</Button></Link>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">{label}</p>
                <p className="mt-2 text-3xl font-bold text-slate-900">{value}</p>
              </div>
              <div className={`rounded-xl bg-slate-50 p-3 ${color}`}><Icon size={22} /></div>
            </div>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
        <Card>
          <h2 className="font-bold text-slate-900">Recent applications</h2>
          {recent.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500">No applications yet.</p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {recent.map((item) => (
                <div key={item._id} className="flex items-center justify-between gap-3 py-3">
                  <div><p className="font-semibold text-slate-900">{item.companyName}</p><p className="text-sm text-slate-500">{item.jobRole}</p></div>
                  <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">{item.status}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
        <Card>
          <h2 className="font-bold text-slate-900">Status distribution</h2>
          <div className="mt-4 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={82}>
                  {statusData.map((entry, index) => <Cell key={entry.name} fill={chartColors[index]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card className="mt-6">
        <h2 className="font-bold text-slate-900">Upcoming deadlines</h2>
        {upcoming.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">No upcoming assessments or interviews.</p>
        ) : (
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {upcoming.map((item) => (
              <div key={`${item._id}-${item.deadlineType}`} className="flex items-center gap-3 rounded-xl border border-slate-200 p-3">
                <CheckCircle2 size={18} className="text-indigo-600" />
                <div><p className="font-semibold text-slate-900">{item.companyName}</p><p className="text-sm text-slate-500">{item.deadlineType}: {new Date(item.deadline).toLocaleDateString()}</p></div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
