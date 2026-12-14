"use client";

import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";
import type { auth } from "./auth";

export const authClient = createAuthClient({
  plugins: [inferAdditionalFields<typeof auth>()],
});

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: "customer" | "admin";
  isBlocked?: boolean;
  phone?: string | null;
};

/**
 * Exchanges the Better Auth session cookie for a short-lived JWT that the
 * Express API verifies against Better Auth's JWKS endpoint.
 */
export async function getAuthToken(): Promise<string | null> {
  try {
    const response = await fetch("/api/auth/token", {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });
    if (!response.ok) return null;
    const body = (await response.json()) as { token?: string };
    return body.token ?? null;
  } catch {
    return null;
  }
}
