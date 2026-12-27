# Eatzy web → mobile: thay đổi API và hợp đồng tích hợp

**Bàn giao gốc 05/11/2026 · Cập nhật tài liệu 13/12/2026**

Phạm vi đối chiếu là frontend `main` tại `561d21e`. Commit `0cb64b1` chứa đợt tích hợp web tháng 12. Hai commit sau đó cập nhật service worker Restaurant và pipeline Azure. Xem [giao diện và hành vi theo từng app](#giao-diện-và-hành-vi-theo-từng-app) và [build web và deploy lên VM](#build-web-và-deploy-lên-vm).

Tài liệu `docs/FRONTEND_MOBILE_HANDOFF.md` trong repo backend là điểm bắt đầu cho team mobile. Tài liệu này ghi chi tiết API và hành vi giao diện web để đối chiếu. Mobile có thể triển khai bằng component và state riêng. ID trong ví dụ chỉ dùng minh họa. Đợt kiểm tra web ngày 29/11 đạt 139/139 test ở 22 script. Lượt GitHub Actions frontend [48923755163](https://github.com/eatzyAdmin/eatzy_frontend/actions/runs/48923755163) đạt bước kiểm tra và phát hành bản Azure tháng 12. Hai mốc này là kiểm tra web.

## 1. Các việc mobile cần cập nhật trước

Review list customer tra theo `targetId` + `reviewTarget`, không dùng tên nhà hàng làm định danh; đổi tên vẫn giữ review. Detail nhà hàng, review đang mở và profile tài xế đọc lại mỗi2giây khi có observer hoạt động/tab đang hiển thị để nhận rating sau outbox. Profile driver có userID trong query key. Không thêm socket event hoặc đổi API; cần giữ hành vi này khi nối mobile.

Màn Reviews nhà hàng dùng tổng số/điểm/phân bố sao từ `GET /api/v1/restaurants/reports/reviews`, không tính điểm toàn quán từ một trang `/reviews/my-restaurant`. Danh sách và số chưa trả lời trên danh sách là phần review đang tải. Đã bỏ sáu điểm Taste/Service/… tự sao chép từ điểm chung vì API không thu thập các chiều này. Nếu tải thống kê lỗi thì hiển thị lỗi và nút thử lại, không trình bày số 0 như kết quả thật. Dùng endpoint đã có.

DTO chi tiết nhà hàng `ResRestaurantDTO` bổ sung các field số nguyên `oneStarCount`, `twoStarCount`, `threeStarCount`, `fourStarCount`, `fiveStarCount`; giữ `averageRating` và `reviewCount` hiện có. `/restaurants/{id}`, `/restaurants/slug/{slug}`, `/restaurants/my-restaurant` và các response dùng DTO này cùng nhận phân bố sao thực tế. FE ưu tiên `reviewCount` server; chỉ cộng bucket khi server cũ không trả field đó. Trang quán bỏ số cứng 882 review/4,93 điểm. Mobile có thể dùng cùng các field bổ sung để vẽ breakdown, không đổi tên field cũ.

Màn báo cáo đơn: giữ trạng thái wire `REJECTED`, `DRIVER_ASSIGNED`, `PICKED_UP`, `ARRIVED`, không gộp các giá trị chưa biết thành PENDING. Tổng hủy/từ chối gồm CANCELLED và REJECTED; GMV chỉ cộng đơn DELIVERED và PAID trong tập đơn theo kỳ tạo, không phải tiền nhà hàng thực nhận. Biểu đồ dùng số đơn theo `paymentMethod` thực tế, giờ đặt theo `Asia/Ho_Chi_Minh`; bỏ tỷ lệ App/Walk-in và tăng trưởng/giờ cao điểm cố định. CSV vẫn giữ trạng thái/method/số tiền gốc; không đổi endpoint/field backend.

Tạo danh mục món qua `POST /api/v1/dish-categories` gửi `{name,restaurant:{id},displayOrder}`, **không gửi `id:0` hoặc ID tạm của UI**. ID do server cấp; cập nhật qua PUT mới gửi ID đã lưu. FE đã sửa lỗi adapter khiến thao tác thêm danh mục bị backend từ chối. Không nới validation/ownership backend.

`DELETE /api/v1/dishes/{id}` xóa món chưa có lịch sử kho cùng nhóm/options trong một transaction. Nếu đã có receipt kho, trả409 với message hướng dẫn đặt tồn kho về0 thay vì xóa; không xóa một phần dữ liệu con. Danh mục chỉ xóa khi không còn món. Màn lưu nhiều danh mục dùng nhiều request CRUD; nếu một request lỗi, FE chờ kết quả, tải lại trạng thái đã lưu và báo chưa hoàn tất, không nhận là cả batch được rollback.

JSON public Auth tối đa64KiB ở `POST /auth/login`, `/auth/register`, `/email/verify-otp`, `/email/resend` (prefix `/api/v1`); quá giới hạn trả413 theo envelope, trước hash/ghi DB. Upload đi route riêng. Lỗi từ `http` có thể là envelope trực tiếp `{statusCode,error,message,data}`, không chỉ AxiosError; form phải đọc `message` ở cả hai dạng.

Sửa đăng ký customer27/11: route `/register` trước đây dùng form mock với OTP123456. Nay đi Email → thông tin → `POST /api/v1/auth/register` → OTP từ SMTP → `POST /api/v1/email/verify-otp` với `{email,otpCode}`; chỉ hiện thành công khi `data.success=true`. Resend dùng `POST /api/v1/email/resend` với `{email}` và chịu cooldown backend. Không gửi role/isActive/session; server gán CUSTOMER và giữ inactive trước xác minh. Ngày sinh trong form dùng để tính trường `age` của request User hiện có, không tự nhận rằng API register đã lưu ngày sinh trong customer profile. Đã bỏ log chứa mật khẩu và mã OTP giả. Bộ chọn ngày và schema cùng dùng `DD/MM/YYYY`, tính tuổi theo ngày địa phương; sửa lệch ngày do UTC và bổ sung chọn năm sinh trực tiếp. Không đổi contract backend.

Báo cáo nhà hàng: nút xuất trước đây chỉ toast Excel/PDF; nay tải CSV UTF-8 chi tiết đơn theo khoảng ngày đang chọn, dùng `GET /api/v1/restaurants/reports/orders?startDate=&endDate=` đã có, tối đa31ngày/500đơn. Nhãn ghi rõ CSV, không có endpoint PDF/XLSX mới. Tên/comment trong CSV được escape và chống formula injection. Nạp/rút tiền thật chưa tích hợp trong phạm vi demo; số dư/ledger và COD/WALLET vẫn dùng API thật với tiền demo.

Cập nhật security27/11: chủ repo duyệt nâng Next15.5.28/React19.3.1 cho web;5app typecheck và95test hợp đồng đạt. Các điều chỉnh nullable ref/JSX/MotionStyle không đổi endpoint/DTO. Docker build dùng Node22 và thêm build args `BACKEND_URL`, `NEXT_PUBLIC_WS_URL`; URL proxy được đóng vào build, cần truyền đúng môi trường thay vì kỳ vọng đổi runtime env sẽ viết lại rewrite. File env/keystore không được đưa vào build context. Chưa nghiệm thu xong cả5production image; không coi typecheck là build/E2E đã đạt.

Lưu ý số tiền nhà hàng: `restaurantNetEarning + restaurantCommissionAmount` là subtotal món theo snapshot server; không tự gọi tổng này là tiền sau voucher. Voucher cost có thể do platform chịu theo policy hiện có. Dùng số server trả để trình bày, không suy ra commission hiện tại từ hồ sơ quán.

Cập nhật 27/11 (source đã sửa, chưa nghiệm thu image dashboard): thêm `GET /api/v1/orders/dashboard`, chỉ ADMIN, envelope Java chuẩn. `data` gồm `timezone`, `generatedAt`, `stats`, `revenueChartData`, `orderTrendData`, `topRestaurants`, `recentActivities`. Chart có ngày ISO đầy đủ và dùng giờ Việt Nam. `totalRevenue/todayRevenue` là GMV đơn DELIVERED/COMPLETED/PAID theo ngày giao, không phải lợi nhuận platform. Growth so hôm qua có thể null khi mẫu trước bằng 0; không thay null bằng % giả. Số customer/restaurant/driver là các ID từng xuất hiện trong đơn, không phải tổng tài khoản hoặc số driver online. Web refresh mỗi 5 giây. Không còn tải một trang order rồi suy ra tổng hệ thống.

Màn đơn nhà hàng phải dùng `restaurantCommissionAmount` và `restaurantNetEarning` từ response; thiếu số quyết toán hiển thị pending. Không tính lại bằng commission hiện tại: đơn có voucher #58 subtotal 35.000đ/discount 3.500đ có net thực tế 28.000đ. Trường và URL đơn cũ giữ nguyên.

Cập nhật 26/11 cho đợt chốt demo (chưa nghiệm thu browser đầy đủ): web có hộp thông báo bền vững từ `GET /api/v1/notifications?beforeId=&size=50` và `PUT /api/v1/notifications/{id}/read` (204). Phân trang theo cursor, chống lặp bằng `notificationId`; tải lại khi reconnect và xóa state khi đổi tài khoản. Customer, Driver và Restaurant nhận tín hiệu làm mới từ Socket. Super-admin làm mới qua polling và khi lấy lại focus hoặc kết nối mạng. Backend giữ thông báo 30 ngày. Đây không phải thay đổi repo mobile.

Finance super-admin xuất CSV UTF-8 thật từ API ledger hiện có, giữ search/filter và giới hạn 500 dòng, không có endpoint PDF/XLSX mới. Header driver dùng `GET /api/v1/earnings/driver/{driverId}/total`, `data.totalEarnings` là **tổng thu nhập**, không phải riêng hôm nay. Rating đồng bộ nội bộ bằng stable ID/revision; DTO review và URL public giữ nguyên. Rollout rating cần cập nhật cùng Interaction/Auth/Restaurant và migration mới; review legacy thiếu target ID chưa được suy đoán/backfill.

| Phần | Thay đổi cần mang sang mobile |
|---|---|
| HTTP/auth | Bearer trong request nghiệp vụ; refresh cookie HttpOnly xoay vòng; dùng chung một promise refresh cho các request 401; không retry request tài khoản cũ bằng token tài khoản mới |
| Tạo đơn | Bắt buộc `Idempotency-Key`; giữ nguyên key khi retry cùng một lần đặt đơn; hỗ trợ 202 và `workflowStatus` |
| Danh sách đơn | Các API theo customer/driver/restaurant ID dùng page object, không còn mặc định xử lý như mảng |
| Hủy/từ chối | Lý do ở query `reason`, body `{}` |
| Review | Dùng API phân trang; ưu tiên target ID thay tên hiển thị |
| Món/tùy chọn | Wire field Java khác model UI; giữ ID, `isAvailable`, số 0 và tính phân biệt giữa omitted/null |
| Giỏ | Thay toàn bộ giỏ trong POST; option IDs không trùng; chỉ gộp dòng khi dish và option set giống nhau |
| Yêu thích | Danh sách phân trang, filter theo nhà hàng; không chỉ đọc trang đầu rồi suy ra toàn bộ trạng thái |
| Driver KYC | Hồ sơ đã duyệt và revision chờ duyệt riêng; gửi base/version; xử lý 409 bằng reload |
| Socket | JWT ở CONNECT; chờ CONNECTED, hủy đăng ký đúng owner, đăng ký lại sau reconnect/token change |
| Báo cáo | Một số trường không có dữ liệu là `null`, không tự hiển thị thành 0 |

## 2. Base URL, response và kiểu dữ liệu

Cập nhật 24/11/2026 cho ví: URL và DTO không đổi. `GET /wallets/my-wallet` tạo ví số dư 0 an toàn khi gọi đồng thời. `/wallet-transactions/my-transactions` luôn theo JWT; `/wallet-transactions/wallet/{walletId}` chỉ chủ ví hoặc ADMIN; danh sách toàn hệ thống chỉ ADMIN. Query `userId`/`walletId` không chuyển chủ của route `my-*`. Trang lịch sử giới hạn `size=100`, mặc định `createdAt,desc` và ID giảm dần để ổn định khi trùng thời gian. Sort hợp lệ: `id`, `createdAt`, `transactionDate`, `amount`, `balanceAfter`, `transactionType`, `status`, `orderId`; sort khác trả 400. `wallet.user.id` được giữ, `wallet.user.name` có thể null nếu Auth tạm lỗi; UI nên hiển thị theo ID dự phòng. Không có endpoint nạp/rút trực tiếp được mở lại.

Cùng đợt này: `PUT /dishes` cho phép ADMIN sửa món hiện có dù admin không sở hữu nhà hàng. ID nhà hàng của món giữ nguyên; category vẫn phải thuộc nhà hàng đó. Không thêm field hoặc đổi URL; chủ nhà hàng vẫn chỉ sửa cây của mình. Luồng tạo món vẫn dựa trên nhà hàng của tài khoản đăng nhập.

Phần tài chính cần đồng bộ thêm:

- Ví trả `{id,userId,balance}`, không có object `user` lồng bên trong. Riêng giao dịch vẫn có `wallet.user.{id,name}`.
- `GET /wallets/user/{userId}` chỉ ADMIN, trả `data:null` nếu chưa có ví; API này không tạo ví hoặc thay số dư. App thường dùng `/wallets/my-wallet`.
- Admin tìm giao dịch qua `GET /wallet-transactions?search=...`: tối đa 100 ký tự, tìm loại/mô tả, dấu nháy và `%`/`_` được hiểu như chữ thường. Không gửi `wallet.user.name` trong filter: Payment không có quan hệ JPA User để truy vấn tên từ Auth.
- Trang bắt đầu `page=1`; trang tiếp theo là `meta.page + 1`, dừng khi `meta.page >= meta.pages`. Hook web đã sửa lỗi lặp trang đầu.
- `/wallet-transactions/my-transactions` nay áp dụng `filter` thay vì bỏ qua. Ví luôn lấy từ JWT rồi AND với filter; không thể đổi chủ bằng filter OR hoặc ID giao dịch người khác. Driver/nhà hàng gửi tìm kiếm bằng `search`, không chèn mô tả người dùng nhập vào DSL. `transactionId` là ID số nguyên dương chính xác; nếu gửi cả ID và search thì điều kiện là `(ID hoặc search)` bên trong phạm vi ví và filter đã chọn. UI nhà hàng không gọi API khi ô ID không hợp lệ.
- Cú pháp DSL filter sai trả HTTP 400 và envelope lỗi chung; client cần sửa query, không retry như lỗi server 500.
- Chốt Auth cùng ngày: JSON `/auth/account` giữ nguyên; server đối chiếu lại ID/role/session trước khi trả dữ liệu, nên phiên vừa bị thay/thu hồi hoặc email đổi chủ nhận 401. Client tiếp tục xử lý 401 bằng luồng refresh/đổi tài khoản đã có, không dùng DTO của phiên cũ.
- Client đã bỏ `getWalletById`, `addBalance`, `subtractBalance` vì không có route hợp lệ và không có consumer. Không chép các hàm này sang mobile; không mở API thay số dư trực tiếp.

- Web gọi `/api/proxy/api/v1/...`; đây là proxy của Next. **Mobile gọi Gateway trực tiếp**: `http(s)://<backend-host>:8080/api/v1/...`, không thêm `/api/proxy`.
- Android emulator thường đến máy dev qua `10.0.2.2:8080`; máy thật dùng IP LAN của máy chạy Docker và mở firewall thích hợp. `localhost` trên điện thoại là điện thoại. HTTPS/cookie Secure cần được cấu hình và test trên thiết bị thật.
- Response Java có dạng `{statusCode,error,message,data}`. Axios web trả HTTP body qua interceptor; mobile cần tự unwrap đúng **một lần** từ body. `message` có thể là chuỗi hoặc mảng lỗi validation; `data` có thể null.
- ID wire thường là JSON number; nhiều ID trong model UI web là string để render. Không đổi field backend thành string chỉ vì UI web làm vậy. Tiền là `BigDecimal` ở server; không tự tính/sửa giá để vượt validation. Thời gian thường ISO-8601, ngày giấy tờ `YYYY-MM-DD`.

```json
{
  "statusCode": 200,
  "error": null,
  "message": "...",
  "data": {
    "meta": { "page": 1, "pageSize": 20, "total": 42, "pages": 3 },
    "result": []
  }
}
```

Page HTTP bắt đầu từ **1**, size nên 20 và không quá 100. Hook/UI KYC dùng index từ 0 nhưng adapter đã chuyển thành `page + 1` trước khi gửi HTTP. Mobile gọi trực tiếp thì dùng page 1, 2, 3. Encode query bằng URL/query builder; không nối trực tiếp nội dung người dùng vào filter expression.

Lỗi thường gặp: 400 input/validation, 401 token/phiên không hợp lệ, 403 thiếu role/quyền sở hữu, 409 xung đột version/idempotency, 413 tập dữ liệu quá giới hạn, 429 admission/rate limit, 503 dependency chưa sẵn sàng. Không retry mù mọi 4xx; không coi response 2xx là bằng chứng thanh toán đã hoàn tất.

## 3. Đăng nhập, refresh và quyền

| Method/path | Input và output |
|---|---|
| `POST /api/v1/auth/login` | Body `{username,password}`; username là email. Đọc `data.access_token`, `data.user`; nhận cookie `refresh_token` |
| `GET /api/v1/auth/account` | Bearer access token; trả `data.user` |
| `GET /api/v1/auth/refresh` | Gửi cookie, **không gửi bearer cũ**; đọc access token mới và lưu Set-Cookie mới |
| `POST /api/v1/auth/logout` | Bearer hiện tại; backend thu hồi session và xóa cookie |
| `POST /api/v1/auth/register` | Đăng ký mới; public registration chỉ cấp CUSTOMER, không cho client tự chọn ADMIN |
| `POST /api/v1/auth/register/driver` | `{email,password}`; tài khoản DRIVER, xác thực bằng OTP như khách. Web driver: `/onboarding` |
| `POST /api/v1/auth/password/{forgot,check,reset}` | Quên mật khẩu bằng mã 6 số qua email; không cần đăng nhập. Màn hình chung `packages/ui/src/auth` |
| `POST /api/v1/auth/password/change` | Bearer, `{currentPassword,newPassword}`; phiên hiện tại tiếp tục |
| `POST /api/v1/files` | Bearer, multipart `file`+`folder`; `data.fileName` là địa chỉ đầy đủ. JPEG/PNG/WebP, tối đa 5 MB; web tự thu nhỏ ảnh trước khi gửi |

Access token không được persist trong Zustand/localStorage của web; chỉ user info được persist. Mobile cần quyết định kho credential và cookie jar phù hợp nền tảng, không copy Zustand/Next proxy. Refresh cookie là HttpOnly, Secure, Path `/`; không có refresh token trong JSON. Nếu RN networking không giữ/gửi Set-Cookie đúng, refresh sẽ thất bại dù login thành công. **Chưa có bằng chứng tích hợp cookie trên repo mobile mới.**

Backend hiện giữ một session cho mỗi user; login ở nơi khác có thể thu hồi phiên cũ của cùng user. Khi nhiều request 401, chỉ gọi refresh một lần, cho request còn lại chờ; lỗi refresh phải reject tất cả. Response refresh cũ không được ghi đè lần login mới; request của user A không được retry dưới danh tính B. Xem `packages/api/src/http.ts` và `scripts/test-http-refresh.cjs`.

Quyền hiện mint theo tên role `CUSTOMER`, `DRIVER`, `RESTAURANT`, `ADMIN`, chưa phải engine permission đầy đủ từ bảng `permission_role`. ADMIN không mặc nhiên kế thừa toàn bộ nghiệp vụ. Tạo đơn yêu cầu CUSTOMER; online/offline/my-profile yêu cầu DRIVER. API `orders/my-customer` chấp nhận CUSTOMER hoặc ADMIN nhưng chỉ đọc đơn của ID trong JWT. Các API khác vẫn kiểm tra owner/participant, trạng thái, giới hạn ví/KYC.

Local web nhiều cổng trên localhost dùng chung tên refresh cookie; mở nhiều app khác role trong cùng browser profile có thể lẫn phiên sau refresh/reload. Dùng browser profile riêng khi test; **chưa triển khai cookie namespace theo app**. Đây không phải lỗi dữ liệu role cần chữa bằng cách gán tất cả user thành ADMIN.

## 4. Đơn hàng: idempotency, Saga và phân trang

### Tạo đơn

`POST /api/v1/orders`, role CUSTOMER. Header `Idempotency-Key`: 16–100 ký tự `[A-Za-z0-9_-]`; UUID phù hợp. React Native cần UUID provider phù hợp nền tảng, không mặc định có `crypto.randomUUID()` như browser. Scope theo customer. Cùng key/cùng payload là retry; cùng key/payload khác trả 409. Không tạo key mới mỗi lần retry mạng. Payload thay đổi thực sự thì là một lần đặt khác.

```json
{
  "customer": { "id": 18 },
  "restaurant": { "id": 1 },
  "vouchers": [],
  "deliveryAddress": "Dia chi giao hang test",
  "deliveryLatitude": 10.77,
  "deliveryLongitude": 106.69,
  "specialInstructions": "",
  "deliveryFee": 15000,
  "paymentMethod": "COD",
  "orderItems": [
    {
      "dish": { "id": 1 },
      "quantity": 1,
      "orderItemOptions": [{ "menuOption": { "id": 42 } }]
    }
  ]
}
```

Customer ID phải khớp user đang đăng nhập; không cho đặt hộ bằng cách sửa ID. Dish/option phải thuộc nhà hàng/món, có sẵn, đúng min/max. Tối đa 100 dòng, quantity mỗi dòng 1–100, tối đa 30 option/dòng và không trùng ID, tối đa 10 voucher. Giá được server kiểm tra/tính lại; đừng gửi các field nội bộ như driver, paymentStatus, workflowStatus để điều khiển luồng.

Lấy phí trước bằng `POST /api/v1/orders/delivery-fee` với `{restaurantId,deliveryLatitude,deliveryLongitude}`. `deliveryFee` trong ví dụ chỉ minh họa; dùng giá quote thực tế. Route provider có thể trả 503; không tự bịa khoảng cách/phí khi provider hỏng.

Backend trả 201 khi workflow ACTIVE hoặc 202 khi còn xử lý. Client web chấp nhận 200/201/202 để tương thích. Order DTO thêm **`workflowStatus`**, bên cạnh `orderStatus` và `paymentStatus`. `REQUIRES_REVIEW` hoặc REJECTED phải hiện tình trạng cần kiểm tra/lý do; không báo đã thu/hoàn tiền. Poll `GET /api/v1/orders/{id}`/danh sách và nghe notification để theo dõi kết quả.

`vnpayPaymentUrl` có thể null; VNPay sandbox hiện tạm gác, không có bằng chứng end-to-end mới. `vouchers[].code` có thể null. Dòng đơn trả `id`, `quantity`, `priceAtPurchase`, `dish:{id,name,price}`, `orderItemOptions`. Option trả `id`, `menuOption:{id,name,priceAdjustment}` và có thể thêm `optionName`, `priceAtPurchase` từ snapshot. Backend mapper dùng snapshot mua hàng khi có, không yêu cầu danh mục live luôn tồn tại. Đừng suy ra field ảnh của order item từ model dish UI. Dùng `packages/types/src/order-api.ts` và DTO Java làm đối chiếu, không dùng model giao diện làm wire schema.

### Danh sách và thao tác

| Trước | Hiện tại |
|---|---|
| Xử lý `/orders/customer/{id}`, `/driver/{id}`, `/restaurant/{id}` như mảng | Đọc `data.result` và `data.meta`, gửi `page,size,filter` |
| `/orders/customer/{id}/status/{status}` | Dùng `/orders/customer/{id}?filter=orderStatus:'READY'` |
| Body `{cancellationReason}` khi hủy/từ chối | Body `{}`, query `reason=<lý do đã encode>` |

Endpoint theo actor hiện tại:

- `GET /api/v1/orders/my-customer`, `/my-driver`, `/my-restaurant` với `page,size,filter`.
- `PATCH /api/v1/orders/{id}/customer/cancel?reason=...`.
- `PATCH /api/v1/orders/{id}/restaurant/reject?reason=...`.
- Nhận/ready/nhận đơn tài xế/lấy/giao dùng endpoint actor cụ thể trong phụ lục, không PATCH tùy ý `orderStatus`. Các đường cập nhật trạng thái tổng quát cũ bị từ chối.

Ví dụ filter nhiều trạng thái: `orderStatus:'PENDING' or orderStatus:'PREPARING'`. Các trạng thái frontend helper chấp nhận: PENDING, PREPARING, DRIVER_ASSIGNED, READY, PICKED_UP, ARRIVED, DELIVERED, REJECTED. Không suy ra PLACED là trạng thái Java hợp lệ từ comment cũ. Sử dụng equality cho enum thay vì tìm chuỗi gần đúng.

## 5. Món và tùy chọn: giữ đúng wire field

| Wire Java/backend | Model UI web |
|---|---|
| `menuOptionGroups` | `optionGroups` |
| `groupName` | `title` |
| `minChoices`, `maxChoices` | `minSelect`, `maxSelect` |
| `menuOptions` | `options` |
| `priceAdjustment` | `price` của option |
| `isAvailable` | `isAvailable`, phải giữ qua read → edit → write |
| `availabilityQuantity` | Số tồn kho; 0 là giá trị hợp lệ |

`required` UI được suy ra từ minimum, không gửi `required` để thay cho minChoices. Response có thể có `menuOptionGroupCount` để biết còn nhóm chưa được tải đầy đủ. Lấy chi tiết khi cần customize/edit; danh sách không đảm bảo chứa mọi nhóm.

```json
{
  "id": 1,
  "name": "Mon test",
  "price": 60000,
  "availabilityQuantity": 10,
  "menuOptionGroups": [{
    "id": 2,
    "groupName": "Loai soi my",
    "minChoices": 1,
    "maxChoices": 1,
    "menuOptions": [{ "id": 42, "name": "Soi tron", "priceAdjustment": 0, "isAvailable": true }]
  }]
}
```

Endpoint và field category/restaurant dùng đúng request DTO của API tương ứng (`packages/api/src/restaurant/dish.api.ts` và mapper); ví dụ trên chỉ minh họa phần options. ID tạm do UI tạo phải thành null khi tạo mới; giữ ID persisted khi sửa. Không dùng `value || default` làm mất số 0, không tự bật lại option unavailable, không biến trường omitted thành false/0/null ngoài ý muốn. Giá hiển thị khác tiền server quyết định.

## 6. Giỏ và yêu thích

`POST /api/v1/carts` **thay toàn bộ items của giỏ customer + restaurant**, không phải append command. Customer được backend lấy từ JWT, không tin customer ID do client tự chọn.

```json
{
  "restaurant": { "id": 1 },
  "cartItems": [{
    "dish": { "id": 1 }, "quantity": 1,
    "cartItemOptions": [{ "menuOption": { "id": 42 } }]
  }]
}
```

Muốn thêm món, tải giỏ hiện tại và tạo snapshot replacement đúng. Cùng dish và **cùng tập option IDs** thì cộng quantity; khác lựa chọn là dòng riêng. Drawer web có cùng lựa chọn ở `variant`/`addons`/`groups`: phải deduplicate trước khi gửi; nếu cộng cả ba sẽ lỗi `Duplicate menu option`. Sửa nằm ở `features/cart/utils/cart-request.ts`.

Giỏ của một nhà hàng: web dùng `GET /api/v1/carts?page=1&size=1&filter=restaurantId:1`, đọc `data.result[0]` hoặc null, không tải tất cả giỏ để tìm. Backend scope theo owner. Giỏ rỗng bị xóa; reload sau lỗi response để xác định trạng thái vì write có thể đã commit trước lỗi enrich. Cart quote không đồng nghĩa reserve tồn kho; checkout tiếp tục kiểm tra lại.

Favorite: `GET /api/v1/favorites?page=1&size=20&sort=id,desc`, thêm filter `restaurantId : <id>` khi kiểm tra một nhà hàng. Đọc page và tải trang tiếp theo khi cần. Endpoint add/remove giữ nguyên trong `packages/api/src/favorite.ts`. UI favorites đã cập nhật paging và truyền restaurant ID khi kiểm tra trạng thái.

## 7. Review và báo cáo

| Endpoint GET mới/được ưu tiên | Query |
|---|---|
| `/api/v1/reviews/customer/{id}/paginated` | `page=1&size=20` |
| `/api/v1/reviews/order/{id}/paginated` | `page=1&size=20` |
| `/api/v1/reviews/target/paginated` | `reviewTarget=restaurant hoặc driver`, `targetName`, page/size |
| `/api/v1/reviews/target-id` | `reviewTarget`, **`targetId`**, page/size |

Response là page object. Legacy array vẫn tồn tại để tương thích nhưng bị giới hạn 100 kết quả; không dùng để kết luận không còn dữ liệu. Ưu tiên target ID vì nhiều nhà hàng/tài xế có thể trùng tên. Encode tên có tiếng Việt, `&`, `?` bằng query builder.

Create review body chính: `{order:{id},reviewTarget,rating,comment,targetName?}`; server lấy customer/target ID từ đơn, kiểm tra quyền và trạng thái. Rating 1–5. Không tự gán customer hoặc target ID khác để đánh giá hộ. Trường reply/status do owner/admin kiểm soát theo API, không gửi tùy ý trong create.

Báo cáo menu: `averageRating`, `reviewCount`, `trend`, `trendPercent` có thể null; summary review `averageResponseTime` có thể null. Hiện `packages/types/src/report.ts` và UI hiển thị thiếu dữ liệu riêng. Mobile không đổi null thành số liệu 0 hoặc trend giả. Giá trị nullable khác lỗi request.

## 8. Driver profile và KYC có phiên bản

Giữ nguyên casing wire: nhiều field KYC là snake_case qua `@JsonProperty`, trong khi `vehicleDetails`, `codLimit`, `completedTrips`, `averageRating`, `kycEligible`, `kycRevisionState` là camelCase. Tách user ID và driver profile ID; các endpoint revision dùng **profile ID**, không phải user ID.

| Method/path | Payload/response |
|---|---|
| `GET /driver-profiles/my-profile` | DTO riêng chủ hồ sơ; đọc `kycEligible`, `kycRevisionState` |
| `GET /driver-profiles/my-profile/status` | `data.status` |
| `POST /driver-profiles/go-online`, `/go-offline` | Body `{}`; role DRIVER |
| `POST /driver-profiles/{profileId}/kyc-revisions` | `{baseRevisionNumber,expectedVersion,documents}` |
| `GET /driver-profiles/{profileId}/kyc-revisions` | Lịch sử private, HTTP page bắt đầu 1, size 10 trong web |
| `GET /driver-kyc-revisions/pending` | ADMIN, HTTP page bắt đầu 1, size 20 |
| `POST /driver-profiles/{profileId}/kyc-revisions/{revisionId}/review` | ADMIN: `{expectedVersion,decision:"APPROVE" hoặc "REJECT",reason?}` |

Các path trên thêm prefix `/api/v1`. Driver đã duyệt sửa giấy tờ sẽ tạo bản riêng chờ duyệt, bản đang duyệt hợp lệ vẫn được dùng. Khi submit: `baseRevisionNumber = profile.kycRevisionState.activeRevisionNumber`; `expectedVersion = pendingRevision.lockVersion` hoặc null khi chưa có draft. Bản legacy chưa có revision dùng base 0. Không gửi toàn bộ DTO cũ để tránh đè status/earnings/counter.

`kycRevisionState`: `{activeRevisionNumber,legacyApproved,pendingRevision}`. Pending revision có `id,driverProfileId,revisionNumber,baseRevisionId,lockVersion,status,documents,submittedBy,submittedAt,reviewedBy,reviewedAt,reason,reviewSource`. Khi 409: reload hồ sơ/lịch sử và yêu cầu kiểm tra lại chỉnh sửa; không tự thay expectedVersion rồi ghi đè.

Allowlist `documents`:

```text
vehicleDetails, national_id_front, national_id_back, national_id_number, profile_photo,
driver_license_image, driver_license_number, driver_license_class, driver_license_expiry,
bank_name, bank_branch, bank_account_holder, bank_account_number, tax_code, bank_account_image,
vehicle_type, vehicle_brand, vehicle_model, vehicle_license_plate, vehicle_year,
vehicle_registration_image, vehicle_insurance_image, vehicle_insurance_expiry, vehicle_photo,
criminal_record_image, criminal_record_number, criminal_record_issue_date
```

Omitted = giữ giá trị, null = chủ động xóa nếu được phép, 0 không được làm mất. Không gửi approval flags/rejection reason/user/codLimit/reservedOrderId trong documents. `kycEligible`, `kycRevisionState` chỉ đọc. Admin sửa profile thông thường gửi patch field đã đổi + id, không replay counter/status từ DTO cũ. Xem `packages/api/src/driver-kyc.ts`.

Online yêu cầu vị trí, tài khoản/role active, hồ sơ đầy đủ và các nhóm giấy tờ approved/còn hạn. `Approved valid driver documents required` là validation lúc online. Offline chặn khi `reservedOrderId` khác null hoặc status BUSY. Cập nhật 07/11: UI tính online theo **AVAILABLE/UNAVAILABLE/BUSY**, vì BUSY vẫn là một tài xế đang kết nối; thao tác tắt phải gọi `go-offline` và hiển thị lỗi đang giữ đơn, không gọi nhầm `go-online`.

Lỗi SQL concurrent snapshot khi offline trên MariaDB (`Record has changed since last read`) đã có bản sửa source và regression ngày 07/11: online/offline/GPS tự mở transaction READ COMMITTED, vẫn khóa row và giữ projection nguyên tử. Conflict SQL 1020 còn xảy ra ở transaction khác trả envelope 409, cần reload trạng thái; không tự báo thành lỗi giấy tờ hoặc replay lệnh side effect tùy ý. Image đã build trước thay đổi cần rebuild mới áp dụng. Không thay URL/DTO của các API này. Test UI: `pnpm test:driver-availability` kiểm tra dispatch đúng endpoint và không hiển thị thành công/ghi cache OFFLINE khi backend từ chối.

## 9. STOMP, chat và GPS

- SockJS endpoint Gateway: `/ws`. Native STOMP transport phải được kiểm tra trên nền tảng mobile; không giả định URL `/ws` là một raw WebSocket không cần SockJS negotiation.
- CONNECT header: `Authorization: Bearer <access-token>`. Không đặt JWT trong query URL; không log frame CONNECT/token.
- Đợi CONNECTED rồi đăng ký. Khi rớt transport, chuyển trạng thái disconnected; giữ ý định subscribe và đăng ký lại đúng một lần sau reconnect. Đổi token/account thì deactivate client cũ và dọn listener, không phát lại chat/GPS cũ.
- Nhiều màn hình cùng destination phải sở hữu listener riêng; unmount một màn hình không được unsubscribe listener của màn hình khác. Web đã sửa chung trong `packages/socket`.

| Loại | Destination |
|---|---|
| SUBSCRIBE đơn/thông báo | `/user/queue/orders`, `/user/queue/system` |
| SUBSCRIBE vị trí tài xế | `/user/queue/driver-location` |
| SUBSCRIBE chat/typing | `/user/queue/chat/order/{orderId}`, thêm `/typing` |
| SEND chat/typing | `/app/chat/{orderId}`, `/app/typing/{orderId}` |
| SEND GPS tài xế | `/app/driver/location`, payload `{latitude,longitude}` |

Chat/typing chỉ dành cho participant của đơn. GPS yêu cầu DRIVER và điều kiện online/đơn; user ID lấy từ session, không lấy từ payload. Đừng gửi GPS dày hơn khoảng 2 giây/lần. Backend cap payload 8 KiB và 64 subscriptions/session; xử lý lỗi quyền có thể đóng socket. Driver order polling 5 giây vẫn là kênh dự phòng, không chứng minh socket đã hoạt động.

## 10. File frontend đã thay đổi

- HTTP: `packages/api/src/http.ts` — refresh concurrency, timeout, account generation, không bearer tại credential endpoints.
- Orders: `packages/api/src/order/order.api.ts`, `packages/types/src/order-api.ts`, checkout hook/page và order-detail — idempotency, 202/workflow, paging, reason query, snapshot/nullable voucher code.
- Cart: `packages/api/src/cart.ts`, customer cart hook/helper và restaurant page — scoped read, deduplicate options, line identity theo option set.
- Catalog: dish/detail API, dish/restaurant mapper, `packages/types/src/menu.ts` — đúng field và giữ availability/count/zero/omitted.
- Favorites/reviews: API và hooks/pages, restaurant review/report UI — paging, stable target IDs, filter và nullable metrics.
- Driver: API/KYC helper, `packages/types/src/driver.ts`, driver profile/settings/KYC panel, super-admin driver queue/review/edit — revision và patch đúng version.
- Finance UI: nullable/khuyết dữ liệu lịch sử được hiển thị phù hợp; không coi giá trị fallback là ledger thật.
- Socket: `SocketProvider.tsx`, `socket-client.ts` — chờ kết nối/reconnect, ổn định callback, cleanup, không log CONNECT. Driver service worker bypass cache cho GET `/api/proxy/...`.
- Thêm test hợp đồng trong `scripts/test-*.cjs`; chạy bằng `pnpm test:http`, `test:cart`, `test:orders`, `test:reviews`, `test:dishes`, `test:driver-kyc`, `test:driver-profile`, `test:socket`.

## 11. Checklist team mobile

### API Python AI nếu mobile sử dụng

`POST /api/v1/ai/restaurants/{restaurant_id}/insights` dùng bearer; chỉ ADMIN hoặc chủ nhà hàng tương ứng. Service lấy tối đa 50 review liên kết theo target ID, trả `restaurant_id`, `restaurant_name`, `total_reviews_analyzed`, `scope`, `insights`; khi có kết quả phân tích có thêm `analysis:{summary,strengths,improvements,actions}`. Không gửi danh sách review/name từ client để thay nguồn dữ liệu tin cậy. Phải xử lý không có review, quota 429, bận/chưa cấu hình 503, upstream 502 và kết quả cache.

AI là FastAPI: response này **không dùng envelope Java**, lỗi thường ở `detail`. `GET /api/v1/ai/models` yêu cầu ADMIN; `health` chỉ liveness, `ready` kiểm tra dependency/cấu hình nhưng không gọi provider để chứng minh key còn quota. Chưa test provider trả phí trong lần bàn giao.

- [ ] Chọn backend URL đúng emulator/device; thử login và `/auth/account` để đối chiếu email/role thực tế.
- [ ] Test refresh sau reload/app restart/token expiry và nhiều request 401; logout/account switch không lẫn user.
- [ ] Map envelope/page đúng, test trang thứ hai và empty/null/error states.
- [ ] Menu detail giữ IDs, giá điều chỉnh, availability, min/max; không gửi option lặp.
- [ ] Tạo giỏ mới, tăng/giảm/xóa, cùng món khác lựa chọn; kiểm tra lại server response.
- [ ] Quote và tạo COD mới; retry cùng key, payload khác/key cũ trả 409; hỗ trợ 202/REQUIRES_REVIEW.
- [ ] Test restaurant → driver → delivered, kiểm tra role, owner và tiền/status thực tế.
- [ ] KYC submit/review đúng profile ID/base/version, test 409 và expired documents.
- [ ] Chat/GPS: CONNECT auth, reconnect, đổi token, nhiều màn hình cùng subscription, offline/online.
- [ ] Không gọi internal endpoints; không hardcode refresh token, internal credentials hoặc private signing key.

Cập nhật 07/11: 63 test script frontend đạt và cả 5 app customer/driver/restaurant/admin/super-admin đều typecheck sạch. Đã bật lại `typescript.ignoreBuildErrors: false`; chưa chạy đủ production build/lint của cả 5 app. Các mock UI cũ được tách kiểu dữ liệu riêng, DTO backend giữ nguyên; import icon dùng barrel `@repo/ui/icons` hiện có. Không dùng kết quả này để suy ra mobile đã tích hợp xong. Catalog 1.000 VU đã có probe đạt với budget cụ thể, nhưng chưa chứng nhận tải cho mọi API/VNPay/browser.

## 12. Phụ lục endpoint công khai theo source backend

Danh sách dưới đây lấy từ controller Java để tra tên đường dẫn; quyền nghiệp vụ/field chi tiết vẫn theo DTO và annotation trong source. `/internal/` được loại khỏi danh sách vì không dành cho mobile. Path được liệt kê không có nghĩa mọi role đều được gọi hoặc mọi endpoint cũ vẫn được hỗ trợ; `denyAll()` nghĩa là đã đóng.

<!-- ENDPOINT_INVENTORY -->

| Service | HTTP | Path | Gợi ý quyền (vẫn kiểm tra owner/business) |
|---|---|---|---|
| auth | DELETE | `/api/v1/addresses/me/{id}` | `Theo security/service/owner` |
| auth | DELETE | `/api/v1/addresses/{id}` | `Theo security/service/owner` |
| auth | DELETE | `/api/v1/customer-profile/me` | `Theo security/service/owner` |
| auth | DELETE | `/api/v1/customer-profiles/{id}` | `Theo security/service/owner` |
| auth | DELETE | `/api/v1/driver-profiles/{id}` | `hasRole('ADMIN')` |
| auth | DELETE | `/api/v1/permissions/{id}` | `Theo security/service/owner` |
| auth | DELETE | `/api/v1/roles/{id}` | `Theo security/service/owner` |
| auth | DELETE | `/api/v1/users/{id}` | `hasRole('ADMIN')` |
| auth | GET | `/.well-known/jwks.json` | `Theo security/service/owner` |
| auth | GET | `/api/v1/addresses` | `hasRole('ADMIN')` |
| auth | GET | `/api/v1/addresses/customer/{customerId}` | `hasRole('ADMIN')` |
| auth | GET | `/api/v1/addresses/me` | `Theo security/service/owner` |
| auth | GET | `/api/v1/addresses/me/{id}` | `Theo security/service/owner` |
| auth | GET | `/api/v1/addresses/{id}` | `hasRole('ADMIN')` |
| auth | GET | `/api/v1/auth/account` | `Theo security/service/owner` |
| auth | GET | `/api/v1/auth/refresh` | `Theo security/service/owner` |
| auth | GET | `/api/v1/customer-profile/me` | `Theo security/service/owner` |
| auth | GET | `/api/v1/customer-profiles` | `hasRole('ADMIN')` |
| auth | GET | `/api/v1/customer-profiles/user/{userId}` | `hasRole('ADMIN')` |
| auth | GET | `/api/v1/customer-profiles/{id}` | `hasRole('ADMIN')` |
| auth | GET | `/api/v1/driver-kyc-revisions/pending` | `hasRole('ADMIN')` |
| auth | GET | `/api/v1/driver-profiles` | `hasRole('ADMIN')` |
| auth | GET | `/api/v1/driver-profiles/count` | `hasAnyRole('ADMIN', 'INTERNAL_ORDER')` |
| auth | GET | `/api/v1/driver-profiles/my-profile` | `hasRole('DRIVER')` |
| auth | GET | `/api/v1/driver-profiles/my-profile/status` | `hasRole('DRIVER')` |
| auth | GET | `/api/v1/driver-profiles/user/{userId}` | `hasRole('ADMIN') or @authAccess.self(#userId)` |
| auth | GET | `/api/v1/driver-profiles/{id}` | `@authAccess.driverProfile(#id)` |
| auth | GET | `/api/v1/driver-profiles/{profileId}/kyc-revisions` | `@authAccess.driverProfile(#profileId)` |
| auth | GET | `/api/v1/email/check` | `Theo security/service/owner` |
| auth | GET | `/api/v1/permissions` | `Theo security/service/owner` |
| auth | GET | `/api/v1/roles` | `Theo security/service/owner` |
| auth | GET | `/api/v1/roles/{id}` | `Theo security/service/owner` |
| auth | GET | `/api/v1/users` | `hasRole('ADMIN') or @authAccess.self(#id) or hasAnyRole('INTERNAL_ORDER', 'INTERNAL_PAYMENT', 'INTERNAL_RESTAURANT', 'INTERNAL_COMMUNICATION', 'INTERNAL_INTERACTION', 'INTERNAL_CART')` |
| auth | GET | `/api/v1/users/email/{email}` | `hasRole('ADMIN') or @authAccess.self(#user.id)` |
| auth | GET | `/api/v1/users/role/{roleName}` | `Theo security/service/owner` |
| auth | GET | `/api/v1/users/{id}` | `hasRole('ADMIN') or @authAccess.selfEmail(#email) or hasAnyRole('INTERNAL_ORDER', 'INTERNAL_PAYMENT', 'INTERNAL_RESTAURANT', 'INTERNAL_COMMUNICATION', 'INTERNAL_CART', 'INTERNAL_INTERACTION')` |
| auth | POST | `/api/v1/addresses` | `hasRole('ADMIN')` |
| auth | POST | `/api/v1/addresses/me` | `Theo security/service/owner` |
| auth | POST | `/api/v1/auth/login` | `Theo security/service/owner` |
| auth | POST | `/api/v1/auth/logout` | `Theo security/service/owner` |
| auth | POST | `/api/v1/auth/register` | `Theo security/service/owner` |
| auth | POST | `/api/v1/customer-profile/me` | `Theo security/service/owner` |
| auth | POST | `/api/v1/customer-profiles` | `hasRole('ADMIN')` |
| auth | POST | `/api/v1/driver-profiles` | `hasAnyRole('ADMIN', 'DRIVER')` |
| auth | POST | `/api/v1/driver-profiles/go-offline` | `hasRole('DRIVER')` |
| auth | POST | `/api/v1/driver-profiles/go-online` | `hasRole('DRIVER')` |
| auth | POST | `/api/v1/driver-profiles/validate-drivers` | `hasRole('INTERNAL_ORDER')` |
| auth | POST | `/api/v1/driver-profiles/{profileId}/kyc-revisions` | `hasAnyRole('DRIVER','ADMIN') and @authAccess.driverProfile(#profileId)` |
| auth | POST | `/api/v1/driver-profiles/{profileId}/kyc-revisions/{revisionId}/review` | `hasRole('ADMIN')` |
| auth | POST | `/api/v1/email/resend` | `Theo security/service/owner` |
| auth | POST | `/api/v1/email/verify-otp` | `Theo security/service/owner` |
| auth | POST | `/api/v1/permissions` | `Theo security/service/owner` |
| auth | POST | `/api/v1/roles` | `Theo security/service/owner` |
| auth | PUT | `/api/v1/addresses` | `hasRole('ADMIN')` |
| auth | PUT | `/api/v1/addresses/me/{id}` | `Theo security/service/owner` |
| auth | PUT | `/api/v1/customer-profile/me` | `Theo security/service/owner` |
| auth | PUT | `/api/v1/customer-profiles` | `hasRole('ADMIN')` |
| auth | PUT | `/api/v1/driver-profiles` | `@authAccess.driverProfile(#driverProfile.id)` |
| auth | PUT | `/api/v1/driver-profiles/user/{userId}/increment-completed-trips` | `hasRole('INTERNAL_ORDER')` |
| auth | PUT | `/api/v1/driver-profiles/user/{userId}/status` | `hasRole('INTERNAL_ORDER')` |
| auth | PUT | `/api/v1/permissions` | `Theo security/service/owner` |
| auth | PUT | `/api/v1/roles` | `Theo security/service/owner` |
| auth | PUT | `/api/v1/users` | `hasRole('ADMIN')` |
| auth | PUT | `/api/v1/users/{id}/active` | `hasAnyRole('ADMIN', 'INTERNAL_PAYMENT', 'INTERNAL_ORDER')` |
| cart | DELETE | `/api/v1/carts/{id}` | `Theo security/service/owner` |
| cart | GET | `/api/v1/carts` | `Theo security/service/owner` |
| cart | GET | `/api/v1/carts/customer/{customerId}` | `Theo security/service/owner` |
| cart | GET | `/api/v1/carts/my-carts` | `Theo security/service/owner` |
| cart | GET | `/api/v1/carts/{id}` | `Theo security/service/owner` |
| cart | POST | `/api/v1/carts` | `Theo security/service/owner` |
| communication | GET | `/api/v1/chat/order/{orderId}` | `Theo security/service/owner` |
| communication | GET | `/api/v1/chat/order/{orderId}/count` | `Theo security/service/owner` |
| communication | GET | `/api/v1/chat/order/{orderId}/unread` | `Theo security/service/owner` |
| communication | PUT | `/api/v1/chat/order/{orderId}/read` | `Theo security/service/owner` |
| communication | GET | `/api/v1/notifications` | `Inbox của JWT hiện tại, cursor beforeId/size` |
| communication | PUT | `/api/v1/notifications/{id}/read` | `Chỉ chủ notification; 204 không body` |
| interaction | DELETE | `/api/v1/favorites/{id}` | `Theo security/service/owner` |
| interaction | DELETE | `/api/v1/reviews/{id}` | `Theo security/service/owner` |
| interaction | GET | `/api/v1/favorites` | `Theo security/service/owner` |
| interaction | GET | `/api/v1/favorites/my-favorites` | `Theo security/service/owner` |
| interaction | GET | `/api/v1/favorites/{id}` | `Theo security/service/owner` |
| interaction | GET | `/api/v1/reviews` | `Theo security/service/owner` |
| interaction | GET | `/api/v1/reviews/customer/{customerId}` | `Theo security/service/owner` |
| interaction | GET | `/api/v1/reviews/customer/{customerId}/paginated` | `Theo security/service/owner` |
| interaction | GET | `/api/v1/reviews/my-restaurant` | `Theo security/service/owner` |
| interaction | GET | `/api/v1/reviews/order/{orderId}` | `Theo security/service/owner` |
| interaction | GET | `/api/v1/reviews/order/{orderId}/paginated` | `Theo security/service/owner` |
| interaction | GET | `/api/v1/reviews/target` | `Theo security/service/owner` |
| interaction | GET | `/api/v1/reviews/target-id` | `Theo security/service/owner` |
| interaction | GET | `/api/v1/reviews/target/paginated` | `Theo security/service/owner` |
| interaction | GET | `/api/v1/reviews/{id}` | `Theo security/service/owner` |
| interaction | POST | `/api/v1/favorites` | `Theo security/service/owner` |
| interaction | POST | `/api/v1/interaction/batch-scores` | `Theo security/service/owner` |
| interaction | POST | `/api/v1/reviews` | `Theo security/service/owner` |
| interaction | PUT | `/api/v1/reviews` | `Theo security/service/owner` |
| order | DELETE | `/api/v1/orders/{id}` | `denyAll()` |
| order | GET | `/api/v1/earnings/driver/{driverId}/total` | `@orderAccess.self(#driverId)` |
| order | GET | `/api/v1/earnings/order/{orderId}` | `@orderAccess.read(#orderId)` |
| order | GET | `/api/v1/earnings/restaurant/{restaurantId}/total` | `@orderAccess.restaurant(#restaurantId)` |
| order | GET | `/api/v1/orders` | `hasRole('ADMIN')` |
| order | GET | `/api/v1/orders/customer/{customerId}` | `@orderAccess.self(#customerId)` |
| order | GET | `/api/v1/orders/driver/{driverId}` | `@orderAccess.self(#driverId)` |
| order | GET | `/api/v1/orders/driver/{driverId}/active` | `@orderAccess.self(#driverId)` |
| order | GET | `/api/v1/orders/my-customer` | `hasAnyRole('CUSTOMER','ADMIN')` |
| order | GET | `/api/v1/orders/my-driver` | `hasAnyRole('DRIVER','ADMIN')` |
| order | GET | `/api/v1/orders/my-restaurant` | `hasAnyRole('RESTAURANT','ADMIN')` |
| order | GET | `/api/v1/orders/my-restaurant/status/{status}` | `hasAnyRole('RESTAURANT','ADMIN')` |
| order | GET | `/api/v1/orders/restaurant/{restaurantId}` | `@orderAccess.restaurant(#restaurantId)` |
| order | GET | `/api/v1/orders/restaurant/{restaurantId}/date-range` | `@orderAccess.restaurant(#restaurantId)` |
| order | GET | `/api/v1/orders/restaurant/{restaurantId}/status/{status}` | `@orderAccess.restaurant(#restaurantId)` |
| order | GET | `/api/v1/orders/{id}` | `@orderAccess.read(#id)` |
| order | PATCH | `/api/v1/orders/{id}/assign-driver` | `@orderAccess.owner(#id)` |
| order | PATCH | `/api/v1/orders/{id}/customer/cancel` | `@orderAccess.customer(#id)` |
| order | PATCH | `/api/v1/orders/{id}/driver/accept` | `@orderAccess.driver(#id)` |
| order | PATCH | `/api/v1/orders/{id}/driver/arrived` | `@orderAccess.driver(#id)` |
| order | PATCH | `/api/v1/orders/{id}/driver/delivered` | `@orderAccess.driver(#id)` |
| order | PATCH | `/api/v1/orders/{id}/driver/picked-up` | `@orderAccess.driver(#id)` |
| order | PATCH | `/api/v1/orders/{id}/driver/reject` | `@orderAccess.driver(#id)` |
| order | PATCH | `/api/v1/orders/{id}/restaurant/accept` | `@orderAccess.owner(#id)` |
| order | PATCH | `/api/v1/orders/{id}/restaurant/ready` | `@orderAccess.owner(#id)` |
| order | PATCH | `/api/v1/orders/{id}/restaurant/reject` | `@orderAccess.owner(#id)` |
| order | POST | `/api/v1/orders` | `hasRole('CUSTOMER')` |
| order | POST | `/api/v1/orders/delivery-fee` | `Theo security/service/owner` |
| order | PUT | `/api/v1/orders` | `denyAll()` |
| payment | DELETE | `/api/v1/vouchers/{id}` | `Theo security/service/owner` |
| payment | GET | `/api/v1/payment/calculate-commissions` | `Theo security/service/owner` |
| payment | GET | `/api/v1/payment/vnpay/callback` | `denyAll()` |
| payment | GET | `/api/v1/vouchers` | `Theo security/service/owner` |
| payment | GET | `/api/v1/vouchers/code/{code}` | `Theo security/service/owner` |
| payment | GET | `/api/v1/vouchers/restaurant/{restaurantId}` | `hasRole('ADMIN')` |
| payment | GET | `/api/v1/vouchers/{id}` | `Theo security/service/owner` |
| payment | GET | `/api/v1/wallet-transactions` | `@paymentAccess.canReadWallet(#walletId)` |
| payment | GET | `/api/v1/wallet-transactions/my-transactions` | `Theo security/service/owner` |
| payment | GET | `/api/v1/wallet-transactions/wallet/{walletId}` | `Theo security/service/owner` |
| payment | GET | `/api/v1/wallets/my-wallet` | `Theo security/service/owner` |
| payment | POST | `/api/v1/payment/calculate-discount` | `hasAuthority('ROLE_INTERNAL_ORDER')` |
| payment | POST | `/api/v1/payment/cod/delivery` | `denyAll()` |
| payment | POST | `/api/v1/payment/initiate` | `Theo security/service/owner` |
| payment | POST | `/api/v1/payment/refund` | `Theo security/service/owner` |
| payment | POST | `/api/v1/vouchers` | `hasRole('ADMIN')` |
| payment | POST | `/api/v1/vouchers/all-restaurants` | `hasRole('ADMIN')` |
| payment | POST | `/api/v1/wallet-transactions/deposit` | `denyAll()` |
| payment | POST | `/api/v1/wallet-transactions/withdraw` | `hasRole('ADMIN')` |
| payment | PUT | `/api/v1/vouchers` | `Theo security/service/owner` |
| restaurant | DELETE | `/api/v1/dish-categories/{id}` | `Theo security/service/owner` |
| restaurant | DELETE | `/api/v1/dishes/{id}` | `Theo security/service/owner` |
| restaurant | DELETE | `/api/v1/menu-option-groups/{id}` | `Theo security/service/owner` |
| restaurant | DELETE | `/api/v1/menu-options/{id}` | `Theo security/service/owner` |
| restaurant | DELETE | `/api/v1/restaurant-types/{id}` | `Theo security/service/owner` |
| restaurant | DELETE | `/api/v1/restaurants/{id}` | `Theo security/service/owner` |
| restaurant | GET | `/api/v1/dish-categories` | `Theo security/service/owner` |
| restaurant | GET | `/api/v1/dish-categories/restaurant/{restaurantId}` | `Theo security/service/owner` |
| restaurant | GET | `/api/v1/dish-categories/{id}` | `Theo security/service/owner` |
| restaurant | GET | `/api/v1/dishes` | `Theo security/service/owner` |
| restaurant | GET | `/api/v1/dishes/category/{categoryId}` | `Theo security/service/owner` |
| restaurant | GET | `/api/v1/dishes/restaurant/{restaurantId}` | `Theo security/service/owner` |
| restaurant | GET | `/api/v1/dishes/{id}` | `Theo security/service/owner` |
| restaurant | GET | `/api/v1/menu-option-groups` | `Theo security/service/owner` |
| restaurant | GET | `/api/v1/menu-option-groups/dish/{dishId}` | `Theo security/service/owner` |
| restaurant | GET | `/api/v1/menu-option-groups/{id}` | `Theo security/service/owner` |
| restaurant | GET | `/api/v1/menu-options` | `Theo security/service/owner` |
| restaurant | GET | `/api/v1/menu-options/group/{groupId}` | `Theo security/service/owner` |
| restaurant | GET | `/api/v1/menu-options/{id}` | `Theo security/service/owner` |
| restaurant | GET | `/api/v1/restaurant-types` | `Theo security/service/owner` |
| restaurant | GET | `/api/v1/restaurants` | `Theo security/service/owner` |
| restaurant | GET | `/api/v1/restaurants/my-restaurant` | `Theo security/service/owner` |
| restaurant | GET | `/api/v1/restaurants/my-restaurant/menu` | `Theo security/service/owner` |
| restaurant | GET | `/api/v1/restaurants/my-restaurant/status` | `Theo security/service/owner` |
| restaurant | GET | `/api/v1/restaurants/nearby` | `Theo security/service/owner` |
| restaurant | GET | `/api/v1/restaurants/reports/full` | `Theo security/service/owner` |
| restaurant | GET | `/api/v1/restaurants/reports/menu` | `Theo security/service/owner` |
| restaurant | GET | `/api/v1/restaurants/reports/orders` | `Theo security/service/owner` |
| restaurant | GET | `/api/v1/restaurants/reports/revenue` | `Theo security/service/owner` |
| restaurant | GET | `/api/v1/restaurants/reports/reviews` | `Theo security/service/owner` |
| restaurant | GET | `/api/v1/restaurants/slug/{slug}` | `Theo security/service/owner` |
| restaurant | GET | `/api/v1/restaurants/{id}` | `Theo security/service/owner` |
| restaurant | GET | `/api/v1/restaurants/{id}/commission` | `Theo security/service/owner` |
| restaurant | GET | `/api/v1/restaurants/{id}/distance` | `Theo security/service/owner` |
| restaurant | GET | `/api/v1/restaurants/{id}/menu` | `Theo security/service/owner` |
| restaurant | POST | `/api/v1/dish-categories` | `Theo security/service/owner` |
| restaurant | POST | `/api/v1/dishes` | `Theo security/service/owner` |
| restaurant | POST | `/api/v1/menu-option-groups` | `Theo security/service/owner` |
| restaurant | POST | `/api/v1/menu-options` | `Theo security/service/owner` |
| restaurant | POST | `/api/v1/restaurant-types` | `Theo security/service/owner` |
| restaurant | POST | `/api/v1/restaurants` | `Theo security/service/owner` |
| restaurant | POST | `/api/v1/restaurants/close` | `Theo security/service/owner` |
| restaurant | POST | `/api/v1/restaurants/open` | `Theo security/service/owner` |
| restaurant | POST | `/api/v1/restaurants/{id}/approve` | `Theo security/service/owner` |
| restaurant | POST | `/api/v1/restaurants/{restaurantId}/quote` | `Theo security/service/owner` |
| restaurant | PUT | `/api/v1/dish-categories` | `Theo security/service/owner` |
| restaurant | PUT | `/api/v1/dishes` | `Theo security/service/owner` |
| restaurant | PUT | `/api/v1/menu-option-groups` | `Theo security/service/owner` |
| restaurant | PUT | `/api/v1/menu-options` | `Theo security/service/owner` |
| restaurant | PUT | `/api/v1/restaurant-types` | `Theo security/service/owner` |
| restaurant | PUT | `/api/v1/restaurants` | `Theo security/service/owner` |
| restaurant | PUT | `/api/v1/restaurants/my-restaurant` | `Theo security/service/owner` |
| system-config | DELETE | `/api/v1/system-configurations/{id}` | `Theo security/service/owner` |
| system-config | GET | `/api/v1/system-configurations` | `Theo security/service/owner` |
| system-config | GET | `/api/v1/system-configurations/key/{configKey}` | `Theo security/service/owner` |
| system-config | GET | `/api/v1/system-configurations/{id}` | `Theo security/service/owner` |
| system-config | POST | `/api/v1/system-configurations` | `Theo security/service/owner` |
| system-config | PUT | `/api/v1/system-configurations` | `Theo security/service/owner` |
# Cập nhật 07/11: tách phiên giữa các app web

- Web gửi `X-Eatzy-App`: `customer`, `driver`, `restaurant`, `admin` hoặc `super-admin`, được cố định trong `next.config.mjs` từng app. Shared HTTP tự gửi header cho cả login, refresh và logout.
- Auth dùng cookie HttpOnly/Secure/Path=/ tên `refresh_token_<app>`. Không dùng cookie của app khác hoặc cookie cũ nếu đã có header. Sau cập nhật, khởi động lại `npm run dev` và đăng nhập lại từng app một lần.
- Header chỉ chọn nơi lưu cookie, **không cấp quyền**. JWT vẫn chứa quyền của tài khoản DB. Đăng nhập lại **cùng tài khoản** vẫn thay phiên cũ theo chính sách một phiên/tài khoản hiện tại; tách cookie không đổi chính sách này.
- Shared HTTP bỏ response thành công còn đang bay của phiên cũ nếu người dùng đã đổi tài khoản; dữ liệu tài khoản cũ không được cập nhật vào UI của phiên mới.
- Client không gửi header (mobile/legacy) tiếp tục dùng `refresh_token`; URL, JSON và refresh rotation giữ nguyên. Mobile mới phải lưu và gửi lại cookie khi refresh, không đọc refresh token từ JSON.
- Service worker của 3 app PWA (customer, driver, restaurant) dùng NetworkOnly cho `/api/proxy/**`, tránh trả dữ liệu riêng tư từ cache sau khi đổi tài khoản. Admin/super-admin không cấu hình service worker. Phần PWA cần build mới để cập nhật worker đang cài.

Tối ưu backend 23/11: các trang `/api/v1/users`, `/api/v1/customer-profiles` và `/api/v1/driver-profiles` đọc projection thay vì nạp cả cây entity. Giữ nguyên URL, quyền truy cập, envelope, field DTO, filter/sort/phân trang và quy tắc KYC; mobile/web không cần đổi request hoặc tên field vì tối ưu này.

## API mới: notification inbox khi offline

- `GET /api/v1/notifications?size=50&beforeId=123`: JWT bắt buộc; không gửi email/userId để chọn chủ. `size` từ 1 đến 100; lần đầu bỏ `beforeId`, trang sau dùng `data.nextBeforeId`. Response giữ envelope Java, `data = {items,nextBeforeId,hasMore}`; sắp xếp ID giảm dần.
- Quyền sở hữu và dedup inbox dùng **user ID cố định trong JWT**, không dùng email. Đổi/reuse email không chuyển lịch sử cho tài khoản khác. Migration Communication V3 giữ nguyên các dòng V2 chưa xác định được user ID nhưng không trả chúng qua API; cần đối soát riêng, không tự gán theo email. Redis fanout của order/system cũng mang ID nội bộ để chặn gửi nhầm vào phiên mới dùng lại email. URL/DTO và destination socket của client giữ nguyên.
- Mỗi item: `{id,notification,createdAt,readAt}`. `notification` giữ các field socket hiện có (`type`, `message`, `timestamp`, `destination`, `orderId`, `orderStatus`, `data` hoặc `title`,`severity`) và thêm `notificationId` trùng `id`. Các field tùy loại thông báo; không giả định mọi thông báo đều có orderId.
- `PUT /api/v1/notifications/{id}/read`: đánh dấu đã đọc, trả **204 không body**. Gọi lặp giữ thời điểm đọc đầu tiên. ID không tồn tại/khác chủ cùng trả 204, không tiết lộ chủ khác. Web có `notificationApi.list()`/`markRead()` trong `@repo/api`.
- Order/system notification từ Kafka được lưu SQL trước khi đẩy socket. Inbox giữ 30 ngày, cleanup mỗi lượt tối đa 500 bản ghi. Chat/GPS không lưu trong inbox này; chat tiếp tục có lịch sử riêng.
- Socket vẫn có thể giao lặp: client dùng `notificationId` để gộp với inbox; không suy luận trạng thái đơn hiện tại từ thứ tự thông báo cũ, hãy tải lại Order API. Web Customer, Driver và Restaurant làm mới inbox khi kết nối lại. Xem contract cập nhật đơn ngày 10/12 bên dưới.
- Chống trùng theo `event-id` outbox và người nhận; event cũ thiếu header dùng topic/partition/offset. Khi replay DLT phải giữ header `event-id`; nếu thiếu, bản sao ở offset mới có thể tạo notification mới. Retention cũng là giới hạn lưu dedup, không cam kết chống replay vô thời hạn hoặc email exactly-once.

Gateway trả envelope Java 503 khi không kết nối được downstream, 504 khi timeout. Không tự gửi lại lệnh tạo/sửa dữ liệu khi nhận các lỗi này: timeout có thể xảy ra sau khi backend đã commit. Với Order, kiểm tra trạng thái hoặc gửi lại đúng Idempotency-Key của intent cũ. DTO danh sách user không đổi sau tối ưu projection. Driver BUSY phải tiếp tục gửi GPS và dùng go-offline khi tắt trạng thái; backend vẫn từ chối offline nếu đang giữ đơn.

## Voucher — cập nhật 24/11/2026

- URL/envelope/DTO đọc giữ nguyên. Ghi voucher chỉ dành cho ADMIN. `POST /api/v1/vouchers` nhận `restaurantIds:[2,3]`; `[]` là toàn bộ nhà hàng. Backend vẫn nhận legacy `restaurants:[{id:2},{id:3}]`; hai field cùng gửi phải thống nhất scope.
- `totalQuantity` khi POST là stock ban đầu; khi **PUT là delta tăng/giảm**, ví dụ `{id:7,totalQuantity:-2}` giảm 2, `{id:7,totalQuantity:0}` giữ nguyên. Không gửi tổng mới ở PUT. Không đổi voucher unlimited thành limited bằng delta. `remainingQuantity` và `version` do server quản lý.
- PUT chỉ đổi field có giá trị; `{id:7,active:false}` tắt voucher, `{id:7,code:"NEW"}` không tự bật lại active. Web đã bỏ endpoint toggle không tồn tại, dùng GET hiện tại rồi PUT active rõ ràng. DELETE tắt voucher, giữ identity để đối soát/hoàn.
- Quote `POST /api/v1/payment/calculate-discount` tối đa 20 ID; không gửi số âm hoặc tiền có hơn 2 số lẻ. Discount FIXED/PERCENTAGE cộng dồn tối đa subtotal; FREESHIP cộng dồn tối đa deliveryFee và `discountValue` của mã. Tổng discount có thể lớn hơn subtotal khi phí giao lớn; dùng giá server, không tự cap lại theo subtotal trên mobile.
- Capture kiểm tra lại scope, ngày, stock, usage và số tiền. Quote có thể thay đổi trước checkout; cần tải lại quote khi bị từ chối. Order vẫn yêu cầu tổng tiền >0. Body voucher/quote/participant tối đa 64 KiB. Backend Payment replicas cần cùng policy quote/capture khi rollout.
- `pnpm test:vouchers` kiểm tra payload scope/delta, field server-owned và active update. Không có thay đổi repo mobile trong đợt này.


Cập nhật nghiệm thu 28/11: `DELETE /api/v1/vouchers/{id}` vô hiệu hóa voucher và giữ lịch sử, không xóa vĩnh viễn; UI đổi thông báo theo hành vi này. Khách mới có thể chưa có customer profile: GET `/api/v1/customer-profile/me` trả400 với message `Customer profile not found for current user`; FE coi đúng trường hợp này là hồ sơ chưa tạo, lần lưu đầu POST vào cùng URL, các lần sau PUT. Cache hồ sơ tách theo user ID; các lỗi403/503 vẫn là lỗi, không được coi là hồ sơ trống. API/DTO backend giữ nguyên.

Request ghi hồ sơ customer dùng `dateOfBirth` (camelCase), response vẫn là `date_of_birth`. Bỏ `gender` khi chưa chọn, không gửi chuỗi rỗng. Backend self-profile chỉ cập nhật tên/điện thoại/giới tính/địa chỉ và ngày sinh/quê quán; ID/email/role/password/session do client chèn không được áp dụng. Sau lưu, web refetch cả hồ sơ và auth/account để tên hiển thị nhất quán. Đã nghiệm thu runtime C02: tài khoản mới POST lần đầu, PUT lần sau, reload giữ đúng tên/ngày sinh/quê quán; đổi tài khoản không dùng lại hồ sơ cũ.

Nghiệm thu 29/11: hồ sơ cuối đã qua 6 regression FE và 200 test backend liên quan; JAR/image Auth và customer chạy đồng bộ. C07 tải vẫn tạm gác. Trạng thái tổng ở `../eatzy-microservices/TIEN_DO_HOAN_THIEN.md`.

Cập nhật chat 29/11: URL/DTO/destination STOMP giữ nguyên. Shared socket trả boolean từ publish xuyên suốt tới hook; khi mất kết nối hoặc publish thất bại, customer/driver giữ nội dung soạn và hiển thị lỗi để người dùng thử lại. Bỏ timer 300 ms tự gán trạng thái sent: publish thành công chỉ là giao cho transport, không chứng minh server đã lưu hay đối phương đã đọc. Không tự phát lại tin nhắn khi reconnect. Mỗi lần CONNECT tải bù lịch sử; hợp nhất với tin đến trong lúc request đang chạy, bỏ response của hội thoại/phiên đã rời. Browser đã thử chat hai chiều, reload, ngắt/khôi phục Communication, giữ/gửi lại bản nháp và thay phiên driver; vị trí dùng tọa độ demo cố định, không phải GPS thiết bị thật.

UI đơn hàng dùng `workflowStatus` để phân biệt Saga đang xử lý với hoàn tất: hủy chưa `CANCELLED` chỉ hiện đang xử lý; driver khóa thao tác khi workflow kết thúc bằng `_PENDING`. Thanh kéo đặt lại sau request để chuyển bước hoặc thử lại khi lỗi. Shared confirmation hiển thị phía trên drawer đơn hàng. Không thay URL hay field backend; mobile cần giữ cùng cách hiểu trạng thái.

Order API trả `driverNetEarning`, `driverCommissionAmount`, `restaurantNetEarning`, `restaurantCommissionAmount` từ snapshot đã chốt khi chưa có earnings summary; sau quyết toán lấy summary. Không tính lại theo commission config hiện tại cho đơn đã chốt. Field/URL giữ nguyên, các đơn lịch sử thiếu snapshot vẫn có thể trả null. Ví dụ đơn66 phí giao18.000đ, tài xế15.300đ dù cấu hình commission sau đó đổi; UI cần ưu tiên số backend và không coi số dự kiến là tiền đã quyết toán.

Nghiệm thu cuối29/11: UI giao66 và đánh giá quán/tài xế thành công; UI rating quán tự hội tụ sau tạo/sửa/xóa trong1,803/1,808/1,348giây. CSV xuất từ UI có11dòng,4đơn giao/7hủy, GMV214.500đ, khớp DB. 39 regression FE và typecheck5app đạt. Không đổi API để thực hiện các sửa UI này; không sửa repo mobile trong đợt này.

Báo cáo Overview tính tỷ lệ hoàn thành/hủy/đang xử lý từ số đơn tương ứng, không suy ra hoàn thành bằng `100% - hủy`. Lỗi dependency hiển thị thông báo và Thử lại; đã thử dừng/khôi phục Interaction trên môi trường demo và tải lại thành công. Không hiển thị tăng trưởng giả.

## 2026-12-10 · Contract cập nhật đơn qua WebSocket

- Restaurant và Driver kết nối SockJS/STOMP qua Gateway `/ws` với access JWT ở frame `CONNECT`. Cả hai đăng ký `/user/queue/orders` của người dùng đã xác thực. Restaurant cũng dùng tín hiệu Socket để làm mới inbox thông báo như Customer và Driver.
- Sự kiện đơn là tín hiệu làm mới. Hai app lấy trạng thái hiện tại từ `GET /api/v1/orders/my-restaurant` hoặc `GET /api/v1/orders/my-driver`. Cùng một sự kiện có thể đến nhiều lần. Đơn ở `READY` vẫn có thể phát sự kiện với trạng thái cũ và mới giống nhau khi tài xế xác nhận nhận đơn.
- Làm mới danh sách trên mỗi sự kiện, sau STOMP `CONNECTED`, khi quay lại tab và khi mạng kết nối lại. HTTP polling dự phòng mỗi 5 giây khi mất Socket và đối soát mỗi 30 giây khi đang kết nối, theo cơ chế ưu tiên tab đang hiển thị của React Query.
- Socket sống ở layout cấp app. Điều hướng giữa màn hình hoặc ẩn tab không chủ động đóng kết nối. Client dùng Web Worker cho heartbeat gửi đi khi broker có thương lượng, thiết lập thời hạn handshake và khôi phục subscription khi kết nối lại. Trình duyệt hoặc hệ điều hành có thể tạm ngưng tab. Khi trang hoạt động lại, client ưu tiên thử kết nối ngay nếu transport đã mất, đồng thời lấy lại trạng thái qua HTTP.
- Thay đổi access token qua đăng nhập, đăng xuất hoặc HTTP refresh được chuyển tới Socket ngay qua subscription nội bộ. JWT cũ và phiên đã thu hồi vẫn chịu kiểm tra của backend.
- Order DTO thêm `assignedAt` và `driverOfferExpiresAt` dạng ISO 8601 hoặc `null`. `assignedAt` có giá trị khi tài xế đang được mời xác nhận, kể cả đơn `READY`. Sau khi tài xế nhận, hai giá trị về `null` và Driver chuyển đơn sang giao diện đang chạy. Restaurant phân biệt *Awaiting acceptance* và *Driver accepted*.
- Bộ đếm dùng `driverOfferExpiresAt` cùng thời hạn với job backend. Với backend cũ thiếu field, UI dùng 30 giây kể từ khi hiện lời mời. Khi số giây về 0, UI chờ trạng thái cập nhật từ server. Backend tiếp tục tự nhận theo cấu hình và nút vuốt tiếp tục gửi xác nhận thủ công.
- Cách kiểm tra tích hợp: để Restaurant mở ở tab nền, nhận một đơn ở Driver rồi quay lại Restaurant. Trạng thái phải cập nhật mà không tải lại trang. Sau đó ngắt mạng, kết nối lại và kiểm tra một lần cập nhật. Trong Driver, bộ đếm của cùng lời mời tiếp tục giảm khi dữ liệu được làm mới.

## 2026-12-11 · Chuông thông báo

- Customer, Driver và Restaurant mở inbox từ chuông trong giao diện chính. Chuông nạp dữ liệu sau khi xác thực tài khoản và đặt lại state khi đổi user. API phân trang, đánh dấu đã đọc và tín hiệu làm mới từ WebSocket dùng contract inbox ở trên.
- Chuông Restaurant nằm ở góc trái dưới từ breakpoint `md` và ở đầu thanh tiêu đề, phía trái, trên màn hình nhỏ. Hai vị trí dùng cùng một nút và cùng trạng thái inbox.
- Khi mở chuông Customer, Driver, Restaurant hoặc Super Admin, frontend gọi `PUT /api/v1/notifications/read-all` rồi tải lại inbox. API trả `204` và đánh dấu các mục hiện có trong 30 ngày của tài khoản xác thực, kể cả các trang chưa tải. Mục đến sau lần đánh dấu vẫn hiện là chưa đọc.
- Customer và Driver mở màn hình chat qua mục **Tin nhắn** trong cùng hộp thông báo. Tại Customer, badge bao gồm tin chat chưa đọc và các mục inbox chưa đọc đã tải.

## Khung giới thiệu thực đơn trong kết quả Customer

- API tìm quán gần trả tối đa 10 món có thật cho mỗi nhà hàng trên trang kết quả trong trường `category[].dishes`. ID nhóm có thể là `null` đối với món chưa phân nhóm. Ảnh món có thể rỗng.
- Concept sử dụng các món thật theo thứ tự trả về, với số thẻ tùy bố cục. Quán có thực đơn rỗng hiện thông tin nhà hàng và lối vào thực đơn. Khung chưa có ảnh dùng biểu tượng trung tính.

## Bàn giao tích hợp web tháng 12/2026

### Build web và deploy lên VM

- Restaurant dùng `apps/restaurant/src/sw.ts` làm mã nguồn service worker. Serwist tạo `apps/restaurant/public/sw.js` khi build. Git và Docker bỏ qua bản sinh trên máy dev. Turbo lưu file này cùng output build để Docker nhận đủ file khi dùng lại cache.
- Pull request vào `main` chạy kiểm thử contract và TypeScript cho Customer, Driver, Restaurant và Super Admin. Push vào `main` hoặc chạy workflow thủ công trên `main` sẽ build bốn image sau khi kiểm thử đạt.
- Đặt `BACKEND_URL` và `NEXT_PUBLIC_WS_URL` trong GitHub Actions Variables trước khi build cho môi trường mới. `BACKEND_URL` trỏ đến API gateway Next.js cần kết nối. `NEXT_PUBLIC_WS_URL` là URL HTTPS của endpoint `/ws` mà trình duyệt truy cập được. Hai giá trị đi vào bản build.
- Sau khi đẩy đủ bốn image, Actions công bố tag tại release `azure-demo`. VM dùng Compose ở `/opt/eatzy/frontend`, kéo đúng tag, kiểm tra bốn trang và service worker Restaurant rồi ghi phiên bản đã chạy. Caddy kết thúc TLS và Cổng Gateway dùng mạng Docker chung.

### Giao diện và hành vi theo từng app

| App | Giao diện cần đối chiếu | Dữ liệu và trạng thái cần giữ |
| --- | --- | --- |
| Customer | Search giữ các bố cục giới thiệu quán và lấp thẻ bằng món thật. Quán thiếu ảnh món dùng biểu tượng trung tính. Quán chưa có món vẫn có lối vào thực đơn. Slider hai quán hiển thị được quán bên cạnh ở cả hai phía. | Lấy tên, giá và ảnh từ `category[].dishes`. Tiến trình báo tài xế đã đến ở `ARRIVED` và chỉ đánh dấu giao xong ở `DELIVERED`. |
| Customer | Checkout dùng thông báo đang xử lý khi đơn mới được tiếp nhận. Bộ chọn địa chỉ vẫn cho nhập địa chỉ hoặc chọn trên bản đồ nếu không lấy được vị trí qua HTTPS. | `WAITING_PAYMENT` nhắc hoàn tất thanh toán. `INITIATE_PENDING` báo hệ thống đang xử lý. Chỉ vẽ chấm vị trí thiết bị khi có tọa độ thực. |
| Driver | Home, Settings và History dùng chung vị trí gần nhất trong phiên. Bản đồ đơn chỉ vẽ các chặng đủ dữ liệu. Lời mời hiện đếm ngược và có thao tác vuốt nhận đơn. Nút cập nhật đơn hiển thị thông báo lỗi từ server khi có. | Đếm theo `driverOfferExpiresAt`. Giữ điểm đã biết khi định vị timeout tạm thời. Bỏ geometry chưa có tọa độ và khóa thao tác theo trạng thái Saga đang xử lý. |
| Restaurant | Chuông dùng góc trái dưới trên màn hình rộng và thanh đầu trang trên màn hình nhỏ. Thẻ đơn và drawer cập nhật trạng thái tài xế. Drawer phân biệt `Finding driver`, `Awaiting acceptance` và `Driver accepted`. | Dùng `driverAcceptance` và thông tin tài xế để phân biệt lời mời đang chờ và tài xế đã nhận, kể cả khi đơn vẫn là `READY`. |
| Super Admin | Tiêu đề app là **Eatzy Admin**. Cột số tiền và cửa sổ chi tiết phân biệt giao dịch ghi có và ghi nợ. | `PAYMENT_RECEIVED` là ghi có. Giao diện dùng loại giao dịch để chọn dấu và màu, rồi định dạng trị tuyệt đối của số tiền. |

Customer, Driver, Restaurant và Super Admin đánh dấu inbox đã đọc khi mở chuông. Customer và Driver vào chat qua mục **Tin nhắn** và có thể mở hội thoại từ popup. Xem [contract thông báo](#2026-12-11--chuông-thông-báo) và [contract cập nhật đơn](#2026-12-10--contract-cập-nhật-đơn-qua-websocket) để nối các hành vi này với API.

### Checklist tích hợp

- Cập nhật backend cùng đợt trước khi bật frontend. Order Service cung cấp thời hạn lời mời, Communication Service cung cấp đọc toàn bộ inbox, Restaurant Service cung cấp món đại diện và ảnh bìa. Chi tiết phía service nằm trong `docs/FRONTEND_MOBILE_HANDOFF.md` của repo backend.
- Trạng thái `ARRIVED` giữ đơn đang giao và báo tài xế đã đến điểm giao. Chỉ `DELIVERED` hoàn tất bước giao hàng. Nếu tài xế nhận khi đơn đã `READY`, dùng trạng thái xác nhận lời mời trong DTO để cập nhật giao diện ngay cả khi mã trạng thái đơn giữ nguyên.
- Màn hình Driver dùng chung vị trí gần nhất trong phiên khi điều hướng qua Home, Settings và History. Timeout định vị tạm thời vẫn giữ điểm đã biết trên bản đồ. Customer chỉ vẽ vị trí hiện tại khi nhận tọa độ thiết bị. Tâm bản đồ mặc định có thể ở Bến Thành trong khi chưa có kết quả định vị.
- Để test trên iPhone/iPad, dùng HTTPS được thiết bị tin cậy cho web và URL Socket tương thích HTTPS. `BACKEND_URL` là địa chỉ Gateway Next gọi được ở phía server. `NEXT_PUBLIC_WS_URL` là địa chỉ SockJS mà trình duyệt truy cập được, có đường dẫn `/ws`. Khi không có override trong dev, Customer, Driver và Restaurant lấy hostname từ trang hiện tại và dùng cổng Gateway 8080. Khai báo origin của web trong `APP_ALLOWED_ORIGINS` phía backend.
- Popup tin nhắn dùng vùng hành động trả lời/đóng hợp lệ trong Sileo. Kiểm tra gửi hai chiều, mở popup, vào lịch sử hội thoại và mở chuông khi còn thông báo ở trang chưa tải. Mở chuông đánh dấu inbox đã đọc, còn đọc hội thoại được xử lý khi vào phòng chat.
- Kiểm tra Customer trên màn hình nhỏ và rộng với quán có nhiều món, quán có món thiếu ảnh và quán có thực đơn rỗng. Thẻ món lấy tên, giá và ảnh món từ menu của chính quán. Kiểm tra thêm toast đặt đơn và dấu tiền của dòng `PAYMENT_RECEIVED` trong Super Admin.
- Thiết lập frontend với Node 22 và pnpm 9. Chạy `pnpm install --frozen-lockfile` rồi `pnpm dev` từ thư mục gốc frontend. Các script `test:socket`, `test:inbox`, `test:notifications`, `test:http` và `test:orders` nằm trong `package.json` gốc.
- Mật khẩu, token, keystore và dữ liệu test chỉnh trực tiếp trong Docker/MariaDB được quản lý riêng cho từng môi trường. Việc cập nhật code không mang theo thay đổi cục bộ như số dư ví, dữ liệu đơn đã xóa hoặc URL ảnh đã sửa trực tiếp trong DB.
