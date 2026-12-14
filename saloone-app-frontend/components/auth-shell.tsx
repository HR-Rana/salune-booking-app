import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { LogoMark, SparkleIcon } from "./icons";

type AuthShellProps = {
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  panelTitle: string;
  panelText: string;
  script: string;
  children: ReactNode;
  footer: ReactNode;
};

export default function AuthShell({
  title,
  subtitle,
  image,
  imageAlt,
  panelTitle,
  panelText,
  script,
  children,
  footer,
}: AuthShellProps) {
  return (
    <main className="grid min-h-screen lg:grid-cols-[0.95fr_1.05fr]">
      <div className="relative isolate hidden overflow-hidden lg:block">
        <Image
          src={image}
          alt={imageAlt}
          fill
          sizes="50vw"
          preload
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#08040f] via-[#140a20]/70 to-[#08040f]/35" />
        <div className="absolute inset-0 bg-purple-900/15" />

        <div className="relative flex h-full flex-col p-9">
          <Link href="/" className="flex items-center gap-2.5">
            <LogoMark className="h-9 w-9 text-gold" />
            <span className="font-display text-[24px] font-semibold tracking-tight text-gold-soft">
              SalonBook
            </span>
          </Link>

          <div className="mt-auto">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-black/25 px-3 py-1 text-[9px] font-medium uppercase tracking-[0.2em] text-gold backdrop-blur">
              <SparkleIcon className="h-3 w-3" />
              Premium Salon
            </span>
            <h2 className="mt-4 max-w-sm text-3xl font-semibold leading-tight text-white">
              {panelTitle}
            </h2>
            <p className="mt-2 max-w-xs text-[12px] leading-6 text-white/60">
              {panelText}
            </p>
            <p className="mt-5 font-script text-4xl leading-none text-gold">
              {script}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col bg-[#08040f] px-5 py-6 sm:px-10">
        <div className="flex items-center justify-between lg:justify-end">
          <Link href="/" className="flex items-center gap-2 lg:hidden">
            <LogoMark className="h-8 w-8 text-gold" />
            <span className="font-display text-[22px] font-semibold text-gold-soft">
              SalonBook
            </span>
          </Link>
          <Link
            href="/"
            className="text-[11px] text-white/45 transition hover:text-gold"
          >
            ← Back to Home
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center py-9">
          <div className="w-full max-w-[370px]">
            <h1 className="text-[26px] font-semibold tracking-tight text-white">
              {title}
            </h1>
            <p className="mt-1.5 text-[12px] text-white/50">{subtitle}</p>

            <div className="mt-7">{children}</div>

            <div className="mt-6 border-t border-white/[0.07] pt-5 text-center text-[11px] text-white/50">
              {footer}
            </div>
          </div>
        </div>

        <p className="text-center text-[10px] text-white/25">
          © 2026 SalonBook. All rights reserved.
        </p>
      </div>
    </main>
  );
}
