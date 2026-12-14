import Image from "next/image";
import Link from "next/link";
import { ArrowRight, LogoMark } from "@/components/icons";
import { unsplash } from "@/lib/data";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#08040f]">
      <Image
        src={unsplash("1560066984-138dadb4c035", 1600)}
        alt="SalonBook salon interior"
        fill
        sizes="100vw"
        className="object-cover opacity-25"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#08040f]/80 via-[#0b0514]/90 to-[#08040f]" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-700/25 blur-[130px]" />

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

      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 py-14 text-center">
        <p className="font-display text-[92px] font-bold leading-none tracking-tight text-gold sm:text-[130px]">
          404
        </p>
        <p className="mt-1 font-script text-3xl text-gold-soft">Oops!</p>
        <h1 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">
          Page Not Found
        </h1>
        <p className="mt-3 max-w-sm text-[13px] leading-6 text-white/55">
          The page you are looking for doesn&apos;t exist or has been moved.
          Let&apos;s get you back to something beautiful.
        </p>

        <Link
          href="/"
          className="mt-7 inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-[12px] font-semibold text-[#241705] transition hover:bg-gold-soft"
        >
          Go Back Home
          <ArrowRight className="h-4 w-4" />
        </Link>
      </main>

      <footer className="relative z-10 border-t border-white/[0.06] py-4">
        <p className="container-page text-center text-[10px] text-white/30">
          © 2026 SalonBook. All rights reserved. · Define Your Beauty ♥
        </p>
      </footer>
    </div>
  );
}
