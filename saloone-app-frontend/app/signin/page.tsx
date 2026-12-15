"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import AuthShell from "@/components/auth-shell";
import { GoogleIcon, LockIcon, MailIcon } from "@/components/icons";
import { Spinner } from "@/components/ui";
import { authClient } from "@/lib/auth-client";
import { unsplash } from "@/lib/data";

const inputClass =
  "h-11 w-full rounded-lg border border-white/10 bg-black/30 pl-10 pr-4 text-[13px] text-white outline-none transition placeholder:text-white/30 focus:border-gold/60";

function safeRedirect(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const complete = async (redirect: string | null) => {
    const session = await authClient.getSession();
    const user = session.data?.user;

    if (user?.isBlocked) {
      await authClient.signOut();
      toast.error(
        "Your account has been blocked. Please contact the salon administrator.",
      );
      return;
    }

    const fallback = user?.role === "admin" ? "/admin" : "/dashboard";
    router.replace(safeRedirect(redirect) || fallback);
    router.refresh();
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    try {
      const { error } = await authClient.signIn.email({
        email: email.trim(),
        password,
        rememberMe: true,
      });

      if (error) {
        toast.error(
          error.message ||
            "Sign in failed. Check your email and password and try again.",
        );
        return;
      }

      toast.success("Welcome back!");
      const params = new URLSearchParams(window.location.search);
      await complete(params.get("redirect"));
    } catch {
      toast.error("Could not sign in right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const google = async () => {
    if (googleLoading) return;
    setGoogleLoading(true);
    try {
      const params = new URLSearchParams(window.location.search);
      const redirect = safeRedirect(params.get("redirect")) || "/dashboard";
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: redirect,
        errorCallbackURL: "/signin",
      });
      if (error) {
        toast.error(
          "Google sign-in is not available right now. Please sign in with your email and password.",
        );
        setGoogleLoading(false);
      }
    } catch {
      toast.error("Google sign-in could not be started. Please try again.");
      setGoogleLoading(false);
    }
  };

  return (
    <AuthShell
      title="Welcome Back!"
      subtitle="Sign in to continue booking your appointments."
      image={unsplash("1507003211169-0a1dd7228f2d", 1200)}
      imageAlt="Well-dressed gentleman ready for a salon appointment"
      panelTitle="Welcome Back"
      panelText="Sign in to manage your bookings, track appointments and unlock member offers."
      script="Stay Gorgeous"
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="font-medium text-gold hover:underline">
            Sign Up
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.15em] text-white/50"
          >
            Email Address
          </label>
          <div className="relative">
            <MailIcon className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.15em] text-white/50"
          >
            Password
          </label>
          <div className="relative">
            <LockIcon className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
            <input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              className={inputClass}
            />
          </div>
        </div>

        <div className="flex items-center justify-end text-[11px]">
          <Link
            href="/contact"
            className="font-medium text-gold transition hover:text-gold-soft"
          >
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-gold text-[12px] font-semibold text-[#241705] transition hover:bg-gold-soft disabled:opacity-60"
        >
          {submitting && <Spinner className="h-4 w-4" />}
          {submitting ? "Signing in..." : "Sign In"}
        </button>

        <div className="flex items-center gap-3 py-1">
          <span className="h-px flex-1 bg-white/10" />
          <span className="text-[10px] text-white/35">or continue with</span>
          <span className="h-px flex-1 bg-white/10" />
        </div>

        <button
          type="button"
          onClick={google}
          disabled={googleLoading}
          className="flex h-11 w-full items-center justify-center gap-2.5 rounded-full border border-white/12 bg-white/[0.03] text-[12px] font-medium text-white/80 transition hover:border-white/25 hover:bg-white/[0.06] disabled:opacity-60"
        >
          {googleLoading ? (
            <Spinner className="h-4 w-4" />
          ) : (
            <GoogleIcon className="h-4 w-4" />
          )}
          {googleLoading ? "Redirecting..." : "Continue with Google"}
        </button>

        <p className="text-center text-[10px] leading-4 text-white/30">
          Administrator accounts are granted by the salon owner — public sign-up
          always creates a customer account.
        </p>
      </form>
    </AuthShell>
  );
}
