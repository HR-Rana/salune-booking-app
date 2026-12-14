"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { api, errorMessage } from "@/lib/api";
import { formatCurrency, formatDate, formatDuration } from "@/lib/format";
import type { Appointment, AppointmentStatus } from "@/lib/types";
import { CalendarIcon, CheckIcon, ClockIcon, CloseIcon } from "./icons";
import {
  EmptyState,
  ErrorPanel,
  PaymentBadge,
  SectionCard,
  Spinner,
  StatCard,
  StatusBadge,
} from "./ui";

const tabs = ["all", "pending", "confirmed", "cancelled"] as const;
type Tab = (typeof tabs)[number];

export default function CustomerAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<Tab>("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setAppointments(await api.appointments.mine());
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

  const visible = useMemo(
    () =>
      tab === "all"
        ? appointments
        : appointments.filter((item) => item.status === tab),
    [appointments, tab],
  );

  const cancel = async (appointment: Appointment) => {
    setBusyId(appointment.id);
    try {
      const updated = await api.appointments.cancel(appointment.id);
      setAppointments((items) =>
        items.map((item) => (item.id === appointment.id ? updated : item)),
      );
      setConfirmCancelId(null);
      toast.success("Appointment cancelled.");
    } catch (cancelError) {
      toast.error(errorMessage(cancelError));
    } finally {
      setBusyId(null);
    }
  };

  const pay = async (appointment: Appointment) => {
    setBusyId(appointment.id);
    try {
      const session = await api.payments.checkout(appointment.id);
      if (!session?.url) throw new Error("Stripe did not return a checkout URL.");
      window.location.href = session.url;
    } catch (payError) {
      toast.error(errorMessage(payError));
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard
          label="Total Appointments"
          value={counts.all}
          icon={CalendarIcon}
          tone="bg-[#e8eefc] text-[#2f5bb7]"
        />
        <StatCard
          label="Pending"
          value={counts.pending}
          icon={ClockIcon}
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
        title="My Appointments"
        subtitle="Cancel pending bookings or pay for confirmed appointments."
        action={
          <Link
            href="/services"
            className="rounded-full bg-[#a9761c] px-4 py-2 text-[10px] font-semibold text-white transition hover:bg-[#8f6215]"
          >
            + New Booking
          </Link>
        }
      >
        <div className="flex flex-wrap gap-1.5 border-b border-[#f3ece1] px-5 py-3">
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

        {loading ? (
          <div className="flex items-center justify-center gap-2 px-5 py-16 text-[11px] text-[#8a7b6a]">
            <Spinner className="h-4 w-4 text-[#a9761c]" />
            Loading your appointments...
          </div>
        ) : error ? (
          <div className="p-5">
            <ErrorPanel message={error} onRetry={load} />
          </div>
        ) : visible.length === 0 ? (
          <EmptyState
            title={
              appointments.length === 0
                ? "No appointments yet"
                : `No ${tab === "all" ? "" : tab} appointments`
            }
            message="Browse the salon menu and book your first appointment. It only takes a minute."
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
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead>
                <tr className="border-b border-[#eee6d9] text-[9px] uppercase tracking-[0.1em] text-[#a3947f]">
                  <th className="px-5 py-3 font-medium">Service</th>
                  <th className="px-5 py-3 font-medium">Date &amp; Time</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Payment</th>
                  <th className="px-5 py-3 text-right font-medium">Action</th>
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
                      <td className="px-5 py-3.5">
                        <p className="text-[12px] font-medium text-[#2c1e3a]">
                          {item.serviceName || "Salon service"}
                        </p>
                        <p className="mt-0.5 text-[10px] text-[#a3947f]">
                          {formatCurrency(item.servicePrice)} ·{" "}
                          {item.service?.duration
                            ? formatDuration(item.service.duration)
                            : item.serviceCategory || "Salon visit"}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-[11px] text-[#6b5a48]">
                        <p>{formatDate(item.appointmentDate)}</p>
                        <p className="mt-0.5 text-[10px] text-[#a3947f]">
                          {item.timeSlot}
                        </p>
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="px-5 py-3.5">
                        <PaymentBadge status={item.paymentStatus} />
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex justify-end gap-2">
                          {item.status === "pending" &&
                            (confirmCancelId === item.id ? (
                              <>
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => cancel(item)}
                                  className="inline-flex items-center gap-1 rounded-md bg-[#b93b3b] px-3 py-1.5 text-[10px] font-semibold text-white disabled:opacity-50"
                                >
                                  {busy && <Spinner className="h-3 w-3" />}
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmCancelId(null)}
                                  className="rounded-md border border-[#e2d6c4] px-3 py-1.5 text-[10px] font-medium text-[#8a7b6a]"
                                >
                                  Keep
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmCancelId(item.id)}
                                className="rounded-md border border-[#e2d6c4] px-3 py-1.5 text-[10px] font-medium text-[#8a7b6a] transition hover:border-[#b93b3b] hover:text-[#b93b3b]"
                              >
                                Cancel
                              </button>
                            ))}

                          {item.status === "confirmed" &&
                            item.paymentStatus === "unpaid" && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => pay(item)}
                                className="inline-flex items-center gap-1 rounded-md bg-[#241a2e] px-3 py-1.5 text-[10px] font-semibold text-white transition hover:bg-[#3b2a4d] disabled:opacity-50"
                              >
                                {busy && <Spinner className="h-3 w-3" />}
                                Pay now
                              </button>
                            )}

                          {item.status === "confirmed" &&
                            item.paymentStatus === "paid" && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#16824a]">
                                <CheckIcon className="h-3 w-3" />
                                Paid
                              </span>
                            )}

                          {item.status === "cancelled" && (
                            <Link
                              href="/services"
                              className="rounded-md border border-[#e2d6c4] px-3 py-1.5 text-[10px] font-medium text-[#6b5a48] transition hover:border-[#b8862a] hover:text-[#a9761c]"
                            >
                              Book again
                            </Link>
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

        {!loading && !error && (
          <div className="border-t border-[#eee6d9] px-5 py-3.5 text-[10px] text-[#a3947f]">
            Showing {visible.length} of {appointments.length} appointments
          </div>
        )}
      </SectionCard>
    </div>
  );
}

export type { AppointmentStatus };
