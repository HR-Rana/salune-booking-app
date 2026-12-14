import type { Metadata } from "next";
import AdminTransactionsTable from "@/components/admin-transactions-table";
import SessionGuard from "@/components/session-guard";

export const metadata: Metadata = {
  title: "Transactions — SalonBook Admin",
  description: "Review all Stripe transactions recorded by verified webhooks.",
};

export default function AdminTransactionsPage() {
  return (
    <SessionGuard
      role="admin"
      title="Transactions"
      subtitle="Stripe payments recorded from verified webhook events."
    >
      <AdminTransactionsTable />
    </SessionGuard>
  );
}
