"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { LayoutDashboard, LogOut, Menu, X, UserRound } from "lucide-react";
import { toast } from "sonner";
import Logo from "./Logo";
import { useSession, signOut } from "@/lib/auth-client";
import { clearToken } from "@/lib/api";

const links = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Catering Services" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export const dashboardPath = (role) => `/dashboard/${role === "admin" ? "admin" : role === "manager" ? "manager" : "customer"}`;

export function Avatar({ user, size = 40 }) {
  const initial = (user?.name || "?")
    .charAt(0)
    .toUpperCase();

  return user?.image ? (
    <div
      className="shrink-0 overflow-hidden rounded-full bg-base-200 ring-2 ring-primary/20 ring-offset-2 ring-offset-base-100"
      style={{
        width: size,
        height: size,
      }}
    >
      <img
        src={user.image}
        alt={user.name || "Profile"}
        width={size}
        height={size}
        referrerPolicy="no-referrer"
        className="h-full w-full object-cover object-top"
      />
    </div>
  ) : (
    <span
      className="flex shrink-0 items-center justify-center rounded-full bg-secondary font-semibold text-secondary-content"
      style={{
        width: size,
        height: size,
      }}
    >
      {initial}
    </span>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [open, setOpen] = useState(false);
  const user = session?.user;

  const handleLogout = async () => {
    await signOut();
    clearToken();
    toast.success("Logged out successfully");
    setOpen(false);
    router.push("/");
    router.refresh();
  };

  const isActive = (href) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-40 border-b border-base-300 bg-base-200/90 backdrop-blur">
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Logo />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                isActive(l.href) ? "bg-secondary text-secondary-content" : "text-base-content/80 hover:bg-base-300/60"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {isPending ? (
            <div className="skeleton h-10 w-40 rounded-lg" />
          ) : user ? (
            <div className="dropdown dropdown-end">
              <button tabIndex={0} className="flex items-center gap-2 rounded-full p-1 pr-3 hover:bg-base-300/60" aria-label="Open account menu">
                <Avatar user={user} size={36} />
                <span className="max-w-28 truncate text-sm font-semibold">{user.name?.split(" ")[0]}</span>
              </button>
              <ul tabIndex={0} className="menu dropdown-content z-50 mt-2 w-60 rounded-box border border-base-300 bg-base-100 p-2 shadow-lg">
                <li className="menu-title px-3 py-2">
                  <span className="block truncate text-sm font-semibold normal-case text-base-content">{user.name}</span>
                  <span className="block truncate text-xs font-normal normal-case">{user.email}</span>
                  <span className="badge badge-sm badge-accent mt-1 capitalize">{user.role}</span>
                </li>
                <li>
                  <Link href={dashboardPath(user.role)}><LayoutDashboard size={16} /> Dashboard</Link>
                </li>
                <li>
                  <Link href={`${dashboardPath(user.role)}/profile`}><UserRound size={16} /> My Profile</Link>
                </li>
                <li>
                  <button onClick={handleLogout} className="text-error"><LogOut size={16} /> Logout</button>
                </li>
              </ul>
            </div>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost btn-sm h-10">Login</Link>
              <Link href="/register" className="btn btn-primary btn-sm h-10">Register</Link>
            </>
          )}
        </div>

        <button
          className="btn btn-ghost btn-square lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open && (
        <div className="border-t border-base-300 bg-base-200 lg:hidden">
          <div className="container-x flex flex-col gap-1 py-4">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className={`rounded-lg px-3 py-2.5 font-semibold ${isActive(l.href) ? "bg-secondary text-secondary-content" : ""}`}
              >
                {l.label}
              </Link>
            ))}
            <div className="mt-3 border-t border-base-300 pt-3">
              {user ? (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-3 px-1 pb-1">
                    <Avatar user={user} size={40} />
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{user.name}</p>
                      <p className="truncate text-xs text-base-content/70">{user.email}</p>
                    </div>
                  </div>
                  <Link href={dashboardPath(user.role)} onClick={() => setOpen(false)} className="btn btn-secondary">Dashboard</Link>
                  <button onClick={handleLogout} className="btn btn-outline btn-error">Logout</button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link href="/login" onClick={() => setOpen(false)} className="btn btn-outline">Login</Link>
                  <Link href="/register" onClick={() => setOpen(false)} className="btn btn-primary">Register</Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
