import type { Metadata } from "next";
import Image from "next/image";
import ContactForm from "@/components/contact-form";
import {
  ClockIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
} from "@/components/icons";
import PageHero from "@/components/page-hero";
import PageShell from "@/components/page-shell";
import { salonInfo, unsplash } from "@/lib/data";

export const metadata: Metadata = {
  title: "Contact Us — SalonBook",
  description:
    "Get in touch with SalonBook. Call, email or visit our salon in Sonagazi, Feni.",
};

const details = [
  {
    icon: PhoneIcon,
    label: "Phone",
    value: salonInfo.phone,
    href: salonInfo.phoneHref,
  },
  {
    icon: MailIcon,
    label: "Email",
    value: salonInfo.email,
    href: `mailto:${salonInfo.email}`,
  },
  {
    icon: MapPinIcon,
    label: "Location",
    value: salonInfo.location,
  },
  {
    icon: ClockIcon,
    label: "Opening Hours",
    value: salonInfo.hours,
  },
];

export default function ContactPage() {
  return (
    <PageShell>
      <PageHero
        eyebrow="Contact"
        title="Get In Touch"
        subtitle="We would love to hear from you. Reach out for bookings, questions or feedback."
      />

      <section className="bg-[#08040f] py-10 md:py-14">
        <div className="container-page">
          <div className="grid gap-5 lg:grid-cols-[0.95fr_1.05fr]">
            <div className="relative isolate min-h-[460px] overflow-hidden rounded-2xl border border-white/[0.08]">
              <Image
                src={unsplash("1560066984-138dadb4c035", 1200)}
                alt="SalonBook interior with styling chairs and warm lighting"
                fill
                sizes="(min-width: 1024px) 560px, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#08040f] via-[#08040f]/85 to-[#08040f]/25" />
              <div className="absolute -left-10 top-10 h-40 w-40 rounded-full bg-purple-600/25 blur-3xl" />

              <div className="relative flex h-full flex-col p-6 sm:p-8">
                <p className="font-script text-3xl leading-none text-gold-soft">
                  Visit Our Salon
                </p>
                <h2 className="mt-2 max-w-xs text-2xl font-semibold leading-tight text-white">
                  We are always happy to help.
                </h2>
                <p className="mt-2 max-w-xs text-[12px] leading-6 text-white/55">
                  Walk in for a consultation or reach us through any of the
                  channels below.
                </p>

                <ul className="mt-auto space-y-2.5 pt-8">
                  {details.map(({ icon: Icon, label, value, href }) => (
                    <li
                      key={label}
                      className="flex items-start gap-3 rounded-xl border border-white/10 bg-black/25 p-3 backdrop-blur"
                    >
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold/12 text-gold">
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[9px] uppercase tracking-[0.18em] text-white/40">
                          {label}
                        </p>
                        {href ? (
                          <a
                            href={href}
                            className="mt-0.5 block truncate text-[12px] text-white/80 transition hover:text-gold"
                          >
                            {value}
                          </a>
                        ) : (
                          <p className="mt-0.5 text-[12px] text-white/80">
                            {value}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <ContactForm />
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {[
              {
                title: "Quick Response",
                text: "We reply to every message within one business day.",
              },
              {
                title: "Easy Rescheduling",
                text: "Need to change your slot? Call us and we will sort it out.",
              },
              {
                title: "Group Bookings",
                text: "Planning for a wedding or event? Ask about our group packages.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-white/[0.07] bg-panel p-4"
              >
                <h3 className="text-[12px] font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-[11px] leading-5 text-white/45">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PageShell>
  );
}
