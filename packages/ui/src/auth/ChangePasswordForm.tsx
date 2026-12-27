"use client";

import { useState, type FormEvent } from "react";
import { newPasswordProblem, passwordMessage, type PasswordLanguage } from "./usePasswordReset";
import { PasswordField, PasswordProblem, passwordButton } from "./PasswordField";

const TEXT = {
  en: { title: "Change password", current: "Current password", next: "New password", again: "New password again", save: "Save password", busy: "Please wait…", done: "Your password is changed." },
  vi: { title: "Đổi mật khẩu", current: "Mật khẩu hiện tại", next: "Mật khẩu mới", again: "Nhập lại mật khẩu mới", save: "Lưu mật khẩu", busy: "Đang xử lý…", done: "Đã đổi mật khẩu." },
} as const;

/** For somebody who is signed in; the session goes on afterwards. */
export function ChangePasswordForm({ change, language = "en" }: { change: (current: string, next: string) => Promise<unknown>; language?: PasswordLanguage }) {
  const text = TEXT[language];
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const problem = newPasswordProblem(next, again, language);
    setDone(false);
    setError(problem);
    if (problem || busy) return;
    setBusy(true);
    try {
      await change(current, next);
      setCurrent(""); setNext(""); setAgain(""); setDone(true);
    } catch (failure) {
      setError(passwordMessage(failure, language));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5 rounded-[32px] bg-white border border-gray-100 p-6 md:p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
      <h3 className="text-xl font-bold text-[#1A1A1A]">{text.title}</h3>
      <PasswordField label={text.current} name="current-password" autoComplete="current-password" value={current} onChange={(event) => setCurrent(event.target.value)} />
      <PasswordField label={text.next} name="new-password" autoComplete="new-password" value={next} onChange={(event) => setNext(event.target.value)} />
      <PasswordField label={text.again} name="new-password-again" autoComplete="new-password" value={again} onChange={(event) => setAgain(event.target.value)} />
      <PasswordProblem>{error}</PasswordProblem>
      {done && <p role="status" className="rounded-2xl bg-lime-50 px-4 py-3 text-sm font-semibold text-lime-700">{text.done}</p>}
      <button type="submit" disabled={busy || !current || !next || !again} className={passwordButton}>{busy ? text.busy : text.save}</button>
    </form>
  );
}
