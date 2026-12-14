"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { api, errorMessage } from "@/lib/api";
import { formatCurrency, formatDate, initials } from "@/lib/format";
import type { Appointment } from "@/lib/types";
import { CheckIcon, CloseIcon, SearchIcon } from "./icons";
import {
  EmptyState,
  ErrorPanel,
  PageLoader,
  PaymentBadge,
  SectionCard,
  Spinner,
  StatCard,
  StatusBadge,
} from "./ui";

const tabs = ["all", "pending", "confirmed", "cancelled"] as const;
type Tab = (typeof tabs)[number];

export default function AdminAppointmentsTable() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [tab, setTab] = useState<Tab>("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setAppointments(await api.appointments.list());
    } catch (loadError) {
      setError(errorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const counts = useMemo(
    () => ({
      all: appointments.length,
      pending: appointments.filter((item) => item.status === "pending").length,
      confirmed: appointments.filter((item) => item.status === "confirmed").length,
      cancelled: appointments.filter((item) => item.status === "cancelled").length,
    }),
    [appointments],
  );

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase();
    return appointments.filter((item) => {
      const matchesTab = tab === "all" || item.status === tab;
      const matchesSearch =
        !query ||
        `${item.customerName} ${item.customerEmail} ${item.serviceName}`
          .toLowerCase()
          .includes(query);
      return matchesTab && matchesSearch;
    });
  }, [appointments, tab, search]);

  const updateStatus = async (
    appointment: Appointment,
    status: "confirmed" | "cancelled",
  ) => {
    setBusyId(appointment.id);
    try {
      const updated = await api.appointments.setStatus(appointment.id, status);
      setAppointments((items) =>
        items.map((item) => (item.id === appointment.id ? updated : item)),
      );
      toast.success(
        status === "confirmed"
          ? "Appointment confirmed. The customer can now pay."
          : "Appointment cancelled.",
      );
    } catch (statusError) {
      toast.error(errorMessage(statusError));
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <PageLoader label="Loading appointments..." />;
  if (error) return <ErrorPanel message={error} onRetry={load} />;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard
          label="Total Bookings"
          value={counts.all}
          icon={CheckIcon}
          tone="bg-[#e8eefc] text-[#2f5bb7]"
        />
        <StatCard
          label="Pending"
          value={counts.pending}
          icon={CloseIcon}
          tone="bg-[#fdf2dd] text-[#a9761c]"
        />
        <StatCard
          label="Confirmed"
          value={counts.confirmed}
          icon={CheckIcon}
          tone="bg-[#e6f5ec] text-[#16824a]"
        />
        <StatCard
          label="Cancelled"
          value={counts.cancelled}
          icon={CloseIcon}
          tone="bg-[#fbe7e7] text-[#b93b3b]"
        />
      </div>

      <SectionCard
        title="All Appointments"
        subtitle="Only pending appointments can be confirmed. Payment status is set by Stripe."
      >
        <div className="flex flex-col gap-3 border-b border-[#f3ece1] px-5 py-3 lg:flex-row lg:items-center">
          <div className="flex flex-wrap gap-1.5">
            {tabs.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setTab(item)}
                className={`rounded-full px-3.5 py-1.5 text-[10px] font-medium capitalize transition ${
                  tab === item
                    ? "bg-[#241a2e] text-white"
                    : "bg-[#f6f1e8] text-[#8a7b6a] hover:text-[#3b2a4d]"
                }`}
              >
                {item === "all" ? "All" : item} ({counts[item]})
              </button>
            ))}
          </div>

          <div className="flex h-9 items-center gap-2 rounded-lg border border-[#e2d6c4] px-3 transition focus-within:border-[#b8862a] lg:ml-auto lg:w-[250px]">
            <SearchIcon className="h-3.5 w-3.5 shrink-0 text-[#b3a48f]" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search customer or service..."
              aria-label="Search appointments"
              className="w-full bg-transparent text-[11px] text-[#241a2e] outline-none placeholder:text-[#b3a48f]"
            />
          </div>
        </div>

        {visible.length === 0 ? (
          <EmptyState
            title="No appointments found"
            message="Try a different tab or search term. New bookings appear here instantly."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left">
              <thead>
                <tr className="border-b border-[#eee6d9] text-[9px] uppercase tracking-[0.1em] text-[#a3947f]">
                  <th className="px-5 py-3 font-medium">Customer</th>
                  <th className="px-5 py-3 font-medium">Service</th>
                  <th className="px-5 py-3 font-medium">Date &amp; Time</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Payment</th>
                  <th className="px-5 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((item) => {
                  const busy = busyId === item.id;
                  return (
                    <tr
                      key={item.id}
                      className="border-b border-[#f3ece1] last:border-0 hover:bg-[#fbf8f2]"
                    >
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f1e9fb] text-[9px] font-semibold text-[#6d43a1]">
                            {initials(item.customerName) || "SB"}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-[11px] font-medium text-[#2c1e3a]">
                              {item.customerName || "Customer"}
                            </p>
                            <p className="truncate text-[9px] text-[#a3947f]">
                              {item.customerEmail}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <p className="text-[11px] text-[#3b2a4d]">
                          {item.serviceName}
                        </p>
                        <p className="mt-0.5 text-[9px] text-[#a3947f]">
                          {formatCurrency(item.servicePrice)}
                        </p>
                      </td>
                      <td className="px-5 py-3 text-[10px] text-[#6b5a48]">
                        <p>{formatDate(item.appointmentDate)}</p>
                        <p className="mt-0.5 text-[9px] text-[#a3947f]">
                          {item.timeSlot}
                        </p>
                      </td>
                      <td className="px-5 py-3">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="px-5 py-3">
                        <PaymentBadge status={item.paymentStatus} />
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex justify-end gap-1.5">
                          {item.status === "pending" && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => updateStatus(item, "confirmed")}
                              className="inline-flex items-center gap-1 rounded-md bg-[#16824a] px-2.5 py-1.5 text-[9px] font-semibold text-white transition hover:bg-[#0f6b3c] disabled:opacity-50"
                            >
                              {busy ? (
                                <Spinner className="h-3 w-3" />
                              ) : (
                                <CheckIcon className="h-3 w-3" />
                              )}
                              Confirm
                            </button>
                          )}

                          {item.status !== "cancelled" && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => updateStatus(item, "cancelled")}
                              className="inline-flex items-center gap-1 rounded-md border border-[#e2d6c4] px-2.5 py-1.5 text-[9px] font-medium text-[#8a7b6a] transition hover:border-[#b93b3b] hover:text-[#b93b3b] disabled:opacity-50"
                            >
                              <CloseIcon className="h-3 w-3" />
                              Cancel
                            </button>
                          )}

                          {item.status === "cancelled" && (
                            <span className="text-[9px] text-[#a3947f]">—</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>
    </div>
  );
}
