"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ComponentType, type ReactNode } from "react";
import { authClient } from "@/lib/auth-client";
import { initials } from "@/lib/format";
import {
  BellIcon,
  CalendarIcon,
  CreditCardIcon,
  GridIcon,
  LogoMark,
  LogoutIcon,
  UserIcon,
  UsersIcon,
  WrenchIcon,
} from "./icons";

type NavItem = {
  label: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
};

const customerNav: NavItem[] = [
  { label: "Overview", href: "/dashboard", icon: GridIcon },
  { label: "My Appointments", href: "/dashboard/appointments", icon: CalendarIcon },
  { label: "My Payments", href: "/dashboard/payments", icon: CreditCardIcon },
  { label: "My Profile", href: "/dashboard/profile", icon: UserIcon },
];

const adminNav: NavItem[] = [
  { label: "Overview", href: "/admin", icon: GridIcon },
  { label: "Manage Services", href: "/admin/services", icon: WrenchIcon },
  { label: "Appointments", href: "/admin/appointments", icon: CalendarIcon },
  { label: "Customers", href: "/admin/users", icon: UsersIcon },
  { label: "Transactions", href: "/admin/transactions", icon: CreditCardIcon },
  { label: "My Profile", href: "/admin/profile", icon: UserIcon },
];

type DashboardShellProps = {
  role: "customer" | "admin";
  name: string;
  email?: string;
  title?: string;
  subtitle: string;
  avatar?: string | null;
  children: ReactNode;
};

function Avatar({
  name,
  avatar,
  size,
}: {
  name: string;
  avatar?: string | null;
  size: "sm" | "md";
}) {
  const dimension = size === "sm" ? "h-9 w-9" : "h-10 w-10";
  if (avatar) {
    return (
      <span
        className={`relative block ${dimension} shrink-0 overflow-hidden rounded-full border border-gold/40`}
      >
        <Image src={avatar} alt={name} fill sizes="40px" className="object-cover" />
      </span>
    );
  }
  return (
    <span
      className={`flex ${dimension} shrink-0 items-center justify-center rounded-full border border-gold/40 bg-gold/15 text-[11px] font-semibold text-gold`}
    >
      {initials(name) || "SB"}
    </span>
  );
}

export default function DashboardShell({
  role,
  name,
  email,
  title,
  subtitle,
  avatar,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const items = role === "admin" ? adminNav : customerNav;

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const signOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await authClient.signOut();
    } finally {
      router.replace("/signin");
      router.refresh();
    }
  };

  const sidebar = (
    <div className="flex h-full flex-col bg-[#140a20] text-white">
      <div className="flex h-[74px] shrink-0 items-center border-b border-white/[0.07] px-5">
        <Link
          href="/"
          className="flex items-center gap-2.5"
          onClick={() => setOpen(false)}
        >
          <LogoMark className="h-8 w-8 text-gold" />
          <span className="font-display text-[22px] font-semibold tracking-tight text-gold-soft">
            SalonBook
          </span>
        </Link>
      </div>

      <div className="border-b border-white/[0.07] p-4">
        <div className="flex items-center gap-3 rounded-xl bg-white/[0.04] p-3">
          <Avatar name={name} avatar={avatar} size="md" />
          <div className="min-w-0">
            <p className="truncate text-[12px] font-semibold text-white">{name}</p>
            <p className="truncate text-[10px] capitalize text-white/40">
              {role === "admin" ? "Administrator" : "Customer"}
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto p-3">
        <p className="px-3 pb-2 pt-1 text-[9px] font-medium uppercase tracking-[0.2em] text-white/25">
          Menu
        </p>
        <ul className="space-y-1">
          {items.map(({ label, href, icon: Icon }) => {
            const active = isActive(href);
            return (
              <li key={label}>
                <Link
                  href={href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[12px] transition ${
                    active
                      ? "bg-gold/12 font-medium text-gold"
                      : "text-white/60 hover:bg-white/[0.05] hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {label}
                  {active && (
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-gold" />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-white/[0.07] p-3">
        <button
          type="button"
          onClick={signOut}
          disabled={signingOut}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[12px] text-white/60 transition hover:bg-white/[0.05] hover:text-gold disabled:opacity-50"
        >
          <LogoutIcon className="h-4 w-4" />
          {signingOut ? "Signing out..." : "Sign Out"}
        </button>
        <p className="px-3 pt-3 text-[9px] leading-4 text-white/25">
          © 2026 SalonBook.
          <br />
          Define Your Beauty <span className="text-gold">♥</span>
        </p>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#f6f1e8] text-[#241a2e]">
      <aside className="sticky top-0 hidden h-screen w-[236px] shrink-0 lg:block">
        {sidebar}
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/60"
          />
          <div className="absolute inset-y-0 left-0 w-[260px]">{sidebar}</div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-[68px] items-center gap-3 border-b border-[#e4dbcc] bg-white/70 px-4 backdrop-blur sm:px-7">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#ddd2c1] text-[#3b2a4d] lg:hidden"
          >
            <span className="relative block h-3.5 w-4">
              <span className="absolute inset-x-0 top-0 h-0.5 rounded bg-current" />
              <span className="absolute inset-x-0 top-1.5 h-0.5 rounded bg-current" />
              <span className="absolute inset-x-0 top-3 h-0.5 rounded bg-current" />
            </span>
          </button>

          <p className="text-[11px] text-[#8a7b6a]">
            <Link href="/" className="transition hover:text-[#a9761c]">
              SalonBook
            </Link>
            <span className="mx-1.5 text-[#c2b6a5]">/</span>
            <span className="font-medium text-[#3b2a4d]">
              {role === "admin" ? "Admin Panel" : "Customer Panel"}
            </span>
          </p>

          <div className="ml-auto flex items-center gap-3">
            <Link
              href="/services"
              className="hidden rounded-full border border-[#ddd2c1] px-3 py-1.5 text-[10px] font-medium text-[#6b5a48] transition hover:border-[#b8862a] hover:text-[#a9761c] sm:block"
            >
              Book a service
            </Link>
            <span
              aria-hidden="true"
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#ddd2c1] bg-white text-[#6b5a48]"
            >
              <BellIcon className="h-4 w-4" />
            </span>
            <Avatar name={name} avatar={avatar} size="sm" />
            <span className="hidden text-right sm:block">
              <span className="block max-w-[140px] truncate text-[11px] font-medium text-[#3b2a4d]">
                {name}
              </span>
              {email && (
                <span className="block max-w-[140px] truncate text-[9px] text-[#a3947f]">
                  {email}
                </span>
              )}
            </span>
          </div>
        </div>

        <main className="flex-1 px-4 py-6 sm:px-7 sm:py-8">
          <div className="mx-auto w-full max-w-[1180px]">
            <div className="mb-6 flex flex-col gap-1">
              <h1 className="text-[26px] font-semibold tracking-tight text-[#241a2e]">
                {title ??
                  (role === "admin" ? "Admin Dashboard" : "Customer Dashboard")}
              </h1>
              <p className="text-[12px] text-[#8a7b6a]">{subtitle}</p>
            </div>

            {children}

            <p className="mt-10 flex flex-col items-center justify-between gap-1 border-t border-[#e4dbcc] pt-4 text-[10px] text-[#a3947f] sm:flex-row">
              <span>© 2026 SalonBook. All rights reserved.</span>
              <span>
                Define Your Beauty <span className="text-[#a9761c]">♥</span>
              </span>
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
