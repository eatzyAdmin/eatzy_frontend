import { http } from "./http";
import { IBackendRes, ResultPaginationDTO, ResCustomerProfileDTO } from "../../types/src";

export function customerProfileWrite(data: Partial<ResCustomerProfileDTO>) {
  const user = data.user;
  return {
    dateOfBirth: data.date_of_birth || undefined,
    hometown: data.hometown,
    user: user ? {
      name: user.name || undefined,
      phoneNumber: user.phoneNumber && user.phoneNumber !== "No data" ? user.phoneNumber : undefined,
      gender: user.gender || undefined,
      address: user.address,
      avatar: user.avatar,
    } : undefined,
  };
}

export const customerApi = {
  getAllCustomers: (params: any) => {
    return http.get<IBackendRes<ResultPaginationDTO<ResCustomerProfileDTO[]>>>("/api/v1/customer-profiles", { params }) as unknown as Promise<IBackendRes<ResultPaginationDTO<ResCustomerProfileDTO[]>>>;
  },
  getCustomerById: (id: number) => {
    return http.get<IBackendRes<ResCustomerProfileDTO>>(`/api/v1/customer-profiles/${id}`) as unknown as Promise<IBackendRes<ResCustomerProfileDTO>>;
  },
  getCustomerByUserId: (userId: number) => {
    return http.get<IBackendRes<ResCustomerProfileDTO>>(`/api/v1/customer-profiles/user/${userId}`) as unknown as Promise<IBackendRes<ResCustomerProfileDTO>>;
  },
  createCustomer: (data: any) => {
    return http.post<IBackendRes<ResCustomerProfileDTO>>("/api/v1/customer-profiles", data) as unknown as Promise<IBackendRes<ResCustomerProfileDTO>>;
  },
  updateCustomer: (data: any) => {
    return http.put<IBackendRes<ResCustomerProfileDTO>>("/api/v1/customer-profiles", data) as unknown as Promise<IBackendRes<ResCustomerProfileDTO>>;
  },
  deleteCustomer: (id: number) => {
    return http.delete<IBackendRes<void>>(`/api/v1/customer-profiles/${id}`) as unknown as Promise<IBackendRes<void>>;
  },
  getMyProfile: () => {
    return http.get<IBackendRes<ResCustomerProfileDTO>>("/api/v1/customer-profile/me") as unknown as Promise<IBackendRes<ResCustomerProfileDTO>>;
  },
  createMyProfile: (data: Partial<ResCustomerProfileDTO>) => {
    return http.post<IBackendRes<ResCustomerProfileDTO>>("/api/v1/customer-profile/me", customerProfileWrite(data)) as unknown as Promise<IBackendRes<ResCustomerProfileDTO>>;
  },
  updateMyProfile: (data: Partial<ResCustomerProfileDTO>) => {
    return http.put<IBackendRes<ResCustomerProfileDTO>>("/api/v1/customer-profile/me", customerProfileWrite(data)) as unknown as Promise<IBackendRes<ResCustomerProfileDTO>>;
  }
};
