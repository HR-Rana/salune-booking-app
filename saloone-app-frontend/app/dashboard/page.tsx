import type { Metadata } from "next";
import CustomerOverview from "@/components/customer-overview";
import SessionGuard from "@/components/session-guard";

export const metadata: Metadata = {
  title: "Customer Dashboard — SalonBook",
  description: "Track your salon appointments, payments and bookings.",
};

export default function CustomerDashboardPage() {
  return (
    <SessionGuard role="customer" subtitle="Overview of your salon journey.">
      <CustomerOverview />
    </SessionGuard>
  );
}
