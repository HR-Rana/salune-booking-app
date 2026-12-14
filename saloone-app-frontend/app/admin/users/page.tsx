import type { Metadata } from "next";
import AdminUsersManager from "@/components/admin-users-manager";
import SessionGuard from "@/components/session-guard";

export const metadata: Metadata = {
  title: "Manage Customers — SalonBook Admin",
  description: "Review customer accounts and restrict access when needed.",
};

export default function AdminUsersPage() {
  return (
    <SessionGuard
      role="admin"
      title="Manage Customers"
      subtitle="Review customer accounts and block access when needed."
    >
      <AdminUsersManager />
    </SessionGuard>
  );
}
