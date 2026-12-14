"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api, errorMessage } from "@/lib/api";
import type { Service } from "@/lib/types";
import { ArrowRight } from "./icons";
import SectionHeading from "./section-heading";
import ServiceCard from "./service-card";

export default function FeaturedServices() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const list = await api.services.list({ sort: "newest" });
      setServices(list.slice(0, 6));
    } catch (loadError) {
      setError(errorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <section id="services" className="bg-[#0a0512] py-14 md:py-16">
      <div className="container-page">
        <SectionHeading
          title="Featured Salon Services"
          subtitle="Explore our most popular services"
          action={
            <Link
              href="/services"
              className="inline-flex items-center gap-2 rounded-full border border-gold/50 px-4 py-2 text-[11px] font-medium text-gold transition hover:bg-gold hover:text-[#140a02]"
            >
              View All Services
              <ArrowRight className="h-3 w-3" />
            </Link>
          }
        />

        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-80 animate-pulse rounded-2xl border border-white/[0.05] bg-panel"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-rose-500/25 bg-[#140a20] px-6 py-12 text-center">
            <p className="text-sm font-medium text-white">{error}</p>
            <button
              type="button"
              onClick={load}
              className="mt-4 rounded-full border border-gold/50 px-5 py-2 text-[11px] font-medium text-gold"
            >
              Try again
            </button>
          </div>
        ) : services.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.07] bg-panel px-6 py-12 text-center text-[12px] text-white/50">
            New services are being prepared. Please check back soon.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
            {services.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
