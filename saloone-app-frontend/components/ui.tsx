import type { ComponentType, ReactNode } from "react";
import { appointmentTone, paymentTone, titleCase } from "@/lib/format";

export function Spinner({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={`inline-block animate-spin rounded-full border-2 border-current border-t-transparent ${className}`}
    />
  );
}

export function PageLoader({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-[#e8dfd1] bg-white px-6 py-20">
      <Spinner className="h-6 w-6 text-[#a9761c]" />
      <p className="text-[11px] text-[#8a7b6a]">{label}</p>
    </div>
  );
}

export function ErrorPanel({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="rounded-xl border border-rose-200 bg-rose-50 px-5 py-8 text-center">
      <p className="text-[12px] font-medium text-rose-700">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 rounded-full border border-rose-300 px-4 py-1.5 text-[10px] font-semibold text-rose-700 transition hover:bg-rose-100"
        >
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  message,
  action,
}: {
  title: string;
  message: string;
  action?: ReactNode;
}) {
  return (
    <div className="px-6 py-14 text-center">
      <p className="text-[12px] font-medium text-[#3b2a4d]">{title}</p>
      <p className="mx-auto mt-1 max-w-sm text-[10px] leading-5 text-[#a3947f]">
        {message}
      </p>
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}

export function StatCard({
  label,
  value,
  icon: Icon,
  tone,
  hint,
}: {
  label: string;
  value: string | number;
  icon: ComponentType<{ className?: string }>;
  tone: string;
  hint?: string;
}) {
  return (
    <div className="rounded-xl border border-[#e8dfd1] bg-white p-4 shadow-[0_1px_2px_rgba(36,26,46,0.04)]">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[11px] font-medium text-[#8a7b6a]">
            {label}
          </p>
          <p className="mt-1 truncate text-2xl font-semibold text-[#241a2e]">
            {value}
          </p>
          {hint && <p className="mt-1 truncate text-[9px] text-[#a3947f]">{hint}</p>}
        </div>
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${tone}`}
        >
          <Icon className="h-4 w-4" />
        </span>
      </div>
    </div>
  );
}

export function SectionCard({
  title,
  subtitle,
  action,
  children,
  id,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  id?: string;
}) {
  return (
    <section
      id={id}
      className="scroll-mt-24 overflow-hidden rounded-xl border border-[#e8dfd1] bg-white"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eee6d9] px-5 py-4">
        <div>
          <h2 className="text-[14px] font-semibold text-[#241a2e]">{title}</h2>
          {subtitle && (
            <p className="mt-0.5 text-[10px] text-[#a3947f]">{subtitle}</p>
          )}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-[9px] font-semibold capitalize ${
        appointmentTone[status] ?? "border-slate-200 bg-slate-50 text-slate-600"
      }`}
    >
      {titleCase(status)}
    </span>
  );
}

export function PaymentBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-[9px] font-semibold capitalize ${
        paymentTone[status] ?? "border-slate-200 bg-slate-50 text-slate-600"
      }`}
    >
      {titleCase(status)}
    </span>
  );
}
