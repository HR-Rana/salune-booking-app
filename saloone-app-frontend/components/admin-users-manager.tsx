"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { api, errorMessage } from "@/lib/api";
import { formatCurrency, formatDate, initials } from "@/lib/format";
import type { AdminUser } from "@/lib/types";
import { SearchIcon } from "./icons";
import {
  EmptyState,
  ErrorPanel,
  PageLoader,
  SectionCard,
  Spinner,
} from "./ui";

export default function AdminUsersManager() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [search, setSearch] = useState("");
  const [onlyBlocked, setOnlyBlocked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setUsers(await api.users.list());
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
    return users.filter((user) => {
      const matchesSearch =
        !query ||
        `${user.name} ${user.email}`.toLowerCase().includes(query);
      const matchesBlocked = !onlyBlocked || user.isBlocked;
      return matchesSearch && matchesBlocked;
    });
  }, [users, search, onlyBlocked]);

  const toggleBlocked = async (user: AdminUser) => {
    setBusyId(user.id);
    try {
      const updated = await api.users.setBlocked(user.id, !user.isBlocked);
      setUsers((items) =>
        items.map((item) => (item.id === user.id ? { ...item, ...updated } : item)),
      );
      setConfirmId(null);
      toast.success(
        updated.isBlocked
          ? `${user.name} has been blocked.`
          : `${user.name} has been unblocked.`,
      );
    } catch (blockError) {
      toast.error(errorMessage(blockError));
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <PageLoader label="Loading customers..." />;
  if (error) return <ErrorPanel message={error} onRetry={load} />;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-xl border border-[#e8dfd1] bg-white p-4 sm:flex-row sm:items-center">
        <div className="flex h-10 flex-1 items-center gap-2 rounded-lg border border-[#e2d6c4] px-3 transition focus-within:border-[#b8862a]">
          <SearchIcon className="h-3.5 w-3.5 shrink-0 text-[#b3a48f]" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name or email..."
            aria-label="Search customers"
            className="w-full bg-transparent text-[12px] text-[#241a2e] outline-none placeholder:text-[#b3a48f]"
          />
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-[10px] font-medium text-[#8a7b6a]">
          <input
            type="checkbox"
            checked={onlyBlocked}
            onChange={(event) => setOnlyBlocked(event.target.checked)}
            className="h-3.5 w-3.5 accent-[#a9761c]"
          />
          Blocked only
        </label>

        <span className="text-[10px] text-[#a3947f]">
          {visible.length} of {users.length} customers
        </span>
      </div>

      <SectionCard
        title="Customer Accounts"
        subtitle="Blocking a customer prevents sign-in access to bookings and payments."
      >
        {visible.length === 0 ? (
          <EmptyState
            title="No customers found"
            message="Try a different search term, or wait for customers to sign up."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left">
              <thead>
                <tr className="border-b border-[#eee6d9] text-[9px] uppercase tracking-[0.1em] text-[#a3947f]">
                  <th className="px-5 py-3 font-medium">Customer</th>
                  <th className="px-5 py-3 font-medium">Joined</th>
                  <th className="px-5 py-3 font-medium">Bookings</th>
                  <th className="px-5 py-3 font-medium">Spent</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((user) => {
                  const busy = busyId === user.id;
                  return (
                    <tr
                      key={user.id}
                      className="border-b border-[#f3ece1] last:border-0 hover:bg-[#fbf8f2]"
                    >
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f1e9fb] text-[9px] font-semibold text-[#6d43a1]">
                            {initials(user.name) || "SB"}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-[11px] font-medium text-[#2c1e3a]">
                              {user.name}
                            </p>
                            <p className="truncate text-[9px] text-[#a3947f]">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-[10px] text-[#6b5a48]">
                        {formatDate(user.createdAt)}
                      </td>
                      <td className="px-5 py-3 text-[10px] text-[#6b5a48]">
                        {user.appointmentCount}
                      </td>
                      <td className="px-5 py-3 text-[10px] font-medium text-[#241a2e]">
                        {formatCurrency(user.totalSpent)}
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-1 text-[9px] font-semibold ${
                            user.isBlocked
                              ? "border-rose-200 bg-rose-50 text-rose-700"
                              : "border-emerald-200 bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {user.isBlocked ? "Blocked" : "Active"}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex justify-end gap-2">
                          {confirmId === user.id ? (
                            <>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => toggleBlocked(user)}
                                className="inline-flex items-center gap-1 rounded-md bg-[#b93b3b] px-3 py-1.5 text-[10px] font-semibold text-white disabled:opacity-50"
                              >
                                {busy && <Spinner className="h-3 w-3" />}
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmId(null)}
                                className="rounded-md border border-[#e2d6c4] px-3 py-1.5 text-[10px] font-medium text-[#8a7b6a]"
                              >
                                Keep
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                user.isBlocked
                                  ? toggleBlocked(user)
                                  : setConfirmId(user.id)
                              }
                              className={`rounded-md border px-3 py-1.5 text-[10px] font-medium transition disabled:opacity-50 ${
                                user.isBlocked
                                  ? "border-[#cfe8d9] text-[#16824a] hover:bg-[#e6f5ec]"
                                  : "border-[#e2d6c4] text-[#8a7b6a] hover:border-[#b93b3b] hover:text-[#b93b3b]"
                              }`}
                            >
                              {busy
                                ? "Updating..."
                                : user.isBlocked
                                  ? "Unblock"
                                  : "Block"}
                            </button>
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
