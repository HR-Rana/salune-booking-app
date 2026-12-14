"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { formatCurrency, formatDateTime } from "@/lib/format";
import type { Transaction } from "@/lib/types";
import { SearchIcon } from "./icons";
import {
  EmptyState,
  ErrorPanel,
  PageLoader,
  PaymentBadge,
  SectionCard,
  StatCard,
} from "./ui";
import { CreditCardIcon, CheckIcon } from "./icons";

export default function AdminTransactionsTable() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setTransactions(await api.transactions.list());
    } catch (loadError) {
      setError(errorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase();
    return transactions.filter((item) => {
      const matchesStatus = status === "all" || item.status === status;
      const matchesSearch =
        !query ||
        `${item.customerName} ${item.customerEmail} ${item.serviceName} ${item.stripeSessionId}`
          .toLowerCase()
          .includes(query);
      return matchesStatus && matchesSearch;
    });
  }, [transactions, status, search]);

  const totalPaid = transactions
    .filter((item) => item.status === "paid")
    .reduce((sum, item) => sum + item.amount, 0);
  const totalFailed = transactions.filter((item) => item.status === "failed").length;

  if (loading) return <PageLoader label="Loading transactions..." />;
  if (error) return <ErrorPanel message={error} onRetry={load} />;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard
          label="Total Revenue"
          value={formatCurrency(totalPaid)}
          icon={CheckIcon}
          tone="bg-[#e6f5ec] text-[#16824a]"
        />
        <StatCard
          label="Transactions"
          value={transactions.length}
          icon={CreditCardIcon}
          tone="bg-[#e8eefc] text-[#2f5bb7]"
        />
        <StatCard
          label="Failed / Expired"
          value={totalFailed}
          icon={CreditCardIcon}
          tone="bg-[#fbe7e7] text-[#b93b3b]"
        />
      </div>

      <SectionCard
        title="Stripe Transactions"
        subtitle="Every record is created from a signature-verified Stripe webhook."
      >
        <div className="flex flex-col gap-3 border-b border-[#f3ece1] px-5 py-3 sm:flex-row sm:items-center">
          <div className="flex flex-wrap gap-1.5">
            {["all", "paid", "failed"].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setStatus(item)}
                className={`rounded-full px-3.5 py-1.5 text-[10px] font-medium capitalize transition ${
                  status === item
                    ? "bg-[#241a2e] text-white"
                    : "bg-[#f6f1e8] text-[#8a7b6a] hover:text-[#3b2a4d]"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="flex h-9 items-center gap-2 rounded-lg border border-[#e2d6c4] px-3 transition focus-within:border-[#b8862a] sm:ml-auto sm:w-[280px]">
            <SearchIcon className="h-3.5 w-3.5 shrink-0 text-[#b3a48f]" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search customer, service or session..."
              aria-label="Search transactions"
              className="w-full bg-transparent text-[11px] text-[#241a2e] outline-none placeholder:text-[#b3a48f]"
            />
          </div>
        </div>

        {visible.length === 0 ? (
          <EmptyState
            title="No transactions found"
            message="Transactions are recorded only after a verified Stripe payment event."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left">
              <thead>
                <tr className="border-b border-[#eee6d9] text-[9px] uppercase tracking-[0.1em] text-[#a3947f]">
                  <th className="px-5 py-3 font-medium">Customer</th>
                  <th className="px-5 py-3 font-medium">Service</th>
                  <th className="px-5 py-3 font-medium">Session</th>
                  <th className="px-5 py-3 font-medium">Date</th>
                  <th className="px-5 py-3 font-medium">Amount</th>
                  <th className="px-5 py-3 text-right font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-[#f3ece1] last:border-0 hover:bg-[#fbf8f2]"
                  >
                    <td className="px-5 py-3">
                      <p className="text-[10px] font-medium text-[#2c1e3a]">
                        {item.customerName || "—"}
                      </p>
                      <p className="text-[9px] text-[#a3947f]">
                        {item.customerEmail}
                      </p>
                    </td>
                    <td className="px-5 py-3">
                      <p className="text-[10px] text-[#3b2a4d]">
                        {item.serviceName || "Salon service"}
                      </p>
                      <p className="text-[9px] text-[#a3947f]">
                        {item.appointmentDate || "—"}
                        {item.timeSlot ? ` · ${item.timeSlot}` : ""}
                      </p>
                    </td>
                    <td className="px-5 py-3 font-mono text-[9px] text-[#8a7b6a]">
                      {item.stripeSessionId.slice(-16)}
                    </td>
                    <td className="px-5 py-3 text-[10px] text-[#6b5a48]">
                      {formatDateTime(item.createdAt)}
                    </td>
                    <td className="px-5 py-3 text-[10px] font-semibold text-[#241a2e]">
                      {formatCurrency(item.amount, item.currency)}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <PaymentBadge status={item.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>
    </div>
  );
}
