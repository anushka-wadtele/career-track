import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../hooks/useAuth";
import Button from "../components/common/Button";
import Input from "../components/common/Input";
import Card from "../components/common/Card";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, loading } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});

  const submit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) nextErrors.email = "Enter a valid email";
    if (!form.password) nextErrors.password = "Password is required";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    try {
      await login(form);
      toast.success("Welcome back");
      navigate("/dashboard", { replace: true });
    } catch {
      // The centralized API client displays the server message.
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <Card className="w-full max-w-md p-7">
        <div className="mb-7 text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-indigo-600">CareerTrack</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">Welcome back</h1>
          <p className="mt-2 text-sm text-slate-500">Sign in to manage your applications</p>
        </div>
        <form className="space-y-5" onSubmit={submit} noValidate>
          <Input label="Email" type="email" autoComplete="email" value={form.email} error={errors.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
          <Input label="Password" type="password" autoComplete="current-password" value={form.password} error={errors.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
          <Button type="submit" loading={loading} className="w-full">Sign in</Button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-500">
          New to CareerTrack? <Link className="font-semibold text-indigo-600" to="/register">Create an account</Link>
        </p>
      </Card>
    </main>
  );
}
