import type { Metadata } from "next";
import AdminAppointmentsTable from "@/components/admin-appointments-table";
import SessionGuard from "@/components/session-guard";

export const metadata: Metadata = {
  title: "Manage Appointments — SalonBook Admin",
  description: "Review and manage all customer salon appointments.",
};

export default function AdminAppointmentsPage() {
  return (
    <SessionGuard
      role="admin"
      title="Manage Appointments"
      subtitle="Review and manage all customer appointments."
    >
      <AdminAppointmentsTable />
    </SessionGuard>
  );
}
