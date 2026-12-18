"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { FullPageLoader } from "./ui";

/**
 * Client-side route guard.
 * While the session is loading (e.g. right after a page refresh) we show a loader and
 * NEVER redirect, so logged-in users are not bounced to /login on refresh.
 * Real security is enforced by the Express API (JWT + role middleware).
 */
export default function RoleGuard({ roles, children }) {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const user = session?.user;

  const allowed = !!user && user.isActive !== false && (!roles || roles.includes(user.role));

  useEffect(() => {
    if (isPending) return;
    if (!user) router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
    else if (!allowed) router.replace("/unauthorized");
  }, [isPending, user, allowed, router, pathname]);

  if (isPending || !allowed) return <FullPageLoader label="Checking your access…" />;
  return children;
}
