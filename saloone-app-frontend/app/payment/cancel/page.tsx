import type { Metadata } from "next";
import PaymentStatus from "@/components/payment-status";

export const metadata: Metadata = {
  title: "Payment Cancelled — SalonBook",
  description: "Your salon payment was cancelled.",
};

export default function PaymentCancelPage() {
  return (
    <PaymentStatus
      status="cancel"
      title="Payment Cancelled"
      message="No payment was taken and your appointment stays unpaid. You can pay any time from your appointments page once the salon has confirmed it."
      actionLabel="Back to My Appointments"
      actionHref="/dashboard/appointments"
    />
  );
}
