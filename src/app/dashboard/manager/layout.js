"use client";

import RoleGuard from "@/components/RoleGuard";

export default function ManagerLayout({ children }) {
  return <RoleGuard roles={["manager"]}>{children}</RoleGuard>;
}
