"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, CheckIcon, MailIcon } from "./icons";

const inputClass =
  "h-11 w-full rounded-lg border border-white/10 bg-black/30 px-4 text-[13px] text-white outline-none transition placeholder:text-white/30 focus:border-gold/60";

export default function ContactForm() {
  const [sent, setSent] = useState(false);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSent(true);
  };

  if (sent) {
    return (
      <div className="flex h-full min-h-[360px] flex-col items-center justify-center rounded-2xl border border-white/[0.07] bg-panel p-8 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gold/15 text-gold">
          <CheckIcon className="h-7 w-7" />
        </span>
        <h2 className="mt-4 text-lg font-semibold text-white">
          Message Sent!
        </h2>
        <p className="mt-1.5 max-w-xs text-[12px] leading-6 text-white/50">
          Thanks for reaching out. Our team will get back to you within one
          business day.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="mt-6 inline-flex items-center gap-2 rounded-full border border-gold/50 px-5 py-2.5 text-[11px] font-medium text-gold transition hover:bg-gold hover:text-[#140a02]"
        >
          Send Another Message
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-white/[0.07] bg-panel p-6 sm:p-7">
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold/10 text-gold">
        <MailIcon className="h-4 w-4" />
      </span>
      <h2 className="mt-4 text-lg font-semibold text-white">
        Send Us a Message
      </h2>
      <p className="mt-1 text-[12px] text-white/45">
        Have a question about a service or your booking? Write to us.
      </p>

      <form onSubmit={submit} className="mt-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="contact-name"
              className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.15em] text-white/50"
            >
              Your Name
            </label>
            <input
              id="contact-name"
              required
              placeholder="Your name"
              className={inputClass}
            />
          </div>
          <div>
            <label
              htmlFor="contact-email"
              className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.15em] text-white/50"
            >
              Your Email
            </label>
            <input
              id="contact-email"
              type="email"
              required
              placeholder="you@example.com"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="contact-subject"
            className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.15em] text-white/50"
          >
            Subject
          </label>
          <input
            id="contact-subject"
            placeholder="How can we help?"
            className={inputClass}
          />
        </div>

        <div>
          <label
            htmlFor="contact-message"
            className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.15em] text-white/50"
          >
            Your Message
          </label>
          <textarea
            id="contact-message"
            required
            rows={5}
            placeholder="Write your message..."
            className="w-full resize-none rounded-lg border border-white/10 bg-black/30 px-4 py-3 text-[13px] text-white outline-none transition placeholder:text-white/30 focus:border-gold/60"
          />
        </div>

        <button
          type="submit"
          className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-gold text-[12px] font-semibold text-[#241705] transition hover:bg-gold-soft"
        >
          Send Message
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
