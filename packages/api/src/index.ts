// Main API exports
export { http, getAccessToken, setAccessToken, subscribeAccessToken } from "./http";
export { authApi } from "./auth";
export { cartApi } from "./cart";
export { bankTransferApi } from "./bank-transfer";
export { voucherApi } from "./voucher";
export { favoriteApi } from "./favorite";
export { driverApi } from "./driver";
export { driverKycFields, makeDriverKycSubmission, driverProfileError, makeDriverProfilePatch } from "./driver-kyc";
export { reportApi } from "./report";
export { systemConfigApi } from "./system-config";
export { fileApi, uploadPicture, apiMessage } from "./file";
export { userApi } from "./user";
export { customerApi } from "./customer";
export { addressApi } from "./address";
export { reviewApi, type ReviewDTO, type ReviewPage, type ReviewPageParams } from "./review";

// Restaurant module exports
export {
  restaurantApi,
  restaurantTypeApi,
  dishApi,
  menuCategoryApi,
  restaurantDetailApi,
  type ResRestaurantDTO,
  type BackendDishDTO,
  type MenuCategoryDTO,
  type PaginationParams,
  type RestaurantSearchParams,
  type BackendRestaurantDetailDTO,
  type BackendRestaurantMenuDTO,
} from "./restaurant";

export * from "./restaurant/mappers/dish.mapper";
export * from "./restaurant/mappers/menu-category.mapper";
export * from "./restaurant/mappers/restaurant.mapper";

// Order module exports
export { orderApi } from "./order";
export type { AdminDashboard, AdminDashboardStats } from "./order/order.api";
export * from "./order/mappers/order.mapper";

// Wallet module exports
export { walletApi } from "./wallet";
export * from "./wallet/mappers/wallet.mapper";

export { chatApi } from "./chat";

// Eatzy Advisor + vận hành quán
export * from "./advisor";
export { notificationApi, type InboxNotification, type NotificationPage } from "./notification";
export { toVoucherWriteRequest, type VoucherFormInput } from "./voucher-write";
