"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { apiMessage, authApi, setAccessToken } from "@repo/api";
import { useForm, zodResolver } from "@repo/lib/form";
import { motion, AnimatePresence } from "@repo/ui/motion";
import { Key, Mail, CheckCircle, ChevronRight } from "@repo/ui/icons";
import AuthInput from "../../auth/components/AuthInput";
import OTPInput from "../../auth/components/OTPInput";
import { accountSchema, type AccountData } from "../schemas/onboardingSchema";
import { firstPage, myDriverProfile } from "../../auth/applicationState";
import { useAuth } from "../../auth/hooks/useAuth";
import { useLogin } from "../../auth/hooks/useLogin";
import { useOnboardingStore } from "../store/useOnboardingStore";

type SubStep = "email" | "otp" | "success";

/** Account first: e-mail and password, then the code. The rest of the form needs a session, because pictures are sent as they are chosen. */
export default function EmailVerificationStep() {
  const router = useRouter();
  const { setField, setStepValid, setStepById } = useOnboardingStore();
  const { handleLogin } = useLogin();
  const [currentStep, setCurrentStep] = useState<SubStep>("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [otpError, setOtpError] = useState("");
  const [formError, setFormError] = useState("");
  const [wait, setWait] = useState(0);

  const emailForm = useForm<AccountData>({
    resolver: zodResolver(accountSchema),
    mode: "onChange"
  });

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  /** The account works: on to the form, or to the review page when an application was already sent. */
  const continueSignedIn = useCallback(async () => {
    const account = (await authApi.getAccount()).data?.user;
    if (!account) throw new Error("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
    if ((account.role as { name?: string } | undefined)?.name !== "DRIVER") {
      await authApi.logout().catch(() => undefined);
      setAccessToken(null);
      throw new Error("Email này thuộc tài khoản khác, không phải tài xế. Hãy dùng email khác.");
    }
    if (await myDriverProfile()) {
      router.replace(await firstPage());
      return;
    }
    setField("email", account.email);
    setField("isPhoneVerified", true);
    setStepValid("otp", true);
    setCurrentStep("success");
  }, [router, setField, setStepValid]);

  // Somebody who signed in and has no application yet goes on where they stopped
  const { isAuthenticated } = useAuth();
  const resumed = useRef(false);
  useEffect(() => {
    if (!isAuthenticated || resumed.current) return;
    resumed.current = true;
    continueSignedIn().catch((error) => setFormError(apiMessage(error)));
  }, [isAuthenticated, continueSignedIn]);

  const handleEmailSubmit = async (data: AccountData) => {
    setIsLoading(true);
    setFormError("");
    resumed.current = true;
    setEmail(data.email);
    setPassword(data.password);
    try {
      await authApi.registerDriver({ email: data.email, password: data.password });
      setWait(60);
      setCurrentStep("otp");
    } catch (error) {
      if (!/already exists/i.test(apiMessage(error))) setFormError(apiMessage(error));
      else await continueExisting(data);
    } finally {
      setIsLoading(false);
    }
  };

  /** This address has an account: right password means it is theirs, so go on from where it is. */
  const continueExisting = async (data: AccountData) => {
    try {
      await signIn(data);
      await continueSignedIn();
    } catch (error) {
      if (/kích hoạt/i.test(apiMessage(error))) {
        await authApi.resendVerification(data.email).catch(() => undefined); // a code sent less than a minute ago still works
        setWait(60);
        setCurrentStep("otp");
      } else {
        setFormError(/Email này/.test(apiMessage(error)) ? apiMessage(error) : "Email này đã có tài khoản và mật khẩu không khớp. Hãy đăng nhập hoặc dùng email khác.");
      }
    }
  };

  const signIn = async (data: AccountData) => {
    // Asked once directly to learn why it is refused, then through the app's own sign-in
    await authApi.login({ username: data.email, password: data.password });
    if (!await handleLogin({ email: data.email, password: data.password, rememberMe: false })) throw new Error("Đăng nhập thất bại");
  };

  const handleOTPVerify = async () => {
    if (otp.length !== 6) {
      setOtpError("Vui lòng nhập đầy đủ 6 số OTP");
      return;
    }
    setIsLoading(true);
    setOtpError("");
    try {
      await authApi.verifyEmailOtp(email, otp);
      await signIn({ email, password });
      await continueSignedIn();
    } catch (error) {
      setOtpError(apiMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    setOtpError("");
    try {
      await authApi.resendVerification(email);
      setWait(60);
    } catch (error) {
      setOtpError(apiMessage(error));
    }
  };

  return (
    <div className="w-full flex items-center justify-center pt-10">
      <div className="w-full">
        <AnimatePresence mode="wait">
          {/* EMAIL INPUT STEP */}
          {currentStep === "email" && (
            <motion.div
              key="email"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-10"
            >
              <div className="flex flex-col items-center text-center">
                <div className="w-20 h-20 rounded-[32px] bg-lime-100 flex items-center justify-center mb-6 border-2 border-lime-200 shadow-sm">
                  <Mail size={32} className="text-lime-600" />
                </div>
                <h2 className="text-4xl font-anton font-bold text-gray-900 uppercase tracking-tight leading-none">Fleet Access</h2>
                <p className="text-sm text-gray-400 font-medium mt-3 italic px-4 leading-relaxed">
                  Choose the e-mail and password you will sign in with. We send a code to that address.
                </p>
              </div>

              <div className="w-full">
                <form onSubmit={emailForm.handleSubmit(handleEmailSubmit)} className="space-y-8">
                  <AuthInput
                    label="Partner Email Address"
                    placeholder="e.g. driver@eatzy.com"
                    type="email"
                    icon={<span className="font-extrabold text-sm">@</span>}
                    error={emailForm.formState.errors.email?.message}
                    {...emailForm.register("email")}
                  />
                  <AuthInput
                    label="Password"
                    placeholder="At least 8 characters"
                    type="password"
                    autoComplete="new-password"
                    icon={<Key size={16} strokeWidth={3} />}
                    error={emailForm.formState.errors.password?.message}
                    {...emailForm.register("password")}
                  />
                  {formError && <p role="alert" className="text-center text-sm font-bold text-red-500">{formError}</p>}

                  <button
                    type="submit"
                    disabled={isLoading || !emailForm.formState.isValid}
                    className={`w-full h-16 rounded-full font-black text-lg transition-all duration-300 flex items-center justify-center gap-3 active:scale-[0.98] ${isLoading
                      ? "bg-gray-100 text-black cursor-not-allowed"
                      : !emailForm.formState.isValid
                        ? "bg-gray-100 text-gray-300 cursor-not-allowed shadow-none"
                        : "bg-black text-white hover:bg-zinc-800 shadow-xl shadow-black/10"
                      }`}
                  >
                    {isLoading ? (
                      <div className="flex items-center gap-3">
                        <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                        <span className="text-black/60 text-sm">Transmitting...</span>
                      </div>
                    ) : (
                      <>
                        <span className="tracking-tight text-lg">Initialize</span>
                        <ChevronRight size={22} strokeWidth={3} />
                      </>
                    )}
                  </button>
                </form>
              </div>
            </motion.div>
          )}

          {/* OTP VERIFICATION STEP */}
          {currentStep === "otp" && (
            <motion.div
              key="otp"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-10"
            >
              <div className="text-center flex flex-col items-center">

                <p className="text-sm text-gray-400 font-medium mt-3 italic px-2 leading-relaxed">
                  Verification pulse sent to <span className="font-bold text-lime-600 not-italic">{email}</span>
                </p>
                <button
                  onClick={() => setCurrentStep("email")}
                  className="mt-6 text-[10px] font-bold text-gray-400 hover:text-black transition-colors uppercase tracking-[0.2em] border-b border-gray-100 pb-1"
                >
                  Modify Access Email
                </button>
              </div>

              <div className="w-full">
                <div className="space-y-8">
                  <OTPInput value={otp} onChange={setOtp} error={otpError} />

                  <div className="text-center">
                    <p className="text-xs text-gray-400 font-medium italic mb-2">Didn&apos;t receive the pulse?</p>
                    <button type="button" disabled={wait > 0} onClick={handleResend} className="text-[11px] font-bold text-lime-600 hover:text-lime-700 transition-all tracking-tight border-b border-lime-200/50 disabled:text-gray-400">Resend Code{wait > 0 ? ` (${wait}s)` : ""}</button>
                  </div>

                  <button
                    onClick={handleOTPVerify}
                    disabled={isLoading || otp.length !== 6}
                    className={`w-full h-16 rounded-full font-black text-lg transition-all duration-300 flex items-center justify-center gap-3 active:scale-[0.98] ${isLoading
                      ? "bg-gray-100 text-black cursor-not-allowed"
                      : otp.length !== 6
                        ? "bg-gray-100 text-gray-300 cursor-not-allowed shadow-none"
                        : "bg-black text-white hover:bg-zinc-800 shadow-xl shadow-black/10"
                      }`}
                  >
                    {isLoading ? (
                      <div className="flex items-center gap-3">
                        <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                        <span className="text-black/60 text-sm">Verifying...</span>
                      </div>
                    ) : (
                      <>
                        <span className="tracking-tight text-lg">Validate Partner</span>
                        <ChevronRight size={22} strokeWidth={3} />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* SUCCESS CONFIRMATION STEP */}
          {currentStep === "success" && (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-10"
            >
              <div className="text-center relative overflow-hidden flex flex-col items-center">
                {/* Decorative Background Icon */}
                <CheckCircle size={200} className="absolute -right-20 -top-20 text-lime-50/50 -rotate-12 pointer-events-none" />

                <div className="relative z-10 flex flex-col items-center">
                  <div className="w-24 h-24 bg-lime-500 rounded-[32px] flex items-center justify-center mb-8 shadow-xl shadow-lime-500/30">
                    <CheckCircle size={48} className="text-white" strokeWidth={3} />
                  </div>

                  <h2 className="text-5xl font-anton font-bold text-gray-900 uppercase tracking-tight mb-4 leading-none">ACCESS GRANTED</h2>
                  <p className="text-gray-500 font-medium italic mb-10 px-6 leading-relaxed">
                    Your e-mail is confirmed. Next: your details and document photos.
                  </p>

                  <button
                    onClick={() => setStepById("personal")}
                    className={`w-full h-16 rounded-full font-black text-lg transition-all duration-300 flex items-center justify-center gap-3 active:scale-[0.98] bg-black text-white hover:bg-zinc-800 shadow-xl shadow-black/15`}
                  >
                    <span className="tracking-tight text-lg">Proceed to Profile</span>
                    <ChevronRight size={22} strokeWidth={3} />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
