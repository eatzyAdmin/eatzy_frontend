"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle } from "../icons";
import { usePasswordReset, type PasswordLanguage, type PasswordResetApi } from "./usePasswordReset";
import { PasswordField, PasswordProblem, passwordButton } from "./PasswordField";

const TEXT = {
  en: {
    email: ["Forgot your password?", "Enter the e-mail address of your account. We send a 6-digit code to it."],
    otp: ["Enter the code", "If this address has an account, a code is on its way to"],
    password: ["New password", "At least 8 characters. Other devices are signed out."],
    success: ["Password changed", "You can sign in with your new password."],
    address: "E-mail address", code: "6-digit code", next: "New password", again: "New password again",
    send: "Send code", check: "Continue", save: "Save password", login: "Back to sign in",
    change: "Use another address", resend: "Send the code again", busy: "Please wait…",
  },
  vi: {
    email: ["Quên mật khẩu?", "Nhập email của tài khoản, hệ thống sẽ gửi mã 6 số tới email đó."],
    otp: ["Nhập mã", "Nếu email này có tài khoản, mã đang được gửi tới"],
    password: ["Mật khẩu mới", "Ít nhất 8 ký tự. Các thiết bị khác sẽ bị đăng xuất."],
    success: ["Đã đổi mật khẩu", "Bạn có thể đăng nhập bằng mật khẩu mới."],
    address: "Email", code: "Mã 6 số", next: "Mật khẩu mới", again: "Nhập lại mật khẩu mới",
    send: "Gửi mã", check: "Tiếp tục", save: "Lưu mật khẩu", login: "Về trang đăng nhập",
    change: "Dùng email khác", resend: "Gửi lại mã", busy: "Đang xử lý…",
  },
} as const;

/** The whole "forgot password" flow. The page around it is up to the app. */
export function ForgotPasswordPanel({ api, onDone, language = "en" }: { api: PasswordResetApi; onDone: () => void; language?: PasswordLanguage }) {
  const text = TEXT[language];
  const reset = usePasswordReset(api, language);
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [title, subtitle] = text[reset.step];

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (reset.step === "email") void reset.sendCode(address);
    else if (reset.step === "otp") void reset.checkCode();
    else if (reset.step === "password") void reset.savePassword(password, again);
    else onDone();
  };
  const ready = { email: /^\S+@\S+\.\S+$/.test(address.trim()), otp: reset.code.length === 6, password: !!password && !!again, success: true }[reset.step];
  const action = { email: text.send, otp: text.check, password: text.save, success: text.login }[reset.step];

  return (
    <form onSubmit={submit} noValidate className="w-full space-y-6">
      {reset.step === "success" && <CheckCircle size={48} className="text-lime-600" />}
      <div className="space-y-2">
        <h1 className="text-3xl font-black tracking-tight text-gray-900">{title}</h1>
        <p className="text-sm font-medium text-gray-500">
          {subtitle}{reset.step === "otp" && <b className="break-all text-gray-900"> {reset.email}</b>}
        </p>
      </div>

      {reset.step === "email" && (
        <PasswordField label={text.address} type="email" name="email" autoComplete="email" autoFocus placeholder="name@example.com"
          value={address} onChange={(event) => setAddress(event.target.value)} />
      )}
      {reset.step === "otp" && (
        <PasswordField label={text.code} type="text" name="code" inputMode="numeric" autoComplete="one-time-code" autoFocus maxLength={6}
          value={reset.code} onChange={(event) => reset.setCode(event.target.value.replace(/\D/g, "").slice(0, 6))} />
      )}
      {reset.step === "password" && (
        <>
          <PasswordField label={text.next} name="new-password" autoComplete="new-password" autoFocus value={password} onChange={(event) => setPassword(event.target.value)} />
          <PasswordField label={text.again} name="new-password-again" autoComplete="new-password" value={again} onChange={(event) => setAgain(event.target.value)} />
        </>
      )}

      <PasswordProblem>{reset.error}</PasswordProblem>
      <button type="submit" disabled={!ready || reset.busy} className={passwordButton}>{reset.busy ? text.busy : action}</button>

      {reset.step === "otp" && (
        <div className="flex flex-wrap justify-between gap-3 text-sm font-bold text-gray-500">
          <button type="button" onClick={reset.changeEmail} className="hover:text-black">{text.change}</button>
          <button type="button" disabled={reset.wait > 0 || reset.busy} onClick={() => void reset.resend()} className="hover:text-black disabled:text-gray-400">
            {text.resend}{reset.wait > 0 ? ` (${reset.wait}s)` : ""}
          </button>
        </div>
      )}
      {reset.step !== "success" && (
        <button type="button" onClick={onDone} className="w-full text-sm font-bold text-gray-500 hover:text-black">{text.login}</button>
      )}
    </form>
  );
}

/** The same flow as a page of its own. */
export function ForgotPasswordPage(props: Parameters<typeof ForgotPasswordPanel>[0]) {
  return (
    <main className="min-h-screen w-full bg-[#F8F9FA] flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-[32px] bg-white border border-gray-100 p-8 shadow-xl">
        <ForgotPasswordPanel {...props} />
      </div>
    </main>
  );
}
