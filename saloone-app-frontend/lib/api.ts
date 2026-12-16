import { getAuthToken } from "./auth-client";
import type {
  AdminStats,
  AdminUser,
  Appointment,
  CustomerStats,
  Profile,
  Service,
  ServiceInput,
  SlotAvailability,
  Transaction,
} from "./types";

const PRODUCTION_API_FALLBACK = "https://saloone-app-backend.vercel.app";

function resolveApiUrl(): string {
  const configured = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");
  const isLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(configured);
  // `NEXT_PUBLIC_*` is inlined at build time. If the deployed HTTPS client was
  // built with a localhost API URL, use the deployed API instead of calling
  // localhost from a production page.
  if (typeof window !== "undefined" && window.location.protocol === "https:" && (!configured || isLocal)) {
    return PRODUCTION_API_FALLBACK;
  }
  return configured || "http://localhost:5000";
}

export class ApiError extends Error {
  status: number;
  details?: Record<string, string>;

  constructor(
    message: string,
    status: number,
    details?: Record<string, string>,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

type Envelope<T> = {
  success: boolean;
  message?: string;
  data?: T;
  count?: number;
  details?: Record<string, string>;
};

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  auth?: boolean;
  signal?: AbortSignal;
  /** Skip JSON encoding, used for multipart uploads. */
  rawBody?: BodyInit;
};

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = {};
  let body = options.rawBody;

  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(options.body);
  }

  if (options.auth) {
    const token = await getAuthToken();
    if (!token) {
      throw new ApiError("Please sign in to continue.", 401);
    }
    headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${resolveApiUrl()}/api${path}`, {
      method: options.method ?? "GET",
      headers,
      body,
      cache: "no-store",
      signal: options.signal ?? AbortSignal.timeout(15000),
    });
  } catch {
    throw new ApiError(
      "Cannot reach the SalonBook API. Check your connection and try again.",
      0,
    );
  }

  let payload: Envelope<T> | null = null;
  try {
    payload = (await response.json()) as Envelope<T>;
  } catch {
    payload = null;
  }

  if (!response.ok || payload?.success === false) {
    throw new ApiError(
      payload?.message || "Something went wrong. Please try again.",
      response.status,
      payload?.details,
    );
  }

  return (payload?.data as T) ?? (undefined as T);
}

export const api = {
  services: {
    list(params?: {
      search?: string;
      category?: string;
      sort?: "newest" | "price_asc" | "price_desc" | "name_asc";
      all?: boolean;
      status?: "active" | "inactive";
    }) {
      const query = new URLSearchParams();
      if (params?.search) query.set("search", params.search);
      if (params?.category && params.category !== "All Categories") {
        query.set("category", params.category);
      }
      if (params?.sort) query.set("sort", params.sort);
      if (params?.all) query.set("all", "true");
      if (params?.status) query.set("status", params.status);
      const suffix = query.toString() ? `?${query}` : "";
      return request<Service[]>(`/services${suffix}`, {
        auth: Boolean(params?.all),
      });
    },
    get(id: string) {
      return request<Service>(`/services/${encodeURIComponent(id)}`, {
        auth: true,
      });
    },
    create(input: ServiceInput) {
      return request<Service>("/services", {
        method: "POST",
        body: input,
        auth: true,
      });
    },
    update(id: string, input: Partial<ServiceInput>) {
      return request<Service>(`/services/${encodeURIComponent(id)}`, {
        method: "PUT",
        body: input,
        auth: true,
      });
    },
    setStatus(id: string, status: ServiceInput["status"]) {
      return request<Service>(`/services/${encodeURIComponent(id)}/status`, {
        method: "PATCH",
        body: { status },
        auth: true,
      });
    },
    remove(id: string) {
      return request<null>(`/services/${encodeURIComponent(id)}`, {
        method: "DELETE",
        auth: true,
      });
    },
  },

  appointments: {
    mine() {
      return request<Appointment[]>("/appointments/mine", { auth: true });
    },
    list(params?: {
      status?: string;
      paymentStatus?: string;
      search?: string;
    }) {
      const query = new URLSearchParams();
      if (params?.status && params.status !== "all") {
        query.set("status", params.status);
      }
      if (params?.paymentStatus && params.paymentStatus !== "all") {
        query.set("paymentStatus", params.paymentStatus);
      }
      if (params?.search) query.set("search", params.search);
      const suffix = query.toString() ? `?${query}` : "";
      return request<Appointment[]>(`/appointments${suffix}`, { auth: true });
    },
    slots(date: string) {
      return request<SlotAvailability>(
        `/appointments/slots?date=${encodeURIComponent(date)}`,
      );
    },
    create(input: {
      serviceId: string;
      appointmentDate: string;
      timeSlot: string;
      message?: string;
    }) {
      return request<Appointment>("/appointments", {
        method: "POST",
        body: input,
        auth: true,
      });
    },
    cancel(id: string) {
      return request<Appointment>(
        `/appointments/${encodeURIComponent(id)}/cancel`,
        { method: "PATCH", auth: true },
      );
    },
    setStatus(id: string, status: "confirmed" | "cancelled") {
      return request<Appointment>(
        `/appointments/${encodeURIComponent(id)}/status`,
        { method: "PATCH", body: { status }, auth: true },
      );
    },
  },

  users: {
    me() {
      return request<Profile>("/users/me", { auth: true });
    },
    updateMe(input: { name?: string; phone?: string; image?: string }) {
      return request<Profile>("/users/me", {
        method: "PATCH",
        body: input,
        auth: true,
      });
    },
    list(params?: { search?: string; blocked?: boolean }) {
      const query = new URLSearchParams();
      if (params?.search) query.set("search", params.search);
      if (params?.blocked) query.set("blocked", "true");
      const suffix = query.toString() ? `?${query}` : "";
      return request<AdminUser[]>(`/users${suffix}`, { auth: true });
    },
    setBlocked(id: string, isBlocked: boolean) {
      return request<AdminUser>(`/users/${encodeURIComponent(id)}/block`, {
        method: "PATCH",
        body: { isBlocked },
        auth: true,
      });
    },
  },

  transactions: {
    mine() {
      return request<Transaction[]>("/transactions/mine", { auth: true });
    },
    list(params?: { status?: string; search?: string }) {
      const query = new URLSearchParams();
      if (params?.status && params.status !== "all") {
        query.set("status", params.status);
      }
      if (params?.search) query.set("search", params.search);
      const suffix = query.toString() ? `?${query}` : "";
      return request<Transaction[]>(`/transactions${suffix}`, { auth: true });
    },
  },

  stats: {
    customer() {
      return request<CustomerStats>("/stats/customer", { auth: true });
    },
    admin() {
      return request<AdminStats>("/stats/admin", { auth: true });
    },
  },

  payments: {
    checkout(appointmentId: string) {
      return request<{ url: string; sessionId: string }>(
        "/payments/checkout",
        { method: "POST", body: { appointmentId }, auth: true },
      );
    },
    status(sessionId: string) {
      return request<{
        paid: boolean;
        pending: boolean;
        transaction: Transaction | null;
      }>(`/payments/status/${encodeURIComponent(sessionId)}`, { auth: true });
    },
  },

  uploads: {
    async image(file: File, folder: "services" | "profiles") {
      const form = new FormData();
      form.append("image", file);
      form.append("folder", folder);
      return request<{ url: string; publicId: string }>("/uploads", {
        method: "POST",
        rawBody: form,
        auth: true,
      });
    },
  },
};

/** Human-readable message from any thrown value. */
export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
}
