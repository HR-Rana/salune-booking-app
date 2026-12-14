import type { Metadata } from "next";
import ProfileEditor from "@/components/profile-editor";
import SessionGuard from "@/components/session-guard";

export const metadata: Metadata = {
  title: "My Profile — SalonBook",
  description: "Update your SalonBook profile details and photo.",
};

export default function CustomerProfilePage() {
  return (
    <SessionGuard
      role="customer"
      title="My Profile"
      subtitle="Keep your contact details and photo up to date."
    >
      <ProfileEditor role="customer" />
    </SessionGuard>
  );
}
