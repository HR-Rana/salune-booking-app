import type { Metadata } from "next";
import CustomerAppointments from "@/components/customer-appointments";
import SessionGuard from "@/components/session-guard";

export const metadata: Metadata = {
  title: "My Appointments — SalonBook",
  description: "Manage your salon bookings and pay for confirmed appointments.",
};

export default function CustomerAppointmentsPage() {
  return (
    <SessionGuard
      role="customer"
      title="My Appointments"
      subtitle="Cancel pending bookings or pay for confirmed appointments."
    >
      <CustomerAppointments />
    </SessionGuard>
  );
}
