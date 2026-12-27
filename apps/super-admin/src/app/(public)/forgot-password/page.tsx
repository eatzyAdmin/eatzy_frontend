"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "@repo/api";
import { ForgotPasswordPage, useLoading } from "@repo/ui";

export default function Page() {
  const router = useRouter();
  const { hide } = useLoading();
  useEffect(() => hide(), [hide]);
  return <ForgotPasswordPage api={authApi} language="vi" onDone={() => router.push("/login")} />;
}
