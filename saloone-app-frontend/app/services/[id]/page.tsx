import type { Metadata } from "next";
import { Suspense } from "react";
import ServiceDetails from "@/components/service-details";

export const metadata: Metadata = {
  title: "Service Details — SalonBook",
  description:
    "View full details, pricing and availability for this salon service, then book your appointment online.",
};

export default function ServiceDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#08040f] text-[12px] text-white/50">
          Loading service details...
        </div>
      }
    >
      <ServiceDetails />
    </Suspense>
  );
}
