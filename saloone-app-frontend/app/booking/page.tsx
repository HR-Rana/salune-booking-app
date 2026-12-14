import type { Metadata } from "next";
import { Suspense } from "react";
import BookingForm from "@/components/booking-form";
import PageHero from "@/components/page-hero";
import PageShell from "@/components/page-shell";
import SessionGuard from "@/components/session-guard";

export const metadata: Metadata = {
  title: "Book an Appointment — SalonBook",
  description:
    "Choose a service, pick a date and time, and request your salon appointment in seconds.",
};

export default function BookingPage() {
  return (
    <SessionGuard role="customer" bare>
      <PageShell>
        <PageHero
          eyebrow="Online Booking"
          title="Book Your Appointment"
          subtitle="Choose a service, pick a convenient time and we will take care of the rest."
        />

        <Suspense
          fallback={
            <div className="container-page py-14">
              <div className="h-80 animate-pulse rounded-2xl bg-panel" />
            </div>
          }
        >
          <BookingForm />
        </Suspense>
      </PageShell>
    </SessionGuard>
  );
}
