import Image from "next/image";
import Link from "next/link";
import { services, unsplash } from "@/lib/data";
import { ArrowRight, CheckIcon, SparkleIcon, StarIcon } from "./icons";

const points = [
  "Certified stylists and beauty therapists",
  "Premium, skin-friendly salon products",
  "Clean, relaxing and hygienic space",
];

export default function AboutSection() {
  return (
    <section
      id="about"
      className="relative overflow-hidden border-y border-white/[0.06] bg-[#0a0512] py-14 md:py-16"
    >
      <div className="pointer-events-none absolute -right-24 top-10 h-64 w-64 rounded-full bg-purple-700/20 blur-[120px]" />

      <div className="container-page grid items-center gap-9 lg:grid-cols-2 lg:gap-14">
        <div className="relative">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/10">
            <Image
              src={unsplash("1560066984-138dadb4c035", 1100)}
              alt="Inside the SalonBook salon with styling chairs and warm lighting"
              fill
              sizes="(min-width: 1024px) 560px, 100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#08040f]/60 via-transparent to-transparent" />
          </div>

          <div className="absolute -bottom-5 left-5 flex items-center gap-3 rounded-xl border border-gold/25 bg-[#120a1e]/95 px-4 py-3 shadow-xl backdrop-blur sm:left-7">
            <span className="font-display text-3xl font-bold leading-none text-gold">
              10K+
            </span>
            <span className="text-[10px] leading-4 text-white/55">
              Happy
              <br />
              Customers
            </span>
            <span className="ml-2 flex gap-0.5 border-l border-white/10 pl-3 text-gold">
              {Array.from({ length: 5 }).map((_, index) => (
                <StarIcon key={index} className="h-3 w-3" />
              ))}
            </span>
          </div>
        </div>

        <div>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.24em] text-gold">
            <SparkleIcon className="h-3 w-3" />
            About SalonBook
          </span>
          <h2 className="mt-2.5 text-2xl font-semibold leading-tight tracking-tight text-white sm:text-[32px]">
            Where Style Meets
            <br />
            <span className="text-gold">Personal Care</span>
          </h2>
          <p className="mt-4 max-w-md text-[13px] leading-7 text-white/55">
            SalonBook brings premium salon services to your fingertips. From a
            quick trim to a full bridal transformation, our team focuses on the
            details so you leave feeling confident and refreshed.
          </p>

          <ul className="mt-5 space-y-2.5">
            {points.map((point) => (
              <li
                key={point}
                className="flex items-center gap-2.5 text-[12px] text-white/70"
              >
                <span className="flex h-4.5 w-4.5 items-center justify-center rounded-full bg-gold/15 text-gold">
                  <CheckIcon className="h-3 w-3" />
                </span>
                {point}
              </li>
            ))}
          </ul>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <Link
              href="/booking"
              className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-[11px] font-semibold text-[#241705] transition hover:bg-gold-soft"
            >
              Book Appointment
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/services"
              className="text-[11px] font-medium text-white/60 transition hover:text-gold"
            >
              Explore {services.length}+ Services →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
