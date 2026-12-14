"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { api, errorMessage } from "@/lib/api";
import { formatCurrency, formatDate, initials } from "@/lib/format";
import type { Appointment, CustomerStats } from "@/lib/types";
import { ArrowRight, CalendarIcon, ClockIcon, CreditCardIcon, UserIcon } from "./icons";
import { EmptyState, ErrorPanel, PageLoader, SectionCard, StatCard, StatusBadge } from "./ui";

export default function CustomerOverview() {
  const { data: session } = authClient.useSession();
  const name = session?.user?.name || "SalonBook member";
  const email = session?.user?.email || "";
  const image = session?.user?.image ?? null;
  const [stats, setStats] = useState<CustomerStats | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [nextStats, nextAppointments] = await Promise.all([
        api.stats.customer(),
        api.appointments.mine(),
      ]);
      setStats(nextStats);
      setAppointments(nextAppointments);
    } catch (loadError) {
      setError(errorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) return <PageLoader label="Loading your dashboard..." />;
  if (error) return <ErrorPanel message={error} onRetry={load} />;

  const upcoming = appointments
    .filter((item) => item.status !== "cancelled")
    .slice(0, 4);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard
          label="Total Appointments"
          value={stats?.totalAppointments ?? 0}
          icon={CalendarIcon}
          tone="bg-[#e8eefc] text-[#2f5bb7]"
        />
        <StatCard
          label="Pending"
          value={stats?.pending ?? 0}
          icon={ClockIcon}
          tone="bg-[#fdf2dd] text-[#a9761c]"
        />
        <StatCard
          label="Confirmed"
          value={stats?.confirmed ?? 0}
          icon={CalendarIcon}
          tone="bg-[#e6f5ec] text-[#16824a]"
        />
        <StatCard
          label="Total Spent"
          value={formatCurrency(stats?.totalSpent ?? 0)}
          hint={`${stats?.paidPayments ?? 0} paid visit(s)`}
          icon={CreditCardIcon}
          tone="bg-[#f1e9fb] text-[#6d43a1]"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.35fr_1fr]">
        <SectionCard
          title="Upcoming Appointments"
          subtitle="Your latest bookings and their status."
          action={
            <Link
              href="/dashboard/appointments"
              className="flex items-center gap-1 text-[10px] font-medium text-[#a9761c] transition hover:text-[#8f6215]"
            >
              View all
              <ArrowRight className="h-3 w-3" />
            </Link>
          }
        >
          {upcoming.length === 0 ? (
            <EmptyState
              title="No upcoming appointments"
              message="Pick a service and reserve a time that suits you."
              action={
                <Link
                  href="/services"
                  className="rounded-full bg-[#a9761c] px-5 py-2 text-[10px] font-semibold text-white transition hover:bg-[#8f6215]"
                >
                  Browse services
                </Link>
              }
            />
          ) : (
            <ul className="divide-y divide-[#f3ece1]">
              {upcoming.map((item) => (
                <li key={item.id} className="flex items-center gap-3 px-5 py-3.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#f6f1e8] text-[#a9761c]">
                    <CalendarIcon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-medium text-[#2c1e3a]">
                      {item.serviceName || "Salon service"}
                    </p>
                    <p className="mt-0.5 truncate text-[10px] text-[#a3947f]">
                      {formatDate(item.appointmentDate)} · {item.timeSlot}
                    </p>
                  </div>
                  <StatusBadge status={item.status} />
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <SectionCard title="Your Profile" subtitle="Account details on file.">
          <div className="p-5">
            <div className="flex items-center gap-3">
              {image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={image}
                  alt={name}
                  className="h-12 w-12 rounded-full border border-[#e2d6c4] object-cover"
                />
              ) : (
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f1e9fb] text-[13px] font-semibold text-[#6d43a1]">
                  {initials(name) || "SB"}
                </span>
              )}
              <div className="min-w-0">
                <p className="truncate text-[12px] font-semibold text-[#241a2e]">
                  {name}
                </p>
                <p className="truncate text-[10px] text-[#a3947f]">{email}</p>
              </div>
            </div>

            <dl className="mt-5 space-y-2.5 border-t border-[#f3ece1] pt-4 text-[11px]">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#8a7b6a]">Member status</dt>
                <dd className="font-medium text-[#16824a]">Active customer</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#8a7b6a]">Appointments</dt>
                <dd className="font-medium text-[#3b2a4d]">
                  {stats?.totalAppointments ?? 0}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#8a7b6a]">Lifetime spend</dt>
                <dd className="font-medium text-[#3b2a4d]">
                  {formatCurrency(stats?.totalSpent ?? 0)}
                </dd>
              </div>
            </dl>

            <Link
              href="/dashboard/profile"
              className="mt-5 flex items-center justify-center gap-1.5 rounded-lg border border-[#e2d6c4] py-2 text-[10px] font-medium text-[#6b5a48] transition hover:border-[#b8862a] hover:text-[#a9761c]"
            >
              <UserIcon className="h-3 w-3" />
              Edit profile
            </Link>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
