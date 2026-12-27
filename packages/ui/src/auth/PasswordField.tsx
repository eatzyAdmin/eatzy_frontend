"use client";

import { useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "../icons";

/** One labelled input of the password screens; a password gets a button that shows it. */
export function PasswordField({ label, type = "password", ...props }: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  const [shown, setShown] = useState(false);
  const secret = type === "password";
  return (
    <label className="block space-y-2">
      <span className="px-1 text-sm font-bold text-gray-500">{label}</span>
      <span className="relative block">
        <input
          {...props}
          type={secret && shown ? "text" : type}
          className="w-full h-14 rounded-[20px] bg-slate-50 border border-gray-200 px-5 pr-14 text-base font-semibold text-gray-900 outline-none transition focus:bg-white focus:border-gray-300 focus:ring-4 focus:ring-lime-500/20 placeholder:text-gray-400 placeholder:font-medium"
        />
        {secret && (
          <button
            type="button"
            onClick={() => setShown(!shown)}
            aria-label={shown ? "Hide password" : "Show password"}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center text-gray-400 hover:text-black"
          >
            {shown ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </span>
    </label>
  );
}

export function PasswordProblem({ children }: { children: string }) {
  return children ? <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">{children}</p> : null;
}

export const passwordButton =
  "w-full h-14 rounded-[20px] bg-[#1A1A1A] text-white font-bold transition hover:bg-black active:scale-[0.98] disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed";
