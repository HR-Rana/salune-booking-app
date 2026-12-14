"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { api, errorMessage } from "@/lib/api";
import { formatCurrency, formatDate, formatDateTime, initials } from "@/lib/format";
import type {
  AdminStats,
  AdminUser,
  Appointment,
  Transaction,
} from "@/lib/types";
import {
  ArrowRight,
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  CreditCardIcon,
  UsersIcon,
  WrenchIcon,
} from "./icons";
import {
  EmptyState,
  ErrorPanel,
  PageLoader,
  PaymentBadge,
  SectionCard,
  Spinner,
  StatCard,
} from "./ui";

export default function AdminOverview() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [nextStats, nextAppointments, nextUsers, nextTransactions] =
        await Promise.all([
          api.stats.admin(),
          api.appointments.list(),
          api.users.list(),
          api.transactions.list(),
        ]);
      setStats(nextStats);
      setAppointments(nextAppointments);
      setUsers(nextUsers);
      setTransactions(nextTransactions);
    } catch (loadError) {
      setError(errorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const confirm = async (appointment: Appointment) => {
    setBusyId(appointment.id);
    try {
      const updated = await api.appointments.setStatus(appointment.id, "confirmed");
      setAppointments((items) =>
        items.map((item) => (item.id === appointment.id ? updated : item)),
      );
      toast.success("Appointment confirmed. The customer can now pay.");
      void load();
    } catch (confirmError) {
      toast.error(errorMessage(confirmError));
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <PageLoader label="Loading the admin dashboard..." />;
  if (error) return <ErrorPanel message={error} onRetry={load} />;

  const pending = appointments.filter((item) => item.status === "pending").slice(0, 5);
  const recentUsers = users.slice(0, 4);
  const recentTransactions = transactions.slice(0, 4);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <StatCard
          label="Total Customers"
          value={stats?.totalCustomers ?? 0}
          icon={UsersIcon}
          tone="bg-[#e8eefc] text-[#2f5bb7]"
        />
        <StatCard
          label="Appointments"
          value={stats?.totalAppointments ?? 0}
          icon={CalendarIcon}
          tone="bg-[#fdf2dd] text-[#a9761c]"
        />
        <StatCard
          label="Revenue"
          value={formatCurrency(stats?.totalRevenue ?? 0)}
          hint={`${stats?.successfulPayments ?? 0} paid`}
          icon={CreditCardIcon}
          tone="bg-[#e6f5ec] text-[#16824a]"
        />
        <StatCard
          label="Pending"
          value={stats?.pending ?? 0}
          icon={ClockIcon}
          tone="bg-[#fbe7e7] text-[#b93b3b]"
        />
        <StatCard
          label="Active Services"
          value={stats?.activeServices ?? 0}
          icon={WrenchIcon}
          tone="bg-[#f1e9fb] text-[#6d43a1]"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.35fr_1fr]">
        <SectionCard
          title="Pending Approvals"
          subtitle="Confirm bookings so customers can pay online."
          action={
            <Link
              href="/admin/appointments"
              className="flex items-center gap-1 text-[10px] font-medium text-[#a9761c] transition hover:text-[#8f6215]"
            >
              Manage all
              <ArrowRight className="h-3 w-3" />
            </Link>
          }
        >
          {pending.length === 0 ? (
            <EmptyState
              title="No pending appointments"
              message="Every booking has been reviewed. New requests will appear here."
            />
          ) : (
            <ul className="divide-y divide-[#f3ece1]">
              {pending.map((item) => (
                <li key={item.id} className="flex items-center gap-3 px-5 py-3.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f6f1e8] text-[10px] font-semibold text-[#a9761c]">
                    {initials(item.customerName) || "SB"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-medium text-[#2c1e3a]">
                      {item.customerName || item.customerEmail}
                    </p>
                    <p className="mt-0.5 truncate text-[10px] text-[#a3947f]">
                      {item.serviceName} · {formatDate(item.appointmentDate)} ·{" "}
                      {item.timeSlot}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => confirm(item)}
                    className="inline-flex items-center gap-1 rounded-md bg-[#16824a] px-3 py-1.5 text-[10px] font-semibold text-white transition hover:bg-[#0f6b3c] disabled:opacity-50"
                  >
                    {busyId === item.id ? (
                      <Spinner className="h-3 w-3" />
                    ) : (
                      <CheckIcon className="h-3 w-3" />
                    )}
                    Confirm
                  </button>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <SectionCard
          title="Recent Customers"
          subtitle="Newest customer accounts."
          action={
            <Link
              href="/admin/users"
              className="text-[10px] font-medium text-[#a9761c] transition hover:text-[#8f6215]"
            >
              View all
            </Link>
          }
        >
          {recentUsers.length === 0 ? (
            <EmptyState
              title="No customers yet"
              message="Customer accounts will appear here after they sign up."
            />
          ) : (
            <ul className="divide-y divide-[#f3ece1]">
              {recentUsers.map((user) => (
                <li key={user.id} className="flex items-center gap-3 px-5 py-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f1e9fb] text-[9px] font-semibold text-[#6d43a1]">
                    {initials(user.name) || "SB"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-medium text-[#2c1e3a]">
                      {user.name}
                    </p>
                    <p className="truncate text-[9px] text-[#a3947f]">
                      {user.email}
                    </p>
                  </div>
                  <span className="text-[10px] text-[#6b5a48]">
                    {user.appointmentCount} bookings
                  </span>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>
      </div>

      <SectionCard
        title="Recent Transactions"
        subtitle="Written only from verified Stripe webhook events."
        action={
          <Link
            href="/admin/transactions"
            className="text-[10px] font-medium text-[#a9761c] transition hover:text-[#8f6215]"
          >
            View all
          </Link>
        }
      >
        {recentTransactions.length === 0 ? (
          <EmptyState
            title="No transactions yet"
            message="Successful Stripe payments will be recorded here automatically."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-left">
              <thead>
                <tr className="border-b border-[#eee6d9] text-[9px] uppercase tracking-[0.1em] text-[#a3947f]">
                  <th className="px-5 py-2.5 font-medium">Customer</th>
                  <th className="px-5 py-2.5 font-medium">Service</th>
                  <th className="px-5 py-2.5 font-medium">Date</th>
                  <th className="px-5 py-2.5 font-medium">Amount</th>
                  <th className="px-5 py-2.5 text-right font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentTransactions.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-[#f3ece1] last:border-0"
                  >
                    <td className="px-5 py-2.5">
                      <p className="text-[10px] font-medium text-[#2c1e3a]">
                        {item.customerName || item.customerEmail}
                      </p>
                      <p className="text-[9px] text-[#a3947f]">
                        {formatDateTime(item.createdAt)}
                      </p>
                    </td>
                    <td className="px-5 py-2.5 text-[10px] text-[#6b5a48]">
                      {item.serviceName || "Salon service"}
                    </td>
                    <td className="px-5 py-2.5 text-[10px] text-[#6b5a48]">
                      {item.appointmentDate || "—"}
                    </td>
                    <td className="px-5 py-2.5 text-[10px] font-semibold text-[#241a2e]">
                      {formatCurrency(item.amount, item.currency)}
                    </td>
                    <td className="px-5 py-2.5 text-right">
                      <PaymentBadge status={item.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/admin/services"
          className="flex items-center gap-3 rounded-xl border border-[#e8dfd1] bg-white p-4 transition hover:border-[#b8862a]"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#f1e9fb] text-[#6d43a1]">
            <WrenchIcon className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[12px] font-semibold text-[#241a2e]">
              Manage services
            </p>
            <p className="text-[10px] text-[#a3947f]">
              Add, edit and set service availability.
            </p>
          </div>
          <ArrowRight className="ml-auto h-4 w-4 text-[#a9761c]" />
        </Link>

        <Link
          href="/admin/appointments"
          className="flex items-center gap-3 rounded-xl border border-[#e8dfd1] bg-white p-4 transition hover:border-[#b8862a]"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#fdf2dd] text-[#a9761c]">
            <CalendarIcon className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[12px] font-semibold text-[#241a2e]">
              Manage appointments
            </p>
            <p className="text-[10px] text-[#a3947f]">
              Confirm, cancel and track every booking.
            </p>
          </div>
          <ArrowRight className="ml-auto h-4 w-4 text-[#a9761c]" />
        </Link>
      </div>
    </div>
  );
}
