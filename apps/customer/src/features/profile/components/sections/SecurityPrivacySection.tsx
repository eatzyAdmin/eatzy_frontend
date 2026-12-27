"use client";

import { authApi } from "@repo/api";
import { ChangePasswordForm } from "@repo/ui";

export default function SecurityPrivacySection() {
  return (
    <div className="max-w-lg">
      <ChangePasswordForm change={authApi.changePassword} />
    </div>
  );
}
