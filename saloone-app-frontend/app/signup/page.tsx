"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import AuthShell from "@/components/auth-shell";
import {
  CheckIcon,
  GoogleIcon,
  LockIcon,
  MailIcon,
  UploadIcon,
  UserIcon,
} from "@/components/icons";
import { Spinner } from "@/components/ui";
import { api, errorMessage } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { unsplash } from "@/lib/data";

const inputClass =
  "h-11 w-full rounded-lg border border-white/10 bg-black/30 pl-10 pr-4 text-[13px] text-white outline-none transition placeholder:text-white/30 focus:border-gold/60";

const rules = [
  { label: "Min. 8 characters", test: (value: string) => value.length >= 8 },
  { label: "1 uppercase letter", test: (value: string) => /[A-Z]/.test(value) },
  { label: "1 lowercase letter", test: (value: string) => /[a-z]/.test(value) },
  { label: "1 number", test: (value: string) => /\d/.test(value) },
];

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [avatar, setAvatar] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    if (!rules.every((rule) => rule.test(password))) {
      toast.error("Please choose a password that meets all the requirements.");
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      if (error) {
        toast.error(
          error.message ||
            "We could not create your account. The email may already be in use.",
        );
        return;
      }

      if (avatar) {
        try {
          const uploaded = await api.uploads.image(avatar, "profiles");
          await api.users.updateMe({ image: uploaded.url });
          await authClient.updateUser({ image: uploaded.url });
        } catch (uploadError) {
          toast.warning(
            `Account created, but the photo could not be uploaded: ${errorMessage(
              uploadError,
            )}`,
          );
        }
      }

      toast.success("Welcome to SalonBook! Your customer account is ready.");
      router.replace("/dashboard");
      router.refresh();
    } catch {
      toast.error("Could not create your account right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const google = async () => {
    if (googleLoading) return;
    setGoogleLoading(true);
    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/dashboard",
        errorCallbackURL: "/signup",
      });
      if (error) {
        toast.error(
          "Google sign-up is not available right now. Please create an account with your email.",
        );
        setGoogleLoading(false);
      }
    } catch {
      toast.error("Google sign-up could not be started. Please try again.");
      setGoogleLoading(false);
    }
  };

  return (
    <AuthShell
      title="Create Account"
      subtitle="Get started with your SalonBook account."
      image={unsplash("1524504388940-b1c1722653e1", 1200)}
      imageAlt="Woman with glowing skin and elegant styling"
      panelTitle="Join the SalonBook Family"
      panelText="Book appointments, save favourites and manage your profile — all in one place."
      script="Be Your Best Self"
      footer={
        <>
          Already have an account?{" "}
          <Link href="/signin" className="font-medium text-gold hover:underline">
            Sign In
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-3.5">
        <div>
          <label
            htmlFor="name"
            className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.15em] text-white/50"
          >
            Full Name
          </label>
          <div className="relative">
            <UserIcon className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
            <input
              id="name"
              required
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Enter your full name"
              className={inputClass}
            />
          </div>
        </div>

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
              placeholder="Enter your email"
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
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Create a password"
              className={inputClass}
            />
          </div>

          <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1">
            {rules.map((rule) => {
              const passed = rule.test(password);
              return (
                <li
                  key={rule.label}
                  className={`flex items-center gap-1.5 text-[9px] ${
                    passed ? "text-emerald-400" : "text-white/35"
                  }`}
                >
                  <span
                    className={`flex h-3 w-3 items-center justify-center rounded-full ${
                      passed ? "bg-emerald-500/20" : "bg-white/[0.06]"
                    }`}
                  >
                    <CheckIcon className="h-2 w-2" />
                  </span>
                  {rule.label}
                </li>
              );
            })}
          </ul>
        </div>

        <div>
          <span className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.15em] text-white/50">
            Profile Image{" "}
            <span className="normal-case text-white/30">(optional)</span>
          </span>
          <label
            htmlFor="avatar"
            className="flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-white/15 bg-black/20 px-4 py-3 transition hover:border-gold/40"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/[0.05] text-gold">
              <UploadIcon className="h-4 w-4" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[11px] text-white/70">
                {avatar?.name || "Choose an image"}
              </span>
              <span className="block text-[9px] text-white/30">
                PNG, JPG or WebP, up to 5MB
              </span>
            </span>
            <input
              id="avatar"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="sr-only"
              onChange={(event) => setAvatar(event.target.files?.[0] ?? null)}
            />
          </label>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="mt-1 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-gold text-[12px] font-semibold text-[#241705] transition hover:bg-gold-soft disabled:opacity-60"
        >
          {submitting && <Spinner className="h-4 w-4" />}
          {submitting ? "Creating account..." : "Sign Up"}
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
          By signing up you agree to our salon booking terms. Public sign-up
          creates a customer account only.
        </p>
      </form>
    </AuthShell>
  );
}
