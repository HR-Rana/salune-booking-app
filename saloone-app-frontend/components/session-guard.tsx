"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import DashboardShell from "./dashboard-shell";
import { LogoMark, ShieldIcon } from "./icons";

type SessionGuardProps = {
  role: "customer" | "admin";
  title?: string;
  subtitle?: string;
  /** Render children directly instead of inside the dashboard shell. */
  bare?: boolean;
  children: React.ReactNode;
};

function LoadingPanel({ label }: { label: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#08040f] px-6 text-center">
      <LogoMark className="h-12 w-12 animate-pulse text-gold" />
      <div className="h-1 w-40 overflow-hidden rounded-full bg-white/10">
        <div className="h-full w-1/3 animate-[loading_1.1s_ease-in-out_infinite] rounded-full bg-gold" />
      </div>
      <p className="text-[12px] text-white/45">{label}</p>
      <style>{`@keyframes loading { 0% { transform: translateX(-120%); } 100% { transform: translateX(420%); } }`}</style>
    </div>
  );
}

export default function SessionGuard({
  role,
  title,
  subtitle,
  bare = false,
  children,
}: SessionGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { data, isPending } = authClient.useSession();
  const user = data?.user;
  const actualRole = user?.role === "admin" ? "admin" : "customer";
  const blocked = Boolean(user?.isBlocked);
  const wrongRole = Boolean(user) && actualRole !== role;

  useEffect(() => {
    if (isPending) return;

    if (!user) {
      const redirect = encodeURIComponent(pathname || `/${role === "admin" ? "admin" : "dashboard"}`);
      router.replace(`/signin?redirect=${redirect}`);
      return;
    }

    if (blocked) {
      void authClient.signOut();
      return;
    }

    if (wrongRole) {
      router.replace(actualRole === "admin" ? "/admin" : "/dashboard");
    }
  }, [actualRole, blocked, isPending, pathname, role, router, user, wrongRole]);

  if (isPending) return <LoadingPanel label="Checking your session..." />;

  if (!user) return <LoadingPanel label="Redirecting to sign in..." />;

  if (blocked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#08040f] px-5">
        <div className="w-full max-w-md rounded-2xl border border-rose-500/25 bg-[#140a20] p-8 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-500/15 text-rose-400">
            <ShieldIcon className="h-6 w-6" />
          </span>
          <h1 className="mt-5 text-xl font-semibold text-white">
            Account blocked
          </h1>
          <p className="mt-2 text-[12px] leading-6 text-white/55">
            Your account has been blocked by the salon administrator. You have
            been signed out. Please contact the salon if you believe this is a
            mistake.
          </p>
          <Link
            href="/contact"
            className="mt-6 inline-flex rounded-full bg-gold px-6 py-2.5 text-[11px] font-semibold text-[#241705]"
          >
            Contact the salon
          </Link>
        </div>
      </div>
    );
  }

  if (wrongRole) {
    return <LoadingPanel label="Redirecting to your dashboard..." />;
  }

  if (bare) return <>{children}</>;

  return (
    <DashboardShell
      role={role}
      name={user.name || "SalonBook member"}
      email={user.email}
      subtitle={subtitle ?? ""}
      title={title}
      avatar={user.image ?? null}
    >
      {children}
    </DashboardShell>
  );
}
