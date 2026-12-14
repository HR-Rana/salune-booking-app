import type { Metadata } from "next";
import ProfileEditor from "@/components/profile-editor";
import SessionGuard from "@/components/session-guard";

export const metadata: Metadata = {
  title: "Admin Profile — SalonBook",
  description: "Update your administrator profile details.",
};

export default function AdminProfilePage() {
  return (
    <SessionGuard
      role="admin"
      title="My Profile"
      subtitle="Manage the administrator account shown to customers."
    >
      <ProfileEditor role="admin" />
    </SessionGuard>
  );
}
