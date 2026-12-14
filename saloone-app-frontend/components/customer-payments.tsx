"use client";

import { useCallback, useEffect, useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { formatCurrency, formatDateTime } from "@/lib/format";
import type { Transaction } from "@/lib/types";
import { EmptyState, ErrorPanel, PageLoader, PaymentBadge, SectionCard } from "./ui";

export default function CustomerPayments() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setTransactions(await api.transactions.mine());
    } catch (loadError) {
      setError(errorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) return <PageLoader label="Loading your payments..." />;
  if (error) return <ErrorPanel message={error} onRetry={load} />;

  return (
    <SectionCard
      title="Payment History"
      subtitle="Payments recorded from verified Stripe checkout events."
    >
      {transactions.length === 0 ? (
        <EmptyState
          title="No payment records yet"
          message="Once an appointment is confirmed by the salon, you can pay securely with Stripe here. Payment records appear only after Stripe confirms them."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left">
            <thead>
              <tr className="border-b border-[#eee6d9] text-[9px] uppercase tracking-[0.1em] text-[#a3947f]">
                <th className="px-5 py-3 font-medium">Service</th>
                <th className="px-5 py-3 font-medium">Appointment</th>
                <th className="px-5 py-3 font-medium">Paid On</th>
                <th className="px-5 py-3 font-medium">Amount</th>
                <th className="px-5 py-3 text-right font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-[#f3ece1] last:border-0"
                >
                  <td className="px-5 py-3.5">
                    <p className="text-[11px] font-medium text-[#2c1e3a]">
                      {item.serviceName || "Salon service"}
                    </p>
                    <p className="mt-0.5 truncate text-[9px] text-[#a3947f]">
                      Ref {item.stripeSessionId.slice(-12)}
                    </p>
                  </td>
                  <td className="px-5 py-3.5 text-[10px] text-[#6b5a48]">
                    {item.appointmentDate || "—"}
                    {item.timeSlot ? ` · ${item.timeSlot}` : ""}
                  </td>
                  <td className="px-5 py-3.5 text-[10px] text-[#6b5a48]">
                    {formatDateTime(item.createdAt)}
                  </td>
                  <td className="px-5 py-3.5 text-[11px] font-semibold text-[#241a2e]">
                    {formatCurrency(item.amount, item.currency)}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <PaymentBadge status={item.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </SectionCard>
  );
}
