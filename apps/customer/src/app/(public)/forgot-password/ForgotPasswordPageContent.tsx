"use client";

import { motion, AnimatePresence } from "@repo/ui/motion";
import { useRouter } from "next/navigation";
import { authApi } from "@repo/api";
import { ForgotPasswordPanel, ImageWithFallback } from "@repo/ui";
import { ShieldCheck } from "@repo/ui/icons";

export default function ForgotPasswordPageContent({ isOpen }: { isOpen: boolean }) {
  const router = useRouter();

  return (
    <AnimatePresence mode="wait">
      {isOpen && (
        <div className="h-screen w-full bg-[#fafafa] flex items-center justify-center overflow-hidden selection:bg-lime-500 selection:text-black">
          <motion.div
            layoutId="auth-container"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="w-full h-full bg-[#fafafa] flex flex-col lg:flex-row relative"
          >
            {/* Left Column - Editorial Hero (Recessed with padding and rounding) */}
            <div className="hidden lg:flex w-[49%] p-2 h-full z-10 relative">
              <div className="w-full h-full relative rounded-[16px] overflow-hidden bg-gray-900 border border-gray-100/10">
                {/* Background Image and Filters */}
                <div className="absolute inset-0">
                  <ImageWithFallback
                    src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=2070&auto=format&fit=crop"
                    alt="Recovery"
                    fill
                    placeholderMode="horizontal"
                    className="object-cover opacity-60 grayscale hover:grayscale-0 transition-all duration-[2s] scale-110 hover:scale-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/40" />
                </div>

                {/* Text Content */}
                <div className="relative z-10 w-full p-16 flex flex-col justify-between h-full">
                  <div>
                    <div className="flex items-center gap-4 mb-12">
                      <div className="px-4 py-1.5 bg-lime-500 text-black font-anton font-bold text-xs tracking-widest uppercase rounded-full">
                        Account Recovery
                      </div>
                      <div className="h-px w-24 bg-white/20" />
                      <span className="text-[10px] text-white/40 font-anton uppercase tracking-[0.5em]">Identity Protection</span>
                    </div>

                    <h1 className="text-[140px] font-anton font-bold text-white leading-[0.75] tracking-tighter uppercase mb-6 drop-shadow-2xl">
                      RE<br />
                      <span className="text-lime-500 italic">SET.</span>
                    </h1>
                    <p className="text-white/60 text-xl font-medium max-w-sm leading-relaxed italic">
                      &quot;We&apos;ll help you get back to your culinary journey in just a few steps.&quot;
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-white/10 pt-12">
                    <div className="flex flex-col">
                      <span className="text-[10px] font-anton text-lime-500 uppercase tracking-widest mb-2">Secure Verification</span>
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="w-5 h-5 text-white/80" />
                        <span className="text-sm text-white/80 font-medium tracking-tight">Verified Encryption</span>
                      </div>
                    </div>
                    <div className="text-[10px] text-white/30 font-anton uppercase tracking-[0.4em] rotate-180" style={{ writingMode: 'vertical-rl' }}>
                      Premium Support
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Form Area (Centered and non-scrolling) */}
            <div className="flex-1 flex flex-col h-full bg-[#fafafa] relative overflow-hidden z-10">
              {/* Mobile Header Image Overlay */}
              <div className="lg:hidden h-64 md:h-80 relative overflow-hidden">
                <ImageWithFallback
                  src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=2070&auto=format&fit=crop"
                  alt="Recovery Mobile"
                  fill
                  placeholderMode="horizontal"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#fafafa] via-[#fafafa]/20 to-transparent" />
                <div className="absolute bottom-6 left-8">
                  <h2 className="text-5xl font-anton text-black font-bold uppercase tracking-tighter leading-none">RECOVERY</h2>
                  <p className="text-gray-500 text-sm font-medium mt-1">Regain access to your account</p>
                </div>
              </div>

              <div className="flex-1 flex flex-col justify-center px-8 md:px-16 lg:px-24 py-8">
                <div className="max-w-xl w-full mx-auto">
                  <div className="bg-white p-8 md:p-10 rounded-[32px] shadow-[0_15px_50px_rgba(0,0,0,0.02)] border border-gray-100 relative group overflow-y-auto max-h-[70vh] no-scrollbar">
                    <ForgotPasswordPanel api={authApi} onDone={() => router.push("/login")} />
                  </div>
                </div>
              </div>

              {/* Footer Decoration */}
              <div className="mt-auto p-8 flex items-center justify-between text-[10px] text-gray-300 font-anton uppercase tracking-[0.3em] select-none">
                <span>Account Recovery Protocol v4.0</span>
                <span>Eatzy culinary group © 2026</span>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
