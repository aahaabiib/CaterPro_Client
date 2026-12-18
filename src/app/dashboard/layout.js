"use client";

import RoleGuard from "@/components/RoleGuard";
import DashboardShell from "@/components/dashboard/DashboardShell";

export default function DashboardLayout({ children }) {
  return (
    <RoleGuard roles={["customer", "manager", "admin"]}>
      <DashboardShell>{children}</DashboardShell>
    </RoleGuard>
  );
}
