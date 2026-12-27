import { http } from "./http";
import { IBackendRes, IReqLoginDTO, IResLoginDTO, IUserGetAccount } from "../../types/src";

// Auth API Endpoints
export const authApi = {
  register: ({ name, email, password, phoneNumber, age }: { name: string; email: string; password: string; phoneNumber?: string; age?: number }) =>
    http.post<IBackendRes<{ id: number; name: string; email: string }>>('/api/v1/auth/register', { name, email, password, phoneNumber, age }) as unknown as Promise<IBackendRes<{ id: number; name: string; email: string }>>,

  /** An account for somebody who wants to drive: works after the e-mail code, takes orders after an admin approves. */
  registerDriver: (data: { email: string; password: string; name?: string; phoneNumber?: string }) =>
    http.post('/api/v1/auth/register/driver', data) as unknown as Promise<IBackendRes<{ id: number; name: string; email: string }>>,

  /** Always answers the same, also when no account has this address. */
  forgotPassword: (email: string) =>
    http.post('/api/v1/auth/password/forgot', { email }) as unknown as Promise<IBackendRes<{ resendAfterSeconds: number; validForSeconds: number }>>,

  checkPasswordCode: (email: string, code: string) =>
    http.post('/api/v1/auth/password/check', { email, code }) as unknown as Promise<IBackendRes<void>>,

  resetPassword: (email: string, code: string, newPassword: string) =>
    http.post('/api/v1/auth/password/reset', { email, code, newPassword }) as unknown as Promise<IBackendRes<void>>,

  changePassword: (currentPassword: string, newPassword: string) =>
    http.post('/api/v1/auth/password/change', { currentPassword, newPassword }) as unknown as Promise<IBackendRes<void>>,

  verifyEmailOtp: async (email: string, otpCode: string) => {
    if (!/^[0-9]{6}$/.test(otpCode)) throw new Error('OTP must contain exactly six digits');
    const response = await http.post<IBackendRes<{ success: boolean }>>('/api/v1/email/verify-otp', { email, otpCode }) as unknown as IBackendRes<{ success: boolean }>;
    if (response.data?.success !== true) throw new Error('Email verification was not confirmed');
    return response;
  },

  resendVerification: (email: string) => http.post('/api/v1/email/resend', { email }),

  login: (data: IReqLoginDTO) => {
    return http.post<IBackendRes<IResLoginDTO>>('/api/v1/auth/login', data) as unknown as Promise<IBackendRes<IResLoginDTO>>;
  },

  logout: () => {
    return http.post<IBackendRes<void>>('/api/v1/auth/logout') as unknown as Promise<IBackendRes<void>>;
  },

  getAccount: () => {
    return http.get<IBackendRes<IUserGetAccount>>('/api/v1/auth/account') as unknown as Promise<IBackendRes<IUserGetAccount>>;
  },

  refreshToken: () => {
    return http.get<IBackendRes<IResLoginDTO>>('/api/v1/auth/refresh') as unknown as Promise<IBackendRes<IResLoginDTO>>;
  }
};
