"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { api, errorMessage } from "@/lib/api";
import { formatCurrency, formatDuration, formatDate } from "@/lib/format";
import type { Service, SlotAvailability } from "@/lib/types";
import {
  ArrowRight,
  CalendarIcon,
  CheckIcon,
  ChevronLeft,
  ClockIcon,
  SparkleIcon,
  UserIcon,
} from "./icons";
import { Spinner } from "./ui";

const inputClass =
  "h-11 w-full rounded-lg border border-white/10 bg-black/30 px-4 text-[13px] text-white outline-none transition placeholder:text-white/30 focus:border-gold/60";

const steps = ["Choose Service", "Date & Time", "Confirm"];

function todayISO() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60 * 1000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

export default function BookingForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [step, setStep] = useState(1);
  const [serviceId, setServiceId] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [message, setMessage] = useState("");
  const [slots, setSlots] = useState<SlotAvailability | null>(null);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadServices = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const list = await api.services.list({ sort: "name_asc" });
      setServices(list);
      const requested = searchParams.get("service");
      const preselected = list.find((item) => item.id === requested);
      setServiceId(preselected?.id ?? list[0]?.id ?? "");
    } catch (error) {
      setLoadError(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  useEffect(() => {
    void loadServices();
  }, [loadServices]);

  const service = useMemo(
    () => services.find((item) => item.id === serviceId) ?? null,
    [services, serviceId],
  );

  useEffect(() => {
    if (!date) {
      setSlots(null);
      return;
    }

    let active = true;
    setSlotsLoading(true);
    setSlotsError("");
    setTime("");

    api.appointments
      .slots(date)
      .then((result) => {
        if (active) setSlots(result);
      })
      .catch((error) => {
        if (active) setSlotsError(errorMessage(error));
      })
      .finally(() => {
        if (active) setSlotsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [date]);

  const canContinue =
    step === 1 ? Boolean(serviceId) : step === 2 ? Boolean(date && time) : true;

  const next = () => setStep((current) => Math.min(3, current + 1));
  const back = () => setStep((current) => Math.max(1, current - 1));

  const submit = async () => {
    if (!service || !date || !time || submitting) return;

    setSubmitting(true);
    try {
      await api.appointments.create({
        serviceId: service.id,
        appointmentDate: date,
        timeSlot: time,
        message: message.trim(),
      });
      toast.success(
        "Booking requested. The salon will confirm it, then you can pay online.",
      );
      router.push("/dashboard/appointments");
    } catch (error) {
      const detail = errorMessage(error);
      toast.error(detail);
      // A duplicate or taken slot means the availability view is stale.
      if (/already|booked|slot/i.test(detail) && date) {
        api.appointments
          .slots(date)
          .then(setSlots)
          .catch(() => undefined);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <section className="bg-[#08040f] py-16">
        <div className="container-page flex flex-col items-center gap-3">
          <Spinner className="h-7 w-7 text-gold" />
          <p className="text-[11px] text-white/45">Loading the service menu...</p>
        </div>
      </section>
    );
  }

  if (loadError) {
    return (
      <section className="bg-[#08040f] py-16">
        <div className="container-page rounded-2xl border border-rose-500/25 bg-[#140a20] px-6 py-14 text-center">
          <p className="text-sm font-medium text-white">{loadError}</p>
          <button
            type="button"
            onClick={loadServices}
            className="mt-4 rounded-full border border-gold/60 px-5 py-2 text-[11px] font-medium text-gold"
          >
            Try again
          </button>
        </div>
      </section>
    );
  }

  if (services.length === 0) {
    return (
      <section className="bg-[#08040f] py-16">
        <div className="container-page rounded-2xl border border-white/[0.07] bg-panel px-6 py-14 text-center">
          <p className="text-sm font-medium text-white">
            No services are available right now
          </p>
          <p className="mt-1 text-[11px] text-white/45">
            Please check back soon — new services are added regularly.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-[#08040f] py-10 md:py-14">
      <div className="container-page">
        <div className="mb-8 grid gap-3 sm:grid-cols-3">
          {steps.map((label, index) => {
            const number = index + 1;
            const active = step === number;
            const done = step > number;

            return (
              <button
                key={label}
                type="button"
                onClick={() => setStep(number)}
                className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition ${
                  active
                    ? "border-gold/50 bg-gold/[0.08]"
                    : "border-white/[0.07] bg-panel hover:border-white/20"
                }`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                    active || done
                      ? "bg-gold text-[#140a02]"
                      : "border border-white/20 text-white/50"
                  }`}
                >
                  {done ? <CheckIcon className="h-3.5 w-3.5" /> : number}
                </span>
                <span>
                  <span className="block text-[9px] uppercase tracking-[0.18em] text-white/35">
                    Step {number}
                  </span>
                  <span
                    className={`block text-[12px] font-medium ${
                      active ? "text-gold" : "text-white/70"
                    }`}
                  >
                    {label}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="rounded-2xl border border-white/[0.07] bg-panel p-5 sm:p-6">
            {step === 1 && (
              <div>
                <h2 className="text-lg font-semibold text-white">
                  Choose Your Service
                </h2>
                <p className="mt-1 text-[12px] text-white/45">
                  Only services currently offered by the salon are shown.
                </p>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {services.map((item) => {
                    const selected = item.id === serviceId;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setServiceId(item.id)}
                        className={`flex items-center gap-3 rounded-xl border p-2.5 text-left transition ${
                          selected
                            ? "border-gold/60 bg-gold/[0.08]"
                            : "border-white/[0.07] bg-black/20 hover:border-white/20"
                        }`}
                      >
                        <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg">
                          <Image
                            src={item.image}
                            alt={item.serviceName}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[12px] font-semibold text-white">
                            {item.serviceName}
                          </span>
                          <span className="mt-1 flex items-center gap-2 text-[10px] text-white/45">
                            <span className="font-semibold text-gold">
                              {formatCurrency(item.price)}
                            </span>
                            <span className="flex items-center gap-1">
                              <ClockIcon className="h-3 w-3" />
                              {formatDuration(item.duration)}
                            </span>
                          </span>
                        </span>
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                            selected
                              ? "border-gold bg-gold text-[#140a02]"
                              : "border-white/20"
                          }`}
                        >
                          {selected && <CheckIcon className="h-3 w-3" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <h2 className="text-lg font-semibold text-white">
                  Select Date &amp; Time
                </h2>
                <p className="mt-1 text-[12px] text-white/45">
                  Slots already taken by an active booking are disabled.
                </p>

                <div className="mt-5">
                  <label
                    htmlFor="booking-date"
                    className="mb-1.5 flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.16em] text-white/50"
                  >
                    <CalendarIcon className="h-3.5 w-3.5 text-gold" />
                    Appointment Date
                  </label>
                  <input
                    id="booking-date"
                    type="date"
                    min={todayISO()}
                    value={date}
                    onChange={(event) => setDate(event.target.value)}
                    className={`${inputClass} [color-scheme:dark]`}
                  />
                </div>

                <p className="mb-2 mt-5 flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.16em] text-white/50">
                  <ClockIcon className="h-3.5 w-3.5 text-gold" />
                  Available Times
                </p>

                {!date ? (
                  <p className="rounded-lg border border-dashed border-white/10 px-4 py-6 text-center text-[11px] text-white/40">
                    Choose a date to see available time slots.
                  </p>
                ) : slotsLoading ? (
                  <div className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-6 text-[11px] text-white/45">
                    <Spinner className="h-4 w-4 text-gold" />
                    Checking availability...
                  </div>
                ) : slotsError ? (
                  <p className="rounded-lg border border-rose-500/25 bg-rose-500/5 px-4 py-6 text-center text-[11px] text-rose-300">
                    {slotsError}
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                    {(slots?.slots ?? []).map(({ slot, available }) => (
                      <button
                        key={slot}
                        type="button"
                        disabled={!available}
                        onClick={() => setTime(slot)}
                        className={`rounded-lg border py-2 text-[11px] transition ${
                          time === slot
                            ? "border-gold bg-gold text-[#140a02]"
                            : available
                              ? "border-white/10 bg-black/20 text-white/65 hover:border-gold/40 hover:text-gold"
                              : "cursor-not-allowed border-white/5 bg-black/10 text-white/20 line-through"
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {step === 3 && (
              <div>
                <h2 className="text-lg font-semibold text-white">
                  Confirm Your Booking
                </h2>
                <p className="mt-1 text-[12px] text-white/45">
                  Your booking is created as pending. Once the salon confirms
                  it, you can pay securely with Stripe from your dashboard.
                </p>

                <dl className="mt-5 space-y-2 rounded-xl border border-white/[0.07] bg-black/20 p-4 text-[12px]">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-white/45">Service</dt>
                    <dd className="text-right font-medium text-white">
                      {service?.serviceName}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-white/45">Date</dt>
                    <dd className="text-right text-white/75">
                      {formatDate(date)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-white/45">Time</dt>
                    <dd className="text-right text-white/75">{time}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-white/45">Price</dt>
                    <dd className="text-right font-semibold text-gold">
                      {service ? formatCurrency(service.price) : "—"}
                    </dd>
                  </div>
                </dl>

                <div className="mt-5">
                  <label
                    htmlFor="booking-message"
                    className="mb-1.5 flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.16em] text-white/50"
                  >
                    <UserIcon className="h-3.5 w-3.5 text-gold" />
                    Note for the salon{" "}
                    <span className="normal-case text-white/25">(optional)</span>
                  </label>
                  <textarea
                    id="booking-message"
                    rows={3}
                    maxLength={500}
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    placeholder="Anything the stylist should know?"
                    className="w-full resize-none rounded-lg border border-white/10 bg-black/30 px-4 py-3 text-[13px] text-white outline-none transition placeholder:text-white/30 focus:border-gold/60"
                  />
                </div>
              </div>
            )}

            <div className="mt-7 flex items-center justify-between border-t border-white/[0.07] pt-5">
              <button
                type="button"
                onClick={back}
                disabled={step === 1}
                className="flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2.5 text-[11px] font-medium text-white/65 transition hover:border-white/30 hover:text-white disabled:opacity-30"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Back
              </button>

              {step < 3 ? (
                <button
                  type="button"
                  onClick={next}
                  disabled={!canContinue}
                  className="flex items-center gap-1.5 rounded-full bg-gold px-6 py-2.5 text-[11px] font-semibold text-[#241705] transition hover:bg-gold-soft disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Continue
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={submit}
                  disabled={!canContinue || submitting}
                  className="flex items-center gap-1.5 rounded-full bg-gold px-6 py-2.5 text-[11px] font-semibold text-[#241705] transition hover:bg-gold-soft disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {submitting ? (
                    <>
                      <Spinner className="h-3.5 w-3.5" />
                      Booking...
                    </>
                  ) : (
                    <>
                      Request Booking
                      <ArrowRight className="h-3.5 w-3.5" />
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-panel">
              {service && (
                <div className="relative h-36">
                  <Image
                    src={service.image}
                    alt={service.serviceName}
                    fill
                    sizes="320px"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-panel to-transparent" />
                </div>
              )}

              <div className="p-5">
                <p className="text-[9px] font-medium uppercase tracking-[0.22em] text-gold">
                  Booking Summary
                </p>
                <h3 className="mt-2 text-base font-semibold text-white">
                  {service?.serviceName ?? "Choose a service"}
                </h3>
                <p className="mt-1 flex items-center gap-1.5 text-[11px] text-white/45">
                  <ClockIcon className="h-3.5 w-3.5" />
                  {service ? `${formatDuration(service.duration)} session` : "—"}
                </p>

                <dl className="mt-4 space-y-2.5 border-t border-white/[0.07] pt-4 text-[11px]">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-white/45">Date</dt>
                    <dd className="text-right text-white/75">
                      {date ? formatDate(date) : "Not selected"}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-white/45">Time</dt>
                    <dd className="text-right text-white/75">
                      {time || "Not selected"}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-white/45">Service Fee</dt>
                    <dd className="text-right text-white/75">
                      {service ? formatCurrency(service.price) : "—"}
                    </dd>
                  </div>
                </dl>

                <div className="mt-4 flex items-center justify-between border-t border-white/[0.07] pt-4">
                  <span className="text-[12px] font-medium text-white">Total</span>
                  <span className="text-lg font-semibold text-gold">
                    {service ? formatCurrency(service.price) : "—"}
                  </span>
                </div>

                <p className="mt-4 flex items-start gap-2 rounded-lg bg-gold/[0.06] p-3 text-[10px] leading-4 text-white/45">
                  <SparkleIcon className="mt-0.5 h-3 w-3 shrink-0 text-gold" />
                  No payment is taken now. Your card is only charged after the
                  salon confirms the appointment.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
