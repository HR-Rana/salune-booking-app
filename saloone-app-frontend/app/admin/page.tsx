import type { Metadata } from "next";
import AdminOverview from "@/components/admin-overview";
import SessionGuard from "@/components/session-guard";

export const metadata: Metadata = {
  title: "Admin Dashboard — SalonBook",
  description: "Overview of customers, appointments, services and revenue.",
};

export default function AdminDashboardPage() {
  return (
    <SessionGuard role="admin" subtitle="Overview of platform statistics.">
      <AdminOverview />
    </SessionGuard>
  );
}
