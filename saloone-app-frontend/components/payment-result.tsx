"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { formatCurrency } from "@/lib/format";
import type { Transaction } from "@/lib/types";
import PaymentStatus from "./payment-status";
import { Spinner } from "./ui";

type Phase = "checking" | "paid" | "failed" | "pending" | "error";

export default function PaymentResult() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id") || "";
  const [phase, setPhase] = useState<Phase>("checking");
  const [message, setMessage] = useState("");
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [attempts, setAttempts] = useState(0);

  const check = useCallback(async () => {
    if (!sessionId) {
      setPhase("error");
      setMessage(
        "No checkout session was provided. If you completed a payment, check your dashboard in a moment.",
      );
      return;
    }

    try {
      const result = await api.payments.status(sessionId);
      if (result.paid) {
        setTransaction(result.transaction);
        setPhase("paid");
        return;
      }
      if (!result.pending && result.transaction?.status === "failed") {
        setTransaction(result.transaction);
        setPhase("failed");
        return;
      }
      setPhase((current) => (current === "checking" ? "checking" : "pending"));
      setMessage(
        "Payment received. Stripe is still confirming the event — this usually takes a few seconds.",
      );
    } catch (error) {
      setPhase("error");
      setMessage(errorMessage(error));
    }
  }, [sessionId]);

  useEffect(() => {
    void check();
  }, [check]);

  useEffect(() => {
    if (phase !== "checking" && phase !== "pending") return;
    if (attempts >= 15) {
      setPhase("pending");
      return;
    }
    const timer = setTimeout(() => {
      setAttempts((value) => value + 1);
      void check();
    }, 2000);
    return () => clearTimeout(timer);
  }, [attempts, check, phase]);

  if (phase === "paid") {
    return (
      <PaymentStatus
        status="success"
        title="Payment Successful!"
        message={`Your payment${
          transaction
            ? ` of ${formatCurrency(transaction.amount, transaction.currency)}`
            : ""
        } was confirmed by Stripe. Your appointment is all set — we cannot wait to see you!`}
        actionLabel="Go to My Appointments"
        actionHref="/dashboard/appointments"
      />
    );
  }

  if (phase === "failed") {
    return (
      <PaymentStatus
        status="cancel"
        title="Payment Not Completed"
        message="Stripe reported that this payment did not complete. No appointment payment was recorded. You can try again from your dashboard."
        actionLabel="Back to My Appointments"
        actionHref="/dashboard/appointments"
      />
    );
  }

  if (phase === "error") {
    return (
      <PaymentStatus
        status="cancel"
        title="We Could Not Verify This Payment"
        message={message}
        actionLabel="Go to My Appointments"
        actionHref="/dashboard/appointments"
      />
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#08040f] px-5 text-center">
      <div className="w-full max-w-md rounded-2xl border border-white/[0.08] bg-[#120a1e] p-8">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gold/10 text-gold">
          <Spinner className="h-6 w-6" />
        </span>
        <h1 className="mt-5 text-xl font-semibold text-white">
          {phase === "pending"
            ? "Waiting for Stripe confirmation"
            : "Verifying your payment"}
        </h1>
        <p className="mt-2 text-[12px] leading-6 text-white/55">
          {phase === "pending"
            ? message
            : "Please wait while we check the verified Stripe webhook record. Do not close this page."}
        </p>
        <div className="mt-6 flex flex-col gap-2">
          <button
            type="button"
            onClick={check}
            className="rounded-full bg-gold px-5 py-2.5 text-[11px] font-semibold text-[#241705] transition hover:bg-gold-soft"
          >
            Check again
          </button>
          <Link
            href="/dashboard/appointments"
            className="rounded-full border border-white/15 px-5 py-2.5 text-[11px] font-medium text-white/70 transition hover:border-gold/50 hover:text-gold"
          >
            Go to my appointments
          </Link>
        </div>
        <p className="mt-4 text-[10px] text-white/30">
          Payment status is only updated after a signature-verified Stripe
          webhook is processed.
        </p>
      </div>
    </div>
  );
}
