import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import Logo from "@/components/Logo";

export const metadata = { title: "Access denied" };

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-base-200 px-6 text-center">
      <Logo />
      <span className="flex h-20 w-20 items-center justify-center rounded-full bg-error/10 text-error"><ShieldAlert size={38} /></span>
      <h1 className="font-display text-4xl font-semibold text-secondary">Access denied</h1>
      <p className="max-w-md text-base-content/70">Your account doesn&apos;t have permission to view this page. If you think this is a mistake, please contact the platform admin.</p>
      <div className="flex gap-3">
        <Link href="/dashboard" className="btn btn-secondary">My Dashboard</Link>
        <Link href="/" className="btn btn-outline">Back to Home</Link>
      </div>
    </div>
  );
}
