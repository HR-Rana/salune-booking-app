import type { Metadata } from "next";
import AdminServicesManager from "@/components/admin-services-manager";
import SessionGuard from "@/components/session-guard";

export const metadata: Metadata = {
  title: "Manage Services — SalonBook Admin",
  description: "Add, edit and remove salon services from your catalogue.",
};

export default function AdminServicesPage() {
  return (
    <SessionGuard
      role="admin"
      title="Manage Services"
      subtitle="Add, update or remove services from your catalogue."
    >
      <AdminServicesManager />
    </SessionGuard>
  );
}
