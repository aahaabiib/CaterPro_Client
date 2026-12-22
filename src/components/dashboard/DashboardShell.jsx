"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Heart, CalendarDays, Bell, CalendarCheck, CreditCard, FolderTree, Home, LayoutDashboard, ListChecks, LogOut, Menu, Package, Receipt, Store, UserRound, Users, UtensilsCrossed,
} from "lucide-react";
import { toast } from "sonner";
import Logo from "@/components/Logo";
import { Avatar } from "@/components/Navbar";
import { useSession, signOut } from "@/lib/auth-client";
import { api, clearToken } from "@/lib/api";
import { formatDateTime } from "@/lib/utils";

const NAV = {
  customer: [
    { href: "/dashboard/customer", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/customer/packages", label: "Explore Packages", icon: UtensilsCrossed },
    { href: "/dashboard/customer/bookings", label: "My Bookings", icon: ListChecks },
    { href: "/dashboard/customer/wishlist", label:"Wishlist",icon:Heart },
    { href: "/dashboard/customer/profile", label: "Profile", icon: UserRound },
  ],
  manager: [
    { href: "/dashboard/manager", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/manager/packages", label: "My Packages", icon: Package },
    { href: "/dashboard/manager/bookings", label: "Booking Requests", icon: ListChecks },
    { href: "/dashboard/manager/calendar", label:"Event Calendar",icon:CalendarDays },
    { href: "/dashboard/manager/events", label: "Confirmed Events", icon: CalendarCheck },
    { href: "/dashboard/manager/payments", label: "Payments & Revenue", icon: CreditCard },
    { href: "/dashboard/manager/profile", label: "Business Profile", icon: Store },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/admin/managers", label: "Catering Managers", icon: Store },
    { href: "/dashboard/admin/customers", label: "Customers", icon: Users },
    { href: "/dashboard/admin/packages", label: "Packages", icon: Package },
    { href: "/dashboard/admin/categories", label: "Categories", icon: FolderTree },
    { href: "/dashboard/admin/bookings", label: "All Bookings", icon: ListChecks },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: Receipt },
    { href: "/dashboard/admin/profile", label: "My Profile", icon: UserRound },
  ],
};

function NotificationBell() {
  const [data, setData] = useState({ items: [], unread: 0 });
  const router = useRouter();

  const load = async () => {
    try {
      setData(await api.get("/notifications"));
    } catch {
      /* silent: bell is non-critical */
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    const t = setInterval(load, 60000);
    return () => clearInterval(t);
  }, []);

  const markRead = async () => {
    if (!data.unread) return;
    try {
      await api.patch("/notifications/read-all");
      setData((d) => ({ ...d, unread: 0, items: d.items.map((n) => ({ ...n, read: true })) }));
    } catch {}
  };

  return (
    <div className="dropdown dropdown-end">
      <button tabIndex={0} onClick={load} className="btn btn-ghost btn-circle relative" aria-label="Notifications">
        <Bell size={20} />
        {data.unread > 0 && (
          <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-content">
            {data.unread > 9 ? "9+" : data.unread}
          </span>
        )}
      </button>
      <div tabIndex={0} className="dropdown-content z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-box border border-base-300 bg-base-100 shadow-xl">
        <div className="flex items-center justify-between border-b border-base-300 px-4 py-3">
          <p className="font-semibold text-secondary">Notifications</p>
          <button onClick={markRead} className="text-xs font-semibold text-primary hover:underline">Mark all read</button>
        </div>
        <ul className="max-h-80 overflow-y-auto">
          {data.items.length === 0 && <li className="px-4 py-8 text-center text-sm text-base-content/60">You&apos;re all caught up</li>}
          {data.items.map((n) => (
            <li key={n._id}>
              <button
                onClick={() => n.link && router.push(n.link)}
                className={`block w-full border-b border-base-300/60 px-4 py-3 text-left last:border-0 hover:bg-base-200 ${n.read ? "" : "bg-accent/10"}`}
              >
                <p className="text-sm font-semibold text-secondary">{n.title}</p>
                <p className="mt-0.5 text-xs text-base-content/70">{n.message}</p>
                <p className="mt-1 text-[11px] text-base-content/50">{formatDateTime(n.createdAt)}</p>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function DashboardShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const user = session?.user;
  const items = NAV[user?.role] || [];
  const [open, setOpen] = useState(false);


  const logout = async () => {
    await signOut();
    clearToken();
    toast.success("Logged out successfully");
    router.push("/");
    router.refresh();
  };

  const Sidebar = (
    <div className="flex h-full flex-col bg-secondary text-secondary-content">
      <div className="border-b border-secondary-content/10 px-5 py-4"><Logo light /></div>
      <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Dashboard">
        {items.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                active ? "bg-accent text-accent-content" : "text-secondary-content/80 hover:bg-secondary-content/10"
              }`}
              aria-current={active ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              <Icon size={18} /> {label}
            </Link>
          );
        })}
      </nav>
      <div className="space-y-1 border-t border-secondary-content/10 p-3">
        <Link href="/" className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-semibold text-secondary-content/80 hover:bg-secondary-content/10"><Home size={18} /> Back to Website</Link>
        <button onClick={logout} className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-semibold text-secondary-content/80 hover:bg-secondary-content/10"><LogOut size={18} /> Logout</button>
      </div>
    </div>
  );

  return (
    <div className="drawer lg:drawer-open min-h-screen bg-base-200">
      <input id="dash-drawer" type="checkbox" className="drawer-toggle" checked={open} onChange={(e) => setOpen(e.target.checked)} />
      <div className="drawer-content flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-base-300 bg-base-100/95 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-2">
            <label htmlFor="dash-drawer" className="btn btn-ghost btn-square lg:hidden" aria-label="Open sidebar"><Menu /></label>
            <p className="hidden text-sm font-semibold text-base-content/70 sm:block">
              <span className="capitalize text-secondary">{user?.role}</span> dashboard
            </p>
          </div>
          <div className="flex items-center gap-1 sm:gap-3">
            <NotificationBell />
            <div className="flex items-center gap-3 border-l border-base-300 pl-3">
              <Avatar user={user} size={38} />
              <div className="hidden min-w-0 sm:block">
                <p className="max-w-40 truncate text-sm font-semibold leading-tight text-secondary">{user?.name}</p>
                <p className="max-w-40 truncate text-xs text-base-content/60">{user?.email}</p>
              </div>
            </div>
          </div>
        </header>
        <main className="w-full flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
      <div className="drawer-side z-40">
        <label htmlFor="dash-drawer" aria-label="Close sidebar" className="drawer-overlay" />
        <aside className="h-full w-64">{Sidebar}</aside>
      </div>
    </div>
  );
}
