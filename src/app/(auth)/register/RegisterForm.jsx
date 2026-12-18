"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { authClient, useSession } from "@/lib/auth-client";
import { Field, GoogleIcon } from "@/components/Form";
import { clearToken } from "@/lib/api";

const rules = [
  [/.{8,}/, "At least 8 characters"],
  [/[A-Z]/, "One uppercase letter"],
  [/[a-z]/, "One lowercase letter"],
  [/\d/, "One number"],
];

export default function RegisterForm() {
  const router = useRouter();
  const { data: session } = useSession();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "", image: "" });
  const [errors, setErrors] = useState({});
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);

  useEffect(() => {
    if (session?.user) router.replace("/dashboard");
  }, [session, router]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = "Enter your full name";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = "Enter a valid email address";
    const failed = rules.find(([re]) => !re.test(form.password));
    if (failed) e.password = `Password needs: ${failed[1].toLowerCase()}`;
    if (form.confirm !== form.password) e.confirm = "Passwords do not match";
    if (form.image && !/^https?:\/\/\S+$/.test(form.image)) e.image = "Enter a valid image URL (https://…)";
    setErrors(e);
    return !Object.keys(e).length;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setBusy(true);
    const { error } = await authClient.signUp.email({
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      password: form.password,
      image: form.image.trim() || undefined,
    });
    setBusy(false);
    if (error) {
      const msg = /exist|already/i.test(error.message || "") ? "An account with this email already exists" : error.message || "Registration failed";
      toast.error(msg);
      if (/exist|already/i.test(error.message || "")) setErrors({ email: msg });
      return;
    }
    clearToken();
    toast.success("Account created! Welcome to CaterPro 🎉");
    router.replace("/dashboard");
    router.refresh();
  };

  const google = async () => {
    setGoogleBusy(true);
    const { error } = await authClient.signIn.social({ provider: "google", callbackURL: "/dashboard" });
    if (error) {
      setGoogleBusy(false);
      toast.error(error.message || "Google sign-up failed");
    }
  };

  return (
    <div className="card-surface p-7 sm:p-9">
      <h1 className="font-display text-3xl font-semibold text-secondary">Create your account</h1>
      <p className="mt-1.5 text-sm text-base-content/70">Join as a customer. Catering partners are approved by our admin team.</p>

      <button onClick={google} disabled={googleBusy} className="btn btn-outline mt-6 w-full gap-3">
        {googleBusy ? <span className="loading loading-spinner loading-sm" /> : <GoogleIcon className="h-5 w-5" />}
        Sign up with Google
      </button>
      <div className="divider my-5 text-xs text-base-content/50">or with email</div>

      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field id="name" label="Full name" error={errors.name}>
          <input id="name" autoComplete="name" className="input input-bordered w-full" value={form.name} onChange={set("name")} placeholder="Your name" />
        </Field>
        <Field id="email" label="Email" error={errors.email}>
          <input id="email" type="email" autoComplete="email" className="input input-bordered w-full" value={form.email} onChange={set("email")} placeholder="you@example.com" />
        </Field>
        <Field id="image" label="Profile photo URL (optional)" error={errors.image}>
          <input id="image" type="url" className="input input-bordered w-full" value={form.image} onChange={set("image")} placeholder="https://…" />
        </Field>
        <Field id="password" label="Password" error={errors.password}>
          <div className="relative">
            <input id="password" type={show ? "text" : "password"} autoComplete="new-password" className="input input-bordered w-full pr-11" value={form.password} onChange={set("password")} placeholder="Create a strong password" />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-base-content/60" aria-label={show ? "Hide password" : "Show password"}>
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
            {rules.map(([re, label]) => (
              <li key={label} className={re.test(form.password) ? "text-success" : "text-base-content/50"}>
                {re.test(form.password) ? "✓" : "○"} {label}
              </li>
            ))}
          </ul>
        </Field>
        <Field id="confirm" label="Confirm password" error={errors.confirm}>
          <input id="confirm" type={show ? "text" : "password"} autoComplete="new-password" className="input input-bordered w-full" value={form.confirm} onChange={set("confirm")} placeholder="Repeat password" />
        </Field>
        <button className="btn btn-primary w-full" disabled={busy}>
          {busy && <span className="loading loading-spinner loading-sm" />} Create Account
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-base-content/70">
        Already have an account? <Link href="/login" className="font-semibold text-primary hover:underline">Login</Link>
      </p>
    </div>
  );
}
