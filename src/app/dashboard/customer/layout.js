"use client";

import RoleGuard from "@/components/RoleGuard";

export default function CustomerLayout({ children }) {
  return <RoleGuard roles={["customer"]}>{children}</RoleGuard>;
}
