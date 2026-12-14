import Link from "next/link";
import { ArrowRight, CheckIcon, CloseIcon, LogoMark } from "./icons";

type PaymentStatusProps = {
  status: "success" | "cancel";
  title: string;
  message: string;
  actionLabel: string;
  actionHref: string;
};

const confetti = [
  { left: "12%", top: "28%", color: "bg-gold", delay: "0s" },
  { left: "22%", top: "56%", color: "bg-purple-400", delay: "0.2s" },
  { left: "78%", top: "32%", color: "bg-emerald-400", delay: "0.4s" },
  { left: "86%", top: "62%", color: "bg-rose-400", delay: "0.1s" },
  { left: "16%", top: "72%", color: "bg-sky-400", delay: "0.3s" },
  { left: "70%", top: "18%", color: "bg-gold", delay: "0.5s" },
];

export default function PaymentStatus({
  status,
  title,
  message,
  actionLabel,
  actionHref,
}: PaymentStatusProps) {
  const success = status === "success";

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#08040f]">
      <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-purple-700/25 blur-[120px]" />
      <div className="pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-gold/[0.08] blur-[120px]" />

      {success && (
        <div className="pointer-events-none absolute inset-0 hidden sm:block">
          {confetti.map((piece, index) => (
            <span
              key={index}
              className={`absolute h-1.5 w-1.5 rounded-full opacity-70 ${piece.color}`}
              style={{ left: piece.left, top: piece.top, animationDelay: piece.delay }}
            />
          ))}
        </div>
      )}

      <header className="relative z-10">
        <div className="container-page flex h-[74px] items-center">
          <Link href="/" className="flex items-center gap-2.5">
            <LogoMark className="h-9 w-9 text-gold" />
            <span className="font-display text-[24px] font-semibold tracking-tight text-gold-soft">
              SalonBook
            </span>
          </Link>
        </div>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-5 py-10">
        <div className="w-full max-w-md text-center">
          <span
            className={`relative mx-auto flex h-20 w-20 items-center justify-center rounded-full text-white ${
              success ? "bg-emerald-500" : "bg-rose-500"
            }`}
          >
            <span
              className={`absolute inset-0 -z-10 rounded-full blur-2xl ${
                success ? "bg-emerald-500/40" : "bg-rose-500/40"
              }`}
            />
            {success ? (
              <CheckIcon className="h-9 w-9" />
            ) : (
              <CloseIcon className="h-9 w-9" />
            )}
          </span>

          <h1 className="mt-7 text-2xl font-semibold text-white sm:text-[28px]">
            {title}
          </h1>
          <p className="mx-auto mt-2.5 max-w-sm text-[13px] leading-6 text-white/55">
            {message}
          </p>

          <Link
            href={actionHref}
            className={`mt-8 inline-flex items-center gap-2 rounded-full px-6 py-3 text-[12px] font-semibold transition ${
              success
                ? "bg-gold text-[#241705] hover:bg-gold-soft"
                : "border border-gold/60 text-gold hover:bg-gold hover:text-[#140a02]"
            }`}
          >
            {actionLabel}
            <ArrowRight className="h-4 w-4" />
          </Link>

          <p className="mt-6 text-[11px] text-white/35">
            Need help?{" "}
            <Link href="/contact" className="text-gold/80 hover:text-gold">
              Contact our team
            </Link>
          </p>
        </div>
      </main>

      <footer className="relative z-10 border-t border-white/[0.06] py-4">
        <p className="container-page text-center text-[10px] text-white/30">
          © 2026 SalonBook. All rights reserved. · Define Your Beauty ♥
        </p>
      </footer>
    </div>
  );
}
