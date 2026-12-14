import type { Metadata } from "next";
import CustomerPayments from "@/components/customer-payments";
import SessionGuard from "@/components/session-guard";

export const metadata: Metadata = {
  title: "My Payments — SalonBook",
  description: "Review payments recorded from verified Stripe events.",
};

export default function CustomerPaymentsPage() {
  return (
    <SessionGuard
      role="customer"
      title="My Payments"
      subtitle="Every payment below was confirmed by Stripe."
    >
      <CustomerPayments />
    </SessionGuard>
  );
}
