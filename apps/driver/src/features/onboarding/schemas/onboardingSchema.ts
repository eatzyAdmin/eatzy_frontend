import { z } from "@repo/lib/zod";

export const emailVerificationSchema = z.object({
  email: z.string().min(1, "Email là bắt buộc").email("Email không hợp lệ"),
});

export const accountSchema = emailVerificationSchema.extend({
  password: z.string().min(8, "Mật khẩu phải có ít nhất 8 ký tự"),
});
export type AccountData = z.infer<typeof accountSchema>;

export const otpSchema = z.object({
  otp: z.string().length(6, "OTP phải có 6 chữ số"),
});

export type EmailVerificationData = z.infer<typeof emailVerificationSchema>;
export type OTPData = z.infer<typeof otpSchema>;
