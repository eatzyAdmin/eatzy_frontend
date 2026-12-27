"use client";

import { useEffect, useState } from "react";

/** The three calls of "forgot password"; authApi of @repo/api has exactly these. */
export type PasswordResetApi = {
  forgotPassword: (email: string) => Promise<{ data?: { resendAfterSeconds?: number } | null }>;
  checkPasswordCode: (email: string, code: string) => Promise<unknown>;
  resetPassword: (email: string, code: string, newPassword: string) => Promise<unknown>;
};

export type PasswordLanguage = "en" | "vi";

const VIETNAMESE: Record<string, string> = {
  "That code is not right": "Mã không đúng.",
  "This code is no longer valid. Ask for a new one": "Mã đã hết hiệu lực. Hãy gửi lại mã mới.",
  "Your current password is not right": "Mật khẩu hiện tại không đúng.",
  "Choose a password that is different from the current one": "Hãy chọn mật khẩu khác mật khẩu hiện tại.",
  "A password needs at least 8 characters": "Mật khẩu phải có ít nhất 8 ký tự.",
};

export function passwordMessage(error: unknown, language: PasswordLanguage): string {
  const value = (error as { message?: unknown } | null)?.message;
  const text = typeof value === "string" ? value.trim().slice(0, 300) : "";
  if (language === "vi") return VIETNAMESE[text] ?? "Không thể xử lý yêu cầu. Vui lòng thử lại.";
  return text || "Something went wrong. Please try again.";
}

/** What a new password must be; the backend checks the same. */
export function newPasswordProblem(password: string, again: string, language: PasswordLanguage): string {
  const vi = language === "vi";
  if (password.length < 8) return vi ? "Mật khẩu phải có ít nhất 8 ký tự." : "A password needs at least 8 characters.";
  if (new TextEncoder().encode(password).length > 72) return vi ? "Mật khẩu quá dài." : "This password is too long.";
  if (password !== again) return vi ? "Mật khẩu xác nhận không khớp." : "The two passwords are not the same.";
  return "";
}

export type PasswordResetStep = "email" | "otp" | "password" | "success";

/** E-mail, code, new password: one state for every "forgot password" screen. */
export function usePasswordReset(api: PasswordResetApi, language: PasswordLanguage) {
  const [step, setStep] = useState<PasswordResetStep>("email");
  const [email, setEmail] = useState("");
  const [code, setCodeState] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0); // seconds until another code may be asked for

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const run = async (work: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await work();
    } catch (failure) {
      setError(passwordMessage(failure, language));
    } finally {
      setBusy(false);
    }
  };

  const ask = async (address: string) => {
    const answer = await api.forgotPassword(address);
    setWait(answer?.data?.resendAfterSeconds ?? 60);
    setCodeState("");
  };

  return {
    step, email, code, error, busy, wait,
    setCode: (value: string) => { setCodeState(value); setError(""); },
    sendCode: (value: string) => run(async () => {
      const address = value.trim();
      await ask(address);
      setEmail(address);
      setStep("otp");
    }),
    resend: () => run(async () => { if (wait <= 0) await ask(email); }),
    checkCode: () => run(async () => {
      await api.checkPasswordCode(email, code);
      setStep("password");
    }),
    savePassword: (password: string, again: string) => run(async () => {
      const problem = newPasswordProblem(password, again, language);
      if (problem) { setError(problem); return; }
      await api.resetPassword(email, code, password);
      setStep("success");
    }),
    changeEmail: () => { setStep("email"); setError(""); setCodeState(""); },
  };
}
