import Link from "next/link";
import { Compass } from "lucide-react";
import Logo from "@/components/Logo";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-base-200 px-6 text-center">
      <Logo />
      <span className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-primary"><Compass size={38} /></span>
      <h1 className="font-display text-6xl font-semibold text-secondary">404</h1>
      <p className="max-w-md text-base-content/70">This page isn&apos;t on the menu. The link may be broken or the page may have been removed.</p>
      <Link href="/" className="btn btn-primary">Back to Home</Link>
    </div>
  );
}
