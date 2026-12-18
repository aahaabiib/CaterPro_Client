"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { FullPageLoader } from "@/components/ui";

export default function DashboardIndex() {
  const router = useRouter();
  const { data, isPending } = useSession();
  useEffect(() => {
    if (isPending || !data?.user) return;
    const r = data.user.role;
    router.replace(`/dashboard/${r === "admin" ? "admin" : r === "manager" ? "manager" : "customer"}`);
  }, [data, isPending, router]);
  return <FullPageLoader label="Opening your dashboard…" />;
}
