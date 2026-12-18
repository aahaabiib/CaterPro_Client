"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { authClient, useSession } from "@/lib/auth-client";
import { Field, GoogleIcon } from "@/components/Form";
import { clearToken } from "@/lib/api";

const safeRedirect = (r) => (r && r.startsWith("/") && !r.startsWith("//") ? r : "/dashboard");

export default function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const redirect = safeRedirect(params.get("redirect"));
  const { data: session } = useSession();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);

  useEffect(() => {
    if (session?.user) router.replace(redirect);
  }, [session, router, redirect]);

  const validate = () => {
    const e = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = "Enter a valid email address";
    if (!form.password) e.password = "Password is required";
    setErrors(e);
    return !Object.keys(e).length;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setBusy(true);
    const { error } = await authClient.signIn.email({ email: form.email.trim().toLowerCase(), password: form.password });
    setBusy(false);
    if (error) {
      toast.error(error.status === 401 || /invalid/i.test(error.message || "") ? "Invalid email or password" : error.message || "Login failed");
      return;
    }
    clearToken();
    toast.success("Welcome back!");
    router.replace(redirect);
    router.refresh();
  };

  const google = async () => {
    setGoogleBusy(true);
    const { error } = await authClient.signIn.social({ provider: "google", callbackURL: redirect });
    if (error) {
      setGoogleBusy(false);
      toast.error(error.message || "Google sign-in failed");
    }
  };

  return (
    <div className="card-surface p-7 sm:p-9">
      <h1 className="font-display text-3xl font-semibold text-secondary">Welcome back</h1>
      <p className="mt-1.5 text-sm text-base-content/70">Log in to manage your bookings.</p>

      <button onClick={google} disabled={googleBusy} className="btn btn-outline mt-6 w-full gap-3">
        {googleBusy ? <span className="loading loading-spinner loading-sm" /> : <GoogleIcon className="h-5 w-5" />}
        Continue with Google
      </button>
      <div className="divider my-5 text-xs text-base-content/50">or with email</div>

      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field id="email" label="Email" error={errors.email}>
          <input id="email" type="email" autoComplete="email" className="input input-bordered w-full" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
        </Field>
        <Field id="password" label="Password" error={errors.password}>
          <div className="relative">
            <input id="password" type={show ? "text" : "password"} autoComplete="current-password" className="input input-bordered w-full pr-11" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••••" />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-base-content/60" aria-label={show ? "Hide password" : "Show password"}>
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </Field>
        <button className="btn btn-primary w-full" disabled={busy}>
          {busy && <span className="loading loading-spinner loading-sm" />} Login
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-base-content/70">
        New to CaterPro? <Link href="/register" className="font-semibold text-primary hover:underline">Create an account</Link>
      </p>
    </div>
  );
}
