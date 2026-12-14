import type { Metadata } from "next";
import { Suspense } from "react";
import PaymentResult from "@/components/payment-result";

export const metadata: Metadata = {
  title: "Payment Status — SalonBook",
  description: "Verified payment status for your salon appointment.",
};

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#08040f] text-[12px] text-white/50">
          Verifying your payment...
        </div>
      }
    >
      <PaymentResult />
    </Suspense>
  );
}
