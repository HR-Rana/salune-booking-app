"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { api, errorMessage } from "@/lib/api";
import { initials } from "@/lib/format";
import type { Profile } from "@/lib/types";
import { UploadIcon, UserIcon } from "./icons";
import { ErrorPanel, PageLoader, SectionCard, Spinner } from "./ui";

const inputClass =
  "h-11 w-full rounded-lg border border-[#e2d6c4] bg-white px-3.5 text-[12px] text-[#241a2e] outline-none transition placeholder:text-[#b3a48f] focus:border-[#b8862a] disabled:bg-[#f6f1e8] disabled:text-[#a3947f]";

export default function ProfileEditor({ role }: { role: "customer" | "admin" }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [image, setImage] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api.users.me();
      setProfile(data);
      setName(data.name || "");
      setPhone(data.phone || "");
      setImage(data.image || "");
    } catch (loadError) {
      setError(errorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const upload = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("The image must be 5 MB or smaller.");
      return;
    }

    setUploading(true);
    try {
      const result = await api.uploads.image(file, "profiles");
      setImage(result.url);
      toast.success("Image uploaded. Save to apply it.");
    } catch (uploadError) {
      toast.error(errorMessage(uploadError));
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;

    if (!name.trim()) {
      toast.error("Your name cannot be empty.");
      return;
    }

    setSaving(true);
    try {
      const updated = await api.users.updateMe({
        name: name.trim(),
        phone: phone.trim(),
        image: image.trim(),
      });
      setProfile(updated);
      await authClient.updateUser({
        name: updated.name,
        image: updated.image || null,
      });
      toast.success("Profile updated.");
    } catch (saveError) {
      toast.error(errorMessage(saveError));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader label="Loading your profile..." />;
  if (error) return <ErrorPanel message={error} onRetry={load} />;
  if (!profile) return null;

  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
      <SectionCard
        title="Profile Details"
        subtitle="Update the information the salon uses to reach you."
      >
        <form onSubmit={save} className="space-y-4 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="profile-name"
                className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.12em] text-[#8a7b6a]"
              >
                Full Name
              </label>
              <input
                id="profile-name"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                className={inputClass}
                placeholder="Your full name"
              />
            </div>

            <div>
              <label
                htmlFor="profile-email"
                className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.12em] text-[#8a7b6a]"
              >
                Email Address
              </label>
              <input
                id="profile-email"
                value={profile.email}
                disabled
                className={inputClass}
              />
              <p className="mt-1 text-[9px] text-[#a3947f]">
                Email is managed by your sign-in account.
              </p>
            </div>

            <div>
              <label
                htmlFor="profile-phone"
                className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.12em] text-[#8a7b6a]"
              >
                Phone Number
              </label>
              <input
                id="profile-phone"
                type="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                className={inputClass}
                placeholder="+880 17XX XXXXXX"
              />
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.12em] text-[#8a7b6a]">
              Profile Image
            </span>
            <div className="flex flex-wrap items-center gap-3">
              {image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={image}
                  alt={profile.name}
                  className="h-14 w-14 rounded-full border border-[#e2d6c4] object-cover"
                />
              ) : (
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#f1e9fb] text-[13px] font-semibold text-[#6d43a1]">
                  {initials(name) || "SB"}
                </span>
              )}

              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="inline-flex items-center gap-2 rounded-lg border border-[#e2d6c4] px-4 py-2 text-[10px] font-medium text-[#6b5a48] transition hover:border-[#b8862a] hover:text-[#a9761c] disabled:opacity-50"
              >
                {uploading ? (
                  <Spinner className="h-3.5 w-3.5" />
                ) : (
                  <UploadIcon className="h-3.5 w-3.5" />
                )}
                {uploading ? "Uploading..." : "Upload image"}
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="sr-only"
                onChange={(event) => upload(event.target.files?.[0])}
              />

              {image && (
                <button
                  type="button"
                  onClick={() => setImage("")}
                  className="text-[10px] font-medium text-[#b93b3b] hover:underline"
                >
                  Remove
                </button>
              )}
            </div>
            <p className="mt-1.5 text-[9px] text-[#a3947f]">
              PNG, JPG or WebP up to 5 MB. Uploaded securely to Cloudinary.
            </p>
          </div>

          <div className="flex justify-end border-t border-[#f3ece1] pt-4">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-[#a9761c] px-6 py-2.5 text-[11px] font-semibold text-white transition hover:bg-[#8f6215] disabled:opacity-50"
            >
              {saving && <Spinner className="h-3.5 w-3.5" />}
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </SectionCard>

      <SectionCard title="Account" subtitle="Your SalonBook membership.">
        <div className="p-5">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f6f1e8] text-[#a9761c]">
              <UserIcon className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[12px] font-semibold text-[#241a2e]">
                {profile.name}
              </p>
              <p className="truncate text-[10px] text-[#a3947f]">
                {profile.email}
              </p>
            </div>
          </div>

          <dl className="mt-4 space-y-2.5 border-t border-[#f3ece1] pt-4 text-[11px]">
            <div className="flex items-center justify-between">
              <dt className="text-[#8a7b6a]">Role</dt>
              <dd className="font-medium capitalize text-[#3b2a4d]">{role}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[#8a7b6a]">Status</dt>
              <dd
                className={`font-medium ${
                  profile.isBlocked ? "text-[#b93b3b]" : "text-[#16824a]"
                }`}
              >
                {profile.isBlocked ? "Blocked" : "Active"}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[#8a7b6a]">Phone</dt>
              <dd className="font-medium text-[#3b2a4d]">
                {profile.phone || "Not set"}
              </dd>
            </div>
          </dl>

          <p className="mt-4 rounded-lg bg-[#f6f1e8] p-3 text-[9px] leading-4 text-[#8a7b6a]">
            Your email and role are protected and can only be changed by the
            salon administrator.
          </p>
        </div>
      </SectionCard>
    </div>
  );
}
