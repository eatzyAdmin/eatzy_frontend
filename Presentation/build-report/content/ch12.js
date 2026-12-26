// Chương 12: HIỆN THỰC HỆ THỐNG ADVISOR. Mọi chi tiết lấy từ mã nguồn hiện tại (eatzy-ai-service/advisor/*.py, restaurant-service/ops, order-service, apps/restaurant).
const ox = require('../ox');
const { P, H2, H3, H4, bullets, table, figure, code, tref, fref } = ox;
const FIG = require('path').join(__dirname, '..', 'figs') + '/';
const L = (s) => s.raw[0].replace(/^\n/, '').replace(/\n$/, '').split('\n');

function ch12() {
  const o = [];
  const sh = { zebra: 1 };

  // ------------------------------------------------------------------ 12.1
  o.push(H2('Môi trường và công nghệ'));
  o.push(P('Phần mở rộng Advisor không dựng một hệ thống riêng mà cắm vào nền tảng sẵn có của Đồ án 1: dịch vụ AI viết bằng Python (đã tồn tại từ Đồ án 1 với vai trò phân tích đánh giá bằng LLM), các dịch vụ Spring Boot cho dữ liệu vận hành, và ứng dụng Next.js của chủ quán. Lý do giữ nguyên ngăn xếp công nghệ có hai điều. Thứ nhất, các thư viện học máy và thống kê cần cho đề tài (LightGBM, statsmodels, scipy) chỉ có bản trưởng thành trên Python, nên phần phân tích buộc phải nằm ở dịch vụ Python; ngược lại, nghiệp vụ kho và giờ mở cửa là dữ liệu giao dịch cần tính toàn vẹn của JPA và Flyway nên đặt ở dịch vụ nhà hàng. Thứ hai, tái sử dụng cổng API, Eureka, JWT và Kafka sẵn có giúp phần mới chịu cùng cơ chế xác thực và quan sát với phần cũ. ' + tref('h-tech') + ' liệt kê phiên bản thực tế lấy từ `requirements.in`, `requirements.txt`, `build.gradle.kts`, `package.json` và tệp Compose.'));
  o.push(...table('h-tech', 'Công nghệ và phiên bản thực tế của phần Advisor', ['Lớp', 'Thành phần', 'Phiên bản', 'Vai trò trong Advisor'], [
    ['Dịch vụ AI', 'Python (ảnh `python:3.12-slim`)', '3.12', 'Môi trường chạy, cài `libgomp1` cho LightGBM'],
    ['', 'FastAPI, Uvicorn, Starlette', '0.162.0, 0.53.0, 1.9.0', 'Giao diện HTTP, phụ thuộc xác thực, middleware gắn mã vết'],
    ['', 'pandas, NumPy', '2.2.2, 1.26.4', 'Dựng bảng nhu cầu, đặc trưng, thống kê mô tả'],
    ['', 'LightGBM, scikit-learn', '4.5.0, 1.5.2', 'Mô hình dự báo số phần bán (Poisson)'],
    ['', 'SciPy, statsmodels', '1.13.1, 0.14.2', 'Phân phối nhị thức âm (phân vị), hồi quy OLS sai số bền cho độ co giãn'],
    ['', 'SQLAlchemy, PyMySQL', '2.0.32, 1.1.1', 'Đọc dữ liệu nguồn của các dịch vụ khác, ghi bảng của Advisor'],
    ['', 'PyJWT (có mã hóa), PyYAML', '2.9.0, 6.0.2', 'Kiểm tra chữ ký RS256 bằng JWKS'],
    ['', 'httpx, requests, redis, py-eureka-client', '0.28.1, 2.34.2, 8.1.0, 0.13.3', 'Gọi LLM, gọi Open-Meteo, hạn mức, đăng ký Eureka'],
    ['', 'prometheus-fastapi-instrumentator', '8.1.0', 'Số đo tại `/actuator/prometheus`'],
    ['Dịch vụ Java', 'Spring Boot, Java, Gradle, Flyway', '4.0.9, 17, wrapper, starter-flyway', 'Dịch vụ nhà hàng, đơn hàng; migration có phiên bản'],
    ['Hạ tầng', 'MariaDB (ảnh), Redis, Kafka, Zookeeper', '10.11, 7-alpine, cp-kafka 7.4.0, cp-zookeeper 7.4.0', 'CSDL từng dịch vụ, hạn mức AI, truyền sự kiện'],
    ['Giao diện', 'Next.js, React, TanStack Query', '15.5.28, 19.3.1, 5.90.14', 'Ứng dụng chủ quán `apps/restaurant`'],
    ['', 'TypeScript, Tailwind CSS, Turborepo', '^5, ^3.4.1, ^2.6.1', 'Mã nguồn kiểu chặt, kiểu dáng, monorepo'],
    ['Mô phỏng', 'Python (`tools/eatzy-sim`)', '3.12', 'Sinh dữ liệu và đáp án ẩn (xem chương mô phỏng)'],
  ], [1.4, 3.8, 2.8, 4.6], { size: 20, zebra: 1 }));
  o.push(P('Gói Python được cài bằng `pip install --require-hashes` từ tệp `requirements.txt` do `pip-compile --generate-hashes` sinh ra, và ảnh chạy bằng người dùng không đặc quyền (UID 10001). Nhóm chọn khóa phiên bản bằng mã băm vì dịch vụ AI nhận đầu vào không tin cậy (nội dung đánh giá của khách) và gọi mạng ra ngoài; một gói bị thay thế trong kho công cộng sẽ không qua được bước cài. Cái giá là mỗi lần đổi phiên bản phải sinh lại tệp khóa, một thao tác ta chấp nhận vì tần suất đổi thấp. Dịch vụ AI không có tệp lược đồ riêng cho thư viện `google-genai`: phần LLM gọi Gemini qua REST bằng `httpx` (xem mục 12.3.11), nên không phụ thuộc SDK của nhà cung cấp.'));

  // ------------------------------------------------------------------ 12.2
  o.push(H2('Cấu trúc mã nguồn'));
  o.push(H3('Dịch vụ AI'));
  o.push(P('Toàn bộ mã Advisor nằm trong gói `advisor/` của `eatzy-ai-service`, cạnh `main.py` cũ của Đồ án 1. Nhóm tách gói theo từng bài toán phân tích thay vì theo tầng kỹ thuật (controller, service, repository), vì mỗi bài toán gần như độc lập: dự báo không cần biết cách tách đánh giá, và ngược lại. Mỗi tệp chứa cả truy vấn dữ liệu của bài toán đó lẫn tính toán, nhờ vậy đọc một tệp là hiểu trọn một chức năng; chỉ phần đọc dữ liệu dùng chung (bảng nhu cầu, đơn hàng, tồn món) được gom vào `data.py`. ' + tref('h-tree') + ' mô tả trách nhiệm từng tệp, ' + fref('h-modules') + ' cho thấy quan hệ phụ thuộc.'));
  o.push(...table('h-tree', 'Cấu trúc thư mục `eatzy-ai-service` và trách nhiệm từng tệp', ['Đường dẫn', 'Dòng', 'Trách nhiệm'], [
    ['`main.py`', '247', 'Ứng dụng FastAPI: `lifespan` (Redis, Eureka, gọi `init_advisor`), CORS, middleware mã vết `X-Trace-Id`, hạn mức Redis, điểm cuối phân tích đánh giá của Đồ án 1 (`/api/v1/ai/restaurants/{id}/insights`)'],
    ['`advisor/routes.py`', '123', 'Các điểm cuối `/api/v1/ai/advisor/*`; làm sạch NaN/số NumPy trước khi trả JSON; bộ nhớ đệm bản tin theo (quán, ngày)'],
    ['`advisor/routes_llm.py`', '59', 'Điểm cuối LLM (`/chat/llm`, `/reviews/extract-llm`); 503 khi chưa có khóa'],
    ['`advisor/auth.py`', '34', 'Kiểm tra JWT RS256 bằng JWKS, suy ra quán từ `owner_id` trong token'],
    ['`advisor/config.py`, `db.py`', '12, 36', 'Biến môi trường; công cụ SQLAlchemy dùng chung, hàm `q` (đọc ra DataFrame), `run` (ghi), `ensure_ai_schema` (tạo bảng)'],
    ['`advisor/data.py`', '96', 'Đọc đơn, món, tồn, lượt xem, khuyến mãi; dựng bảng nhu cầu theo (ngày, món) đã bù phần bị che do hết hàng'],
    ['`advisor/weather.py`, `calendar.py`, `events.py`', '61, 20, 34', 'Thời tiết Open-Meteo (có tệp đệm), ngày lễ/đặc biệt, lịch bóng đá từ bảng `event`'],
    ['`advisor/forecast.py`', '144', 'Đặc trưng, huấn luyện LightGBM, khoảng dự báo, đánh giá hậu nghiệm, newsvendor'],
    ['`advisor/inventory.py`', '130', 'Nhu cầu nguyên liệu, gợi ý nhập (R,S), tách kỳ kiểm kê, CUSUM phát hiện hao hụt'],
    ['`advisor/reviews.py`, `playbook.py`', '143, 25', 'Trích xuất khía cạnh bằng từ điển, cảnh báo vấn đề tăng, nháp trả lời; sổ tay hành động theo 13 mã'],
    ['`advisor/pricing.py`', '102', 'Độ co giãn giá (OLS), ý tưởng khuyến mãi theo ΔLợi nhuận'],
    ['`advisor/menu.py`, `hours.py`, `trends.py`', '55, 55, 68', 'Ma trận thực đơn và combo; giờ mở cửa; xu hướng loại món toàn khu'],
    ['`advisor/briefing.py`, `chat.py`', '123, 70', 'Gộp kết quả thành bản tin và danh sách việc nên làm; hỏi đáp theo ý định'],
    ['`advisor/llm/`', '6 tệp', 'Mô-đun LLM và đa tác tử (client Gemini, công cụ, trích xuất, phản biện, bản giả cho kiểm thử); trình bày ở chương 13'],
    ['`eval/`', '—', 'Chương trình đo (`run_eval.py`, `scenarios_eval.py`, `run_weather_ablation.py`, `run_llm_eval.py`), bộ nhãn 400 đánh giá và các tệp kết quả JSON'],
    ['`tests/`', '6 tệp', 'Kiểm thử đơn vị và tích hợp nhẹ (mục 12.7)'],
  ], [4.2, 1.4, 8.4], { size: 20, zebra: 1 }));
  o.push(...figure('h-modules', 'Quan hệ phụ thuộc giữa các mô-đun trong gói `advisor`', FIG + 'h-modules.png', { width: 11.5 }));
  o.push(P('Điểm đáng chú ý của ' + fref('h-modules') + ' là hướng phụ thuộc chỉ đi xuống: bản tin (`briefing`) và hỏi đáp (`chat`) gọi các bộ phân tích, các bộ phân tích gọi `data` và `forecast`, không có chiều ngược lại. Nhờ vậy mỗi bộ phân tích kiểm thử riêng được bằng cách thay hàm đọc dữ liệu bằng dữ liệu giả (kỹ thuật dùng trong `tests/test_advisor.py`, mục 12.7). Đổi lại, vài bộ phân tích tính lặp việc của nhau: bản tin gọi `forecast.predict` một lần rồi truyền kết quả cho `inventory.purchasing` và `pricing.promo_ideas` để không huấn luyện lại, nhưng các điểm cuối riêng lẻ (ví dụ `/inventory/plan`) tự gọi lại `forecast.predict`; lần gọi thứ hai nhanh hơn nhờ bộ nhớ đệm mô hình theo quán và theo ngày (mục 12.3.3).'));

  o.push(H3('Dịch vụ nhà hàng, dịch vụ đơn hàng và giao diện'));
  o.push(P('Phần dữ liệu vận hành mà Advisor cần nhưng Đồ án 1 chưa có được thêm vào hai dịch vụ Java và một ứng dụng web. Nhóm đặt toàn bộ phần mới của dịch vụ nhà hàng trong gói riêng `com.eatzy.restaurant.ops` để không chạm vào mã cũ của thực đơn, và để việc đọc lại (và gỡ bỏ nếu cần) gọn trong một chỗ. ' + tref('h-tree2') + ' liệt kê các tệp chính.'));
  o.push(...table('h-tree2', 'Các tệp chính của phần Advisor ở dịch vụ Java và giao diện', ['Vị trí', 'Tệp', 'Nội dung'], [
    ['`eatzy-restaurant-service` `.../ops/domain`', '`Ingredient`, `IngredientStock`, `DishIngredient`, `StockTransaction`, `Supplier`, `OpeningHours`, `RestaurantClosure`, `StaffShift`', 'Thực thể JPA tương ứng các bảng của migration `V4__advisor_operations.sql`'],
    ['`.../ops/service`', '`OpsService`, `OrderStatusStockListener`', 'Nghiệp vụ kho, định mức, giờ mở cửa, ca làm; trừ kho khi đơn giao xong'],
    ['`.../ops/controller`', '`OpsController`', '`/api/v1/restaurants/my/...`: giá vốn món, kho, định mức, giờ, ngày nghỉ, ca làm'],
    ['`.../kafka`', '`RestaurantEventProducer`, `DurableEvents`, `EventOutboxPublisher`', 'Phát sự kiện tồn món qua outbox, chuyển sang Kafka'],
    ['`eatzy-order-service`', '`V3__advisor_order_milestones.sql`, `OrderStatusEvents`, `OrderEventProducer`', 'Cột mốc thời gian của đơn; sự kiện `order_status_events_topic`'],
    ['`apps/restaurant/src/app/(protected)/(normal)`', '`advisor/page.tsx`, `inventory/page.tsx`', 'Trang Cố vấn AI và trang Kho & vận hành'],
    ['`apps/restaurant/src/features/advisor`', '`AdvisorChat.tsx`, `ReplyDraftCard.tsx`', 'Khung hỏi cố vấn ba chế độ; thẻ nháp phản hồi sửa và gửi được'],
    ['`apps/restaurant/src/features/inventory`', '`RecipeEditor.tsx`, `StaffTabs.tsx`', 'Khai định mức; ca làm và ngày nghỉ'],
    ['`apps/restaurant/src/features/menu/components`', '`DishEditModal.tsx`', 'Màn sửa món có nút “Khai nguyên liệu cho món này”'],
    ['`packages/api/src`', '`advisor.ts`', 'Kiểu dữ liệu và hàm gọi API: `advisorApi` (dịch vụ AI) và `opsApi` (dịch vụ nhà hàng)'],
  ], [4, 5.2, 4.8], { size: 20, zebra: 1 }));

  // ------------------------------------------------------------------ 12.3
  o.push(H2('Hiện thực các mô-đun Advisor'));
  o.push(P('Mục này đi qua từng mô-đun theo thứ tự dữ liệu chảy: nạp dữ liệu, đặc trưng ngoại sinh, dự báo, chính sách chuẩn bị, nguyên liệu, đánh giá, giá, thực đơn, giờ mở cửa, rồi bản tin và hỏi đáp. Với mỗi mô-đun nhóm nêu mục tiêu, hàm chính, đoạn mã trích từ mã thật, tham số cấu hình và cách xử lý biên. Các số ngưỡng được viết dưới dạng hằng số có tên ngay đầu tệp hoặc tham số hàm có giá trị mặc định để chỉnh và kiểm tra được mà không phải đọc cả hàm.'));

  // 12.3.1
  o.push(H3('Nạp dữ liệu và kho dữ liệu'));
  o.push(P('**Mục tiêu.** Cung cấp cho mọi bộ phân tích một góc nhìn thống nhất về quá khứ của một quán: bán được bao nhiêu phần mỗi món mỗi ngày, bán ở mức giá nào, có hết hàng không, lượt xem lúc mở và đóng cửa. Dịch vụ AI không có bản sao dữ liệu của riêng mình; nó đọc trực tiếp cơ sở dữ liệu của các dịch vụ khác qua SQL chỉ đọc (`eatzy_order_db`, `eatzy_restaurant_db`, `eatzy_interaction_db`, `eatzy_payment_db`) và chỉ ghi vào lược đồ `eatzy_ai_db`. ' + tref('h-sources') + ' cho thấy từng hàm đọc lấy gì.'));
  o.push(...table('h-sources', 'Các hàm đọc dữ liệu nguồn trong `advisor/data.py`', ['Hàm', 'Nguồn', 'Nội dung trả về'], [
    ['`dishes(rid)`', '`eatzy_restaurant_db.dishes` (còn hoạt động)', 'Giá, giá vốn, độ dễ hỏng, tỷ lệ thu hồi, loại món, số phần còn'],
    ['`daily_sales(rid)`', '`orders` ⋈ `order_items` (đơn `DELIVERED`)', 'Số phần, giá bán trung bình, số đơn theo (ngày, món)'],
    ['`order_headers(rid)`', '`orders`', 'Giờ đặt, tổng tiền, thời gian giao/chờ/chế biến, mã từ chối, bên hủy'],
    ['`order_items(rid)`', '`orders` ⋈ `order_items`', 'Từng dòng món của đơn đã giao (dùng cho combo, thực đơn)'],
    ['`snapshots(rid)`', '`eatzy_ai_db.dish_stock_snapshot`', 'Số phần đầu ngày, đã bán, **giờ hết hàng**, tồn cuối ngày'],
    ['`browse(rid)`', '`eatzy_ai_db.browse_hourly`', 'Lượt xem, đơn, quán có mở không, theo (ngày, giờ)'],
    ['`campaigns(rid)`', '`eatzy_payment_db.vouchers` ⋈ `voucher_restaurant`', 'Chiến dịch khuyến mãi và khoảng ngày áp dụng'],
  ], [3, 5.2, 5.8], { size: 20, zebra: 1 }));
  o.push(P('Mọi truy vấn nhận `restaurant_id` làm tham số có tên (`:r`) và dịch giờ UTC sang giờ Việt Nam bằng biểu thức `date(date_add(o.created_at, interval 7 hour))` đặt trong hằng `LOCAL`. Nhóm chọn cộng cố định 7 giờ thay vì dùng múi giờ của MariaDB vì Việt Nam không có giờ mùa hè và cơ sở dữ liệu lưu UTC; cách này tránh phụ thuộc vào cấu hình múi giờ của từng máy. Hàm `today()` trả về `ADVISOR_TODAY` nếu biến môi trường được đặt, nhờ vậy buổi trình diễn và phép đo luôn dùng cùng một “hôm nay” (mục 12.6).'));
  o.push(H4('Bù phần nhu cầu bị che khi hết hàng'));
  o.push(P('Số phần bán được chỉ bằng nhu cầu khi món còn hàng cả ngày. Ngày món hết lúc 13 giờ, số bán thấp hơn nhu cầu thật; mô hình huấn luyện trên số bán sẽ học sai và đề xuất chuẩn bị ít đi, càng làm hết hàng thêm. Hàm `demand_table` ước lượng nhu cầu bằng cách chia số bán cho phần trăm nhu cầu thường dồn trước giờ hết hàng, tính từ đường cong giờ của chính quán (`hour_profile`):'));
  o.push(...code(L`
    cum = np.cumsum(prof)

    def frac(h):
        if pd.isna(h):
            return 1.0
        h = int(h)
        return float(np.clip(cum[h] - 0.5 * prof[h], 0.15, 1.0))
    t["frac"] = t["soldout_hour"].apply(frac)
    t["censored"] = t["soldout_hour"].notna().astype(int)
    t["demand"] = np.where(t["censored"] == 1, np.minimum(t["qty"] / t["frac"], t["qty"] * 3.0), t["qty"]) if compensate else t["qty"]
`));
  o.push(P('Hai chốt chặn nằm trong đoạn mã: phần trăm nhu cầu đã qua được sàn ở 0,15 (tránh chia cho số rất nhỏ khi món hết ngay từ sáng) và nhu cầu ước lượng không vượt ba lần số bán. Chốt chặn thứ hai là một lựa chọn thận trọng: thà đánh giá thấp nhu cầu còn hơn thổi phồng nó vì một giờ hết hàng đo lệch. Tham số `compensate=False` tắt việc bù để so sánh trong thực nghiệm. Nếu quán chưa có ngày nào có dữ liệu, hàm trả về bảng rỗng và các bộ phân tích trả kết quả rỗng thay vì lỗi.'));

  // 12.3.2
  o.push(H3('Thời tiết, lịch và sự kiện'));
  o.push(P('**Mục tiêu.** Cung cấp các biến ngoại sinh có thể ảnh hưởng đến nhu cầu. `weather.py` lấy lịch sử từ API lưu trữ của Open-Meteo và dự báo từ API dự báo, theo giờ, tại tọa độ cấu hình bởi `WEATHER_LAT`, `WEATHER_LON` (mặc định 10,87 và 106,80, khu vực Thủ Đức). `daily()` gộp theo ngày thành tổng lượng mưa, số giờ có mưa trên 0,5 mm, nhiệt độ tối đa, nhiệt độ cảm nhận tối đa và nhiệt độ trung bình.'));
  o.push(P('**Xử lý lỗi và tệp đệm.** Mỗi lần gọi được ghi ra tệp JSON trong `ADVISOR_CACHE` (mặc định `/tmp/advisor-cache`) với tên chứa khoảng ngày, nên lần huấn luyện sau không gọi lại mạng. Hai hàm xử lý lỗi khác nhau một cách có chủ ý: `forecast()` bọc toàn bộ trong `try` và trả về bảng rỗng khi mạng hỏng, để việc dự báo vẫn chạy với giá trị mặc định (mưa 0 mm, 32°C, cảm nhận 35°C); còn `history()` để lỗi nổi lên, vì huấn luyện thiếu thời tiết lịch sử sẽ cho cột đặc trưng toàn trống và sai lệch âm thầm. Đây là đánh đổi giữa “luôn trả lời được” và “không trả lời sai một cách im lặng”. Thực nghiệm bỏ đặc trưng (mục 14.3) cho thấy thời tiết chỉ giảm sai số khoảng 2,6%, nên thiếu lịch sử sẽ không làm dự báo tệ đi nhiều; nhóm vẫn giữ hành vi báo lỗi để người vận hành biết mà sửa, thay vì mô hình lặng lẽ học trên đặc trưng rỗng.'));
  o.push(P('`calendar.features(d)` trả về các cờ ngày: thứ trong tuần, ngày trong tháng, ngày lễ, ngày mua sắm (11/11, 12/12), mùng một và rằm âm lịch, mùa thi, đầu tháng (≤ 5) và độ lớn của trận bóng trong ngày. Các tập ngày lễ, ngày âm lịch và kỳ thi được **ghi cứng** cho giai đoạn tháng 9 đến tháng 12 năm 2026 trong `calendar.py`; mở rộng sang thời kỳ khác cần bổ sung hằng số hoặc nạp từ bảng. `events.py` đọc lịch bóng đá từ `eatzy_ai_db.event` (đổi UTC sang giờ địa phương) và lưu trong bộ nhớ; bảng chưa có hoặc rỗng thì hàm trả về 0, mô hình chạy như không có sự kiện. Với dữ liệu mô phỏng, lịch này do bộ mô phỏng nạp (`source=SIMULATED`), còn mức tăng đơn của từng trận là đáp án ẩn mà dịch vụ AI không đọc.'));

  // 12.3.3
  o.push(H3('Dự báo số phần bán'));
  o.push(P('**Mục tiêu.** Với mỗi món, dự báo số phần sẽ bán trong ngày đích dưới dạng ba phân vị 10%, 50%, 90%, để cung cấp cả giá trị kỳ vọng lẫn khoảng dao động cho bước chuẩn bị. **Hàm chính:** `_frame` (dựng đặc trưng), `_fit` (huấn luyện), `_pred` (phân vị), `evaluate` (đo hậu nghiệm), `predict` (dự báo nhiều ngày).'));
  o.push(H4('Đặc trưng'));
  o.push(P('Mô hình dùng 17 đặc trưng (hằng `FEATS`), chia thành bốn nhóm như ' + tref('h-feats') + '. Đặc trưng trễ `roll7` và `roll_dow` chỉ dùng nhu cầu **trước** ngày xét (`dem[dem.index < d]`), nhờ vậy không rò rỉ thông tin tương lai vào lúc huấn luyện.'));
  o.push(...table('h-feats', 'Nhóm đặc trưng của mô hình dự báo', ['Nhóm', 'Đặc trưng', 'Ghi chú'], [
    ['Định danh món', '`dish_code`', 'Biến phân loại; một mô hình chung cho mọi món của quán'],
    ['Lịch', '`dow`, `dom`, `is_holiday`, `is_shopping`, `is_lunar`, `is_exam`, `early_month`, `match_imp`', 'Từ `calendar.features` và `events.match_importance`'],
    ['Thời tiết', '`rain_mm`, `rain_hours`, `tmax`, `app_max`', 'Từ `weather.daily`; thiếu thì điền mặc định lúc dự báo'],
    ['Giá và khuyến mãi', '`price_ratio`, `promo`', 'Giá bán chia trung vị giá của món; có chiến dịch trong ngày hay không'],
    ['Quá khứ gần', '`roll7`, `roll_dow`', 'Trung bình nhu cầu 7 ngày trước; trung bình 4 lần cùng thứ gần nhất (thiếu thì lấy `roll7`)'],
  ], [2.4, 6.4, 5.2], { size: 20, zebra: 1 }));
  o.push(H4('Huấn luyện theo quán và khoảng dao động'));
  o.push(P('Mô hình được huấn luyện **riêng cho từng quán** nhưng **chung cho các món của quán**, với `dish_code` làm biến phân loại. Nhóm chọn một mô hình chung cho cả quán thay vì mỗi món một mô hình vì mỗi món chỉ có vài chục điểm dữ liệu trong ba tháng; mô hình chung cho phép món mới học theo hình dạng theo tuần của món cũ. Hàm mục tiêu là Poisson vì nhu cầu là số đếm không âm. LightGBM chỉ cho kỳ vọng, nên khoảng dao động lấy từ phân phối nhị thức âm với độ phân tán ước lượng trên 21 ngày cuối của tập huấn luyện:'));
  o.push(...code(L`
def _fit(train: pd.DataFrame):
    def mk():
        return lgb.LGBMRegressor(objective="poisson", n_estimators=300, learning_rate=0.04, num_leaves=15, min_child_samples=12, subsample=0.8,
                                 subsample_freq=1, colsample_bytree=0.9, verbose=-1)
    alpha = 0.1
    days = sorted(train["day"].unique())
    if len(days) > 50:
        cut = days[-21]
        a, b = train[train["day"] <= cut], train[train["day"] > cut]
        m0 = mk().fit(a[FEATS], a["demand"], categorical_feature=["dish_code"])
        mu = np.maximum(m0.predict(b[FEATS]), 0.1)
        y = b["demand"].values
        alpha = float(max(((y - mu) ** 2 - mu).sum() / (mu ** 2).sum(), 0.01))
    return mk().fit(train[FEATS], train["demand"], categorical_feature=["dish_code"]), alpha

def _pred(models, x):
    m, alpha = models
    mu = np.maximum(m.predict(x[FEATS]), 0.05)
    r = 1.0 / alpha
    return np.vstack([stats.nbinom.ppf(a, r, r / (r + mu)) for a in QS]).astype(float)
`));
  o.push(P('Công thức `alpha = Σ((y − μ)² − μ) / Σ μ²` là ước lượng độ phân tán theo phương pháp moment cho phân phối nhị thức âm; `alpha` được chặn dưới ở 0,01 và mặc định 0,1 khi lịch sử dưới 50 ngày. Cách làm hai bước này (một mô hình phụ để đo độ phân tán, một mô hình chính huấn luyện lại trên toàn bộ dữ liệu) đánh đổi thêm một lần huấn luyện lấy khoảng dự báo có độ phủ gần đúng mà không cần hồi quy phân vị riêng cho từng mức. Kết quả `ppf` là số nguyên, đúng bản chất số phần. Bảng ' + tref('h-fparams') + ' tổng hợp tham số.'));
  o.push(...table('h-fparams', 'Tham số và ngưỡng của mô-đun dự báo', ['Tham số', 'Giá trị', 'Ý nghĩa'], [
    ['`objective`', '`poisson`', 'Mô hình cho kỳ vọng của số đếm'],
    ['`n_estimators`, `learning_rate`', '300, 0,04', 'Số cây và bước học nhỏ để chống quá khớp trên dữ liệu ít'],
    ['`num_leaves`, `min_child_samples`', '15, 12', 'Giới hạn độ phức tạp của cây'],
    ['`subsample`, `colsample_bytree`', '0,8 (mỗi vòng), 0,9', 'Lấy mẫu hàng và cột để giảm phương sai'],
    ['`QS`', '0,1; 0,5; 0,9', 'Các phân vị trả về (khoảng 80%)'],
    ['Cửa sổ đo độ phân tán', '21 ngày cuối, khi có hơn 50 ngày', 'Ước lượng `alpha`; sàn 0,01, mặc định 0,1'],
    ['`holdout_days` (đánh giá)', '14', 'Ngày cuối dùng làm tập kiểm tra; cần ít nhất 200 dòng huấn luyện'],
    ['`horizon` (API)', '1 đến 7, mặc định 3', 'Số ngày dự báo; giá trị ngoài khoảng bị cắt'],
  ], [4.2, 3.6, 6.2], { size: 20, zebra: 1 }));
  o.push(H4('Lưu mô hình và dự báo nhiều ngày'));
  o.push(P('Mô hình **không được lưu ra đĩa**. Hàm `predict` giữ cặp (bảng đặc trưng, mô hình, bảng nhu cầu) trong từ điển `_cache` khóa theo (quán, ngày hôm nay): lần gọi đầu tiên của một quán trong ngày huấn luyện lại từ toàn bộ lịch sử, các lần sau dùng lại. Thiết kế ban đầu trong tài liệu (`docs/ai-advisor/18`) dự kiến lưu tệp mô hình kèm siêu dữ liệu vào ổ đĩa; nhóm không làm vì thời gian huấn luyện một quán chỉ tính bằng giây trên dữ liệu ba tháng, và mô hình phải huấn luyện lại hằng ngày để thấy dữ liệu mới. Hệ quả cần biết: khởi động lại dịch vụ làm mất bộ nhớ đệm, và hai yêu cầu đầu tiên đến cùng lúc có thể cùng huấn luyện (không có khóa); kết quả vẫn đúng, chỉ tốn thêm tài nguyên. Chỉ số hậu nghiệm (WAPE, pinball, độ phủ 80%) do `evaluate` ghi vào bảng `eatzy_ai_db.model_metric`, nên số đo lưu bền dù mô hình thì không.'));
  o.push(P('Dự báo nhiều ngày dùng **đặc trưng trượt tại thời điểm hiện tại** (`roll7` và `roll_dow` tính đến hôm nay) thay vì dự báo đệ quy từng ngày. Cách này không để sai số ngày đầu lan sang ngày sau, nhưng độ chính xác giảm dần theo xa ngày; điều này được ghi nguyên văn trong `data_notes` của bản tin. Thời tiết ngày đích lấy từ dự báo Open-Meteo (cộng 3 ngày dự phòng); nếu thiếu, dùng giá trị mặc định ở mục 12.3.2.'));

  // 12.3.4
  o.push(H3('Chính sách chuẩn bị theo mô hình người bán báo'));
  o.push(P('**Mục tiêu.** Biến phân phối dự báo thành một con số cụ thể chủ quán có thể làm theo: nên chuẩn bị bao nhiêu phần. Với món dễ hỏng, chuẩn bị thiếu mất lãi gộp của phần bán lỡ, chuẩn bị thừa mất phần vốn không thu hồi. Hàm `newsvendor` tính chi phí thiếu `cu = max(giá − giá vốn, 1)`, chi phí thừa `co = max(giá vốn × (1 − tỷ lệ thu hồi), 1)` và tỷ lệ tới hạn `cr = cu / (cu + co)`, rồi lấy phân vị `cr` **trực tiếp từ phân phối nhị thức âm** mà mô hình đã dự báo (trung bình `mu`, độ phân tán `alpha`):'));
  o.push(...code(L`
def _nb_ppf(u, mu, alpha):
    r = 1.0 / alpha
    return stats.nbinom.ppf(u, r, r / (r + mu)).astype(float)

def newsvendor(mu, alpha, price, cost, salvage):
    cu = max(price - cost, 1.0)
    co = max(cost * (1 - (salvage or 0)), 1.0)
    cr = cu / (cu + co)
    return float(_nb_ppf(cr, mu, alpha)), cu, co, cr
`));
  o.push(P('Bản đầu của nhóm nội suy thẳng giữa ba phân vị 10%, 50%, 90% nên đề xuất cao hơn đúng; mục 14.4 đo tác hại của cách đó. Kiểm thử `test_dung_phan_vi_cua_phan_phoi_da_du_bao` giữ cho lỗi không quay lại.'));
  o.push(P('Lợi nhuận kỳ vọng của một mức chuẩn bị `q` được ước lượng bằng 400 điểm phân vị đều (`expected_profit`), và bản tin so sánh mức đề xuất với **mốc của chủ quán** là trung bình số bán 7 ngày gần nhất nhân 1,1 (`baseline_qty`). Hai quy ước biên: món có độ dễ hỏng `LOW` (đóng sẵn, bảo quản lâu) không được đề xuất số chuẩn bị (`recommended_qty = None`, giao diện hiện dấu “—”), vì hao hụt không đáng kể và bài toán không có ý nghĩa; thiếu giá vốn thì dùng 35% giá bán. Sàn 1 đồng cho `cu` và `co` bảo đảm tỷ lệ tới hạn luôn nằm trong (0, 1) kể cả khi giá bán thấp hơn giá vốn nhập sai.'));

  // 12.3.5
  o.push(H3('Nguyên liệu, định mức, trừ kho, gợi ý nhập và hao hụt'));
  o.push(P('Mô-đun này nằm ở cả hai dịch vụ. Dịch vụ nhà hàng giữ **dữ liệu gốc và nghiệp vụ ghi** (nguyên liệu, nhà cung cấp, định mức, sổ giao dịch kho, tồn); dịch vụ AI chỉ **đọc** để tính gợi ý. Cách chia này đặt tính toàn vẹn (không cho tồn âm sai, không trừ kho hai lần) ở nơi có giao dịch cơ sở dữ liệu, và đặt toán thống kê ở nơi có thư viện.'));
  o.push(H4('Sổ kho và trừ kho theo định mức (dịch vụ nhà hàng)'));
  o.push(P('Mọi thay đổi tồn đều đi qua `OpsService.record`, nó ghi một dòng `StockTransaction` rồi gọi `applyToStock` để cập nhật bảng tổng hợp `ingredient_stock` trong cùng giao dịch. Năm loại giao dịch có tác dụng khác nhau: `RECEIPT` và `ADJUST` cộng, `CONSUMPTION` và `WASTE` trừ, `STOCKTAKE` đặt tồn bằng số đếm được và ghi lại thời điểm kiểm kê. Giữ sổ giao dịch (không chỉ con số tồn) là điều kiện để phát hiện hao hụt, vì chênh lệch chỉ tính được khi biết tồn lý thuyết đi từ lần kiểm kê trước qua những lần nhập và tiêu hao nào. Khi đơn giao xong, hàm `consumeForOrder` trừ kho:'));
  o.push(...code(L`
@Transactional
public int consumeForOrder(Long restaurantId, Long orderId, Map<Long, Integer> dishQty, Instant ts) {
    if (txns.existsBySourceOrderIdAndType(orderId, StockTransaction.Type.CONSUMPTION)) return 0;
    Map<Long, BigDecimal> use = new HashMap<>();
    for (DishIngredient l : bom.findByDishIdIn(dishQty.keySet())) {
        BigDecimal waste = l.getWastePct() == null ? BigDecimal.ZERO : l.getWastePct();
        BigDecimal need = l.getQtyPerPortion().multiply(BigDecimal.valueOf(dishQty.get(l.getDishId())))
                .multiply(BigDecimal.ONE.add(waste)).setScale(4, RoundingMode.HALF_UP);
        use.merge(l.getIngredientId(), need, BigDecimal::add);
    }
    for (var e : use.entrySet()) {
        StockTransaction t = txns.save(StockTransaction.builder()
                .restaurantId(restaurantId).ingredientId(e.getKey())
                .type(StockTransaction.Type.CONSUMPTION).qty(e.getValue())
                .ts(ts).sourceOrderId(orderId).build());
        applyToStock(t);
    }
    return use.size();
}
`));
  o.push(P('Tính **idempotent theo mã đơn**: nếu đã có giao dịch `CONSUMPTION` cho đơn này thì hàm trả về 0 và không làm gì. Điều này cần thiết vì Kafka giao tin nhắn ít nhất một lần, nên cùng một sự kiện có thể đến hai lần. Lượng trừ bằng số phần × định mức × (1 + tỷ lệ hao hụt chế biến), làm tròn 4 chữ số thập phân. Món chưa khai định mức không sinh dòng nào (tồn không đổi), do đó kho chỉ chính xác với những món đã khai; giao diện nhắc điều này bằng nhãn “chưa khai” (mục 12.4). Việc đọc đơn thay đổi trạng thái và trừ kho được trình bày ở mục 12.5.'));
  o.push(P('Hai đoạn mã kiểm tra biên đáng nêu. `saveIngredient` và `replaceBom` từ chối nguyên liệu hay món không thuộc quán của người đăng nhập (`IdInvalidException`), vì quán luôn suy ra từ người dùng trong token chứ không nhận từ client (`myRestaurant()` dùng `SecurityUtils.getCurrentUserId()`). `replaceBom` xóa các dòng cũ rồi `flush()` trước khi chèn lại, để không vi phạm khóa duy nhất (`dish_id`, `ingredient_id`) trong cùng giao dịch. Ngoài ra `isOpenAt` kiểm tra quán có mở tại một thời điểm, tính cả ca qua đêm (giờ đóng nhỏ hơn giờ mở) và ngày nghỉ đột xuất.'));
  o.push(H4('Gợi ý nhập hàng (dịch vụ AI)'));
  o.push(P('`inventory.purchasing` nhận bảng dự báo món, nhân với định mức để ra nhu cầu nguyên liệu mỗi ngày, rồi áp dụng chính sách xem xét định kỳ kiểu (R, S): mức tồn mục tiêu bằng nhu cầu mỗi ngày nhân số ngày cần phủ cộng một, trong đó số ngày phủ là thời gian giao hàng của nhà cung cấp cộng số ngày an toàn (mặc định 2). Lượng đặt là phần thiếu, làm tròn lên theo quy cách đóng gói và không dưới số lượng đặt tối thiểu:'));
  o.push(...code(L`
daily = float(n.mean())
lead = int(r["lead_time_days"] or 1)
cover = int(lead + (r["safety_days"] or 2))
target = daily * (cover + 1)
short = max(0.0, target - float(r["on_hand"]))
pack = max(float(r["pack_size"] or 1), 1.0)
qty = max(float(r["min_order_qty"] or 0), math.ceil(short / pack) * pack) if short > 0 else 0.0
days_left = float(r["on_hand"]) / daily if daily > 0 else None
over = bool(r["shelf_life_days"] and r["shelf_life_days"] <= 5 and daily > 0 and float(r["on_hand"]) > daily * r["shelf_life_days"] * 1.2)
urgent = bool(days_left is not None and days_left < lead + 0.5)
`));
  o.push(P('Món dùng số chuẩn bị theo newsvendor khi có (`recommended_qty`), nếu không thì dùng trung vị `q50`. Dùng số chuẩn bị thay vì số bán kỳ vọng làm nhu cầu nguyên liệu là cố ý: chủ quán sẽ nấu theo số đề xuất, nên nguyên liệu phải đủ cho số đó. Cờ `urgent` bật khi số ngày còn lại nhỏ hơn thời gian giao cộng nửa ngày (đặt hôm nay cũng chưa kịp); cờ `overstock_risk` bật khi nguyên liệu có hạn dùng không quá 5 ngày mà tồn vượt 1,2 lần lượng dùng hết hạn. Danh sách sắp xếp khẩn cấp trước, rồi theo có cần đặt hay không và số ngày còn lại. Nguyên liệu không có trong định mức của món nào bị bỏ qua.'));
  o.push(H4('Phát hiện hao hụt bất thường bằng CUSUM'));
  o.push(P('Hao hụt là phần tồn đếm được thấp hơn tồn lý thuyết (đầu kỳ cộng nhập trừ tiêu hao theo định mức trừ hủy). `periods` tách lịch sử giao dịch của từng nguyên liệu thành các kỳ giữa hai lần kiểm kê và tính tỷ lệ hao hụt mỗi kỳ bằng (tồn lý thuyết − tồn đếm) / lượng tiêu hao. `cusum` chạy kiểm định tích lũy một phía trên chuỗi tỷ lệ đó:'));
  o.push(...code(L`
CUSUM_WARMUP, CUSUM_K, CUSUM_H, SD_FLOOR, MIN_EXCESS = 6, 0.5, 5.0, 0.01, 0.03

def cusum(rates, warmup=CUSUM_WARMUP, k=CUSUM_K, h=CUSUM_H, floor=SD_FLOOR, min_excess=MIN_EXCESS) -> dict:
    c, first, z_last, base_last = 0.0, None, 0.0, 0.0
    for i in range(len(rates)):
        if i < warmup:
            continue
        prev = np.asarray(rates[:i], float)
        med = float(np.median(prev))
        sd = max(1.4826 * float(np.median(np.abs(prev - med))), floor)
        z = (rates[i] - med) / sd
        c = max(0.0, c + z - k)
        base_last, z_last = med, z
        if first is None and c > h and rates[i] - med >= min_excess:
            first = i
    return dict(first_alarm=first, stat=round(c, 2), baseline=base_last, z_last=round(z_last, 2),
                active=bool(len(rates) > warmup and c > h and rates[-1] - base_last >= min_excess))
`));
  o.push(P('Mức nền và độ lệch chuẩn của kỳ thứ i lấy từ **trung vị và MAD** của các kỳ trước nó, nên vài kỳ đã nhiễm bất thường không kéo mức nền lên. Báo động cần cả hai điều kiện: thống kê cộng dồn vượt ngưỡng `h = 5` (đơn vị độ lệch chuẩn) **và** chênh so với mức nền ít nhất 3 điểm phần trăm, để một nguyên liệu rất ổn định (độ lệch chuẩn gần 0) không phát báo động vì chênh lệch nhỏ vô nghĩa. Tham số `h` được chọn trên lưới 4 đến 6 trong thực nghiệm sao cho bắt được tình huống cài sẵn mà gần như không báo nhầm (chi tiết ở chương kết quả). `variance(method=...)` cho phép chọn `cusum` (mặc định) hoặc `two_period` (luật cũ: hai kỳ gần nhất cùng cao hơn nền), giữ luật cũ để so sánh. Dịch vụ nhà hàng cũng có điểm cuối `/inventory/variance` tính chênh lệch đơn giản hơn (tổng chênh lệch chia tiêu hao), dùng cho màn hình tra cứu; kiểm định thống kê chỉ có ở dịch vụ AI.'));
  o.push(...table('h-invparams', 'Tham số của mô-đun nguyên liệu', ['Tham số', 'Giá trị', 'Ý nghĩa'], [
    ['`safety_days` (mỗi nguyên liệu)', 'mặc định 2', 'Số ngày tồn an toàn cộng vào thời gian giao hàng'],
    ['`lead_time_days` (nhà cung cấp)', 'mặc định 1', 'Số ngày từ đặt đến nhận'],
    ['`pack_size`, `min_order_qty`', 'mặc định 1, 0', 'Làm tròn lượng đặt lên theo quy cách và mức tối thiểu'],
    ['Ngưỡng khẩn cấp', '`days_left < lead + 0,5`', 'Đặt hôm nay cũng có thể hết trước khi hàng về'],
    ['Nguy cơ tồn thừa', 'hạn ≤ 5 ngày và tồn > 1,2 × dùng hết hạn', 'Cảnh báo nguyên liệu dễ hỏng nhập quá nhiều'],
    ['`CUSUM_WARMUP`', '6 kỳ', 'Số kỳ tối thiểu làm mức nền'],
    ['`CUSUM_K`, `CUSUM_H`', '0,5; 5,0', 'Độ lệch cho phép; ngưỡng báo động (đơn vị độ lệch chuẩn)'],
    ['`SD_FLOOR`, `MIN_EXCESS`', '0,01; 0,03', 'Sàn độ lệch chuẩn; chênh tối thiểu 3 điểm phần trăm'],
    ['`weeks` (variance)', '8', 'Số kỳ gần nhất đưa lên giao diện'],
  ], [4.4, 4, 5.6], { size: 20, zebra: 1 }));
  o.push(P('Các tham số trên được tổng hợp ở ' + tref('h-invparams') + '. Một điểm cần nói thẳng: để CUSUM làm việc, cần ít nhất bảy lần kiểm kê (sáu kỳ khởi động cộng kỳ xét). Quán kiểm kê thưa sẽ không bao giờ thấy cảnh báo này, và đó là điều giao diện không tự báo; nhóm xem đây là hạn chế cần ghi trong hướng dẫn sử dụng.'));

  // 12.3.6
  o.push(H3('Phân tích đánh giá của khách'));
  o.push(P('**Mục tiêu.** Biến văn bản đánh giá tiếng Việt thành các mã vấn đề đếm được, phát hiện vấn đề đang tăng, gợi ý hành động từ sổ tay và soạn nháp phản hồi. Phần mặc định dùng **từ điển biểu thức chính quy**, không dùng LLM, vì ba lý do: chạy tức thì không tốn tiền, kết quả giải thích được (biết chính xác mẫu nào bắt), và kiểm thử xác định. Giới hạn đã nêu trong mã: bộ trích xuất là từ điển, độ chính xác trên văn bản người thật chưa đo. Bộ trích xuất bằng LLM nằm ở mô-đun riêng (mục 12.3.11).'));
  o.push(H4('Trích xuất khía cạnh và mã vấn đề'));
  o.push(P('Văn bản được chuẩn hóa bằng `norm`: chữ thường, đổi “đ” thành “d”, bỏ dấu qua Unicode NFD, gộp khoảng trắng. Các mẫu (`NEG`) viết trên văn bản đã bỏ dấu nên chịu được cả gõ không dấu lẫn teencode. Có 13 mã vấn đề: `SAUCE_SPILL`, `BOX_DAMAGED`, `BLAND`, `TOO_SALTY`, `TOO_SPICY`, `LATE`, `COLD_FOOD`, `SMALL`, `EXPENSIVE`, `RUDE`, `NOT_FRESH`, `MISSING_ITEM`, `DIRTY`, và bảy khía cạnh tích cực (`POS`) chỉ xét với đánh giá từ 4 sao. Hai xử lý ngữ cảnh làm giảm báo nhầm: tên món bị xóa khỏi câu trước khi so mẫu (để “Xôi mặn” không bị đếm là chê mặn) và mẫu phủ định `NEGATE` loại các mã `TOO_SALTY`, `BLAND`, `LATE`, `COLD_FOOD`, `SMALL` khi câu có “không/chưa … mặn/nhạt/trễ/nguội/ít”:'));
  o.push(...code(L`
def analyze_text(text: str, rating: int, dish_names=()):
    t = norm(text)
    for dn in dish_names:  # bỏ tên món khỏi câu (vd "Xôi mặn", "Thịt nguội", "giò heo" không phải lời chê)
        t = t.replace(dn, " ")
    issues, pos = [], []
    if t:
        for code, rx in NEG_RX.items():
            if rx.search(t) and not (code in ("TOO_SALTY", "BLAND", "LATE", "COLD_FOOD", "SMALL") and NEGATE.search(t)):
                issues.append(code)
        if rating >= 4:
            pos = [a for a, rx in POS_RX.items() if rx.search(t)]
    return issues, pos
`));
  o.push(P('Mẫu `EXPENSIVE` dùng ranh giới từ (`\\bmac\\b`, `(qua|hoi|rat|kha) dat\\b`) để “đặt món” và “gia đình” không bị bắt nhầm thành “đắt”; hai kiểm thử hồi quy ghi lại các trường hợp này (`test_dat_mon_khong_phai_gia_dat`, `test_gia_dat`). Ngoài tên món của quán, `load` còn đưa thêm cụm “gà cay” vào danh sách tên bị loại khỏi câu trước khi so mẫu.'));
  o.push(H4('Phát hiện vấn đề đang tăng'));
  o.push(P('Hàm `alerts` so tỷ lệ đánh giá nhắc một mã vấn đề trong 14 ngày gần nhất (`recent_days`) với 56 ngày liền trước đó (`base_days`) bằng kiểm định hai tỷ lệ với phương sai gộp (`_z`). Cảnh báo chỉ phát khi có ít nhất 4 lượt nhắc và z ≥ 2,5 (xấp xỉ mức ý nghĩa một phía 0,6%). Ngưỡng 4 lượt chặn trường hợp quán ít đánh giá mà vài lượt đã làm z vọt lên; ngưỡng z chọn cao hơn mức 1,64 thường dùng vì ta kiểm tra 13 mã mỗi ngày và muốn hạn chế báo nhầm do so sánh nhiều lần. Dữ liệu sau ngày xét bị loại (`day <= asof`) để phép đo theo thời gian không nhìn trước tương lai. Mỗi cảnh báo kèm ngày đầu tiên xuất hiện, nguyên nhân khả dĩ, hành động đề nghị và câu hỏi cần kiểm tra lấy từ `playbook.ISSUES`, một từ điển 13 mục mà chủ quán có thể chỉnh (bản mặc định nằm trong mã).'));
  o.push(H4('Nháp phản hồi'));
  o.push(P('`draft_replies` chọn đánh giá có chữ, chưa trả lời, từ 3 sao trở xuống trong 30 ngày, mới nhất trước, tối đa `limit` (mặc định 8). Giọng văn suy ra từ 300 phản hồi cũ của chính quán (`tone_of` đếm dấu hiệu thân thiện, lịch sự, bình dân và chọn nhóm nhiều nhất). Nội dung là **mẫu có điền chỗ trống**: lời mở, lời xin lỗi theo giọng, tối đa hai cam kết khắc phục tra từ bảng `FIX` theo mã vấn đề, lời kết. Nhóm không để LLM sinh nháp ở đường mặc định vì mẫu cho kết quả kiểm soát được từng chữ; một kiểm tra bằng mã (`FORBIDDEN`) loại bỏ các từ hứa hẹn như hoàn tiền, đền, tặng, miễn phí, giảm giá, voucher, bồi thường, và kết quả kiểm tra (`no_compensation_promise`, `length_ok`) đi kèm từng nháp để giao diện cảnh báo. Giao diện để chủ quán đọc, sửa rồi tự bấm gửi; hệ thống không bao giờ tự gửi, đúng nguyên tắc “người quyết định”.'));

  // 12.3.7
  o.push(H3('Độ co giãn giá và khuyến mãi'));
  o.push(P('**Mục tiêu.** Ước lượng khi giảm giá một món thì số bán tăng bao nhiêu, rồi chỉ đề xuất khuyến mãi khi lợi nhuận tăng ngay cả trong trường hợp xấu nhất của khoảng tin cậy. `elasticities` hồi quy OLS trên log: ln(q + 1) = a_món + ε · ln(p / p_ref) + thứ + mưa + khuyến mãi + xu hướng, với p_ref là giá trung vị của món và sai số chuẩn bền HC1. Có hai cách ước lượng, và hàm chọn cách đáng tin hơn cho từng món:'));
  o.push(...bullets([
    '**Riêng từng món** (`method = "own"`) khi món từng bán ở ít nhất hai mức giá, mỗi mức tối thiểu 7 ngày, và khoảng tin cậy 90% hẹp hơn 2,0.',
    '**Theo nhóm loại món** (`method = "group"`) khi không đủ biến động giá: gộp các món cùng `dish_type` có độ lệch chuẩn của ln(giá) lớn hơn 0,02 (tối thiểu 40 quan sát) với hiệu ứng cố định theo món, lấy hệ số chung.',
    '**Không kết luận** (`method = "none"`) nếu cả hai đều không đủ dữ liệu.',
  ]));
  o.push(P('Một ước lượng chỉ được đánh dấu `reliable` khi cận trên khoảng tin cậy còn âm (cầu thật sự giảm khi giá tăng) và khoảng rộng không quá 1,5; ngược lại giao diện nhận ghi chú “Chưa đủ dữ liệu để kết luận về giá món này”. Nhóm chọn tín hiệu “không biết” thay vì một con số có vẻ chính xác, vì với dữ liệu giá ít biến động, hệ số hồi quy rất nhiễu và một đề xuất giảm giá dựa trên đó có thể gây lỗ thật. Từ độ co giãn, `promo_ideas` thử các mức giảm 5, 10, 15, 20, 25%:'));
  o.push(...code(L`
for d in LEVELS:
    if d > max_disc:
        continue
    f = 1 - d / 100.0
    if (r["price"] * f - r["cost"]) / (r["price"] * f) < min_margin:
        continue
    def dp(eps):
        return (base * f ** eps * (r["price"] * f - r["cost"])
                - base * (r["price"] - r["cost"]))
    mid, worst = dp(r["epsilon"]), min(dp(r["ci_low"]), dp(r["ci_high"]))
    if worst >= 0 and (best is None or mid > best["delta_profit"]):
        best = dict(discount_pct=d, delta_profit=round(float(mid)),
                    delta_profit_worst=round(float(worst)),
                    extra_qty=round(float(base * f ** r["epsilon"] - base), 1))
`));
  o.push(P('Mức giảm được chọn là mức có ΔLợi nhuận kỳ vọng lớn nhất trong những mức mà **cả hai đầu khoảng tin cậy** đều không lỗ (`worst >= 0`) và biên lãi sau giảm còn tối thiểu 15% (`min_margin`). Một món bị bỏ qua nếu ước lượng không đáng tin, hoặc nhu cầu ngày đích đã cao (`q50 ≥ 1,2 ×` trung bình 14 ngày, tức mưa hay lễ đã kéo cầu lên nên giữ giá), hoặc là món `LOW` mà cầu ít co giãn (ε > −1). Kết quả sắp theo ΔLợi nhuận giảm dần, mỗi món một đề xuất (ngày gần nhất), lấy tối đa 5; bản tin lấy 2 đề xuất đầu. Đề xuất áp dụng đồng đều cho mọi khách và theo món hoặc khung giờ, không cá nhân hóa. Muốn đề xuất thành voucher thật, dịch vụ thanh toán có thêm khung giờ và ngày trong tuần cho voucher (`VoucherDiscountPolicy`), kiểm tra theo giờ Việt Nam.'));

  // 12.3.8
  o.push(H3('Thực đơn và combo'));
  o.push(P('`menu.matrix` hiện thực phân loại Kasavana–Smith trên 28 ngày gần nhất. Mỗi món có độ phổ biến (tỷ trọng trong tổng số phần bán) và đóng góp lãi gộp (giá bán trung bình trừ giá vốn). Ngưỡng phổ biến là 0,7 / n món, ngưỡng lãi là đóng góp lãi gộp trung bình có trọng số bằng số bán của cả thực đơn. Hai ngưỡng chia món thành bốn nhóm với gợi ý ' + tref('h-menu') + ':'));
  o.push(...table('h-menu', 'Bốn nhóm thực đơn và gợi ý tương ứng', ['Nhóm', 'Phổ biến', 'Lãi gộp', 'Gợi ý trong mã'], [
    ['Star', 'cao', 'cao', 'Giữ chất lượng, đặt vị trí nổi bật'],
    ['Plowhorse', 'cao', 'thấp', 'Bán chạy nhưng lãi mỏng: giảm giá vốn hoặc tăng giá nhẹ nếu khách không nhạy với giá'],
    ['Puzzle', 'thấp', 'cao', 'Lãi cao nhưng ít người gọi: đưa lên đầu menu, ghép combo'],
    ['Dog', 'thấp', 'thấp', 'Lãi thấp, ít người gọi: cân nhắc bỏ hoặc thay món'],
  ], [2.4, 2, 2, 7.6], { zebra: 1, center: [1, 2] }));
  o.push(P('Combo dùng luật kết hợp trên giỏ hàng của 56 ngày gần nhất, giới hạn ở **cặp món**: với mỗi đơn lấy tập món (không lặp), đếm từng món và từng cặp. Cặp được giữ khi độ hỗ trợ (support) ≥ 1% số đơn và độ nâng (lift) ≥ 1,2; lấy 5 cặp lift cao nhất:'));
  o.push(...code(L`
for (a, b), c in pair.items():
    sup = c / n
    if sup < min_support:
        continue
    lift = sup / ((single[a] / n) * (single[b] / n))
    if lift < min_lift:  # lift <= 1: hai món không đi cùng nhau hơn ngẫu nhiên, không phải gợi ý combo
        continue
    out.append(dict(items=[names.get(a), names.get(b)], dish_ids=[int(a), int(b)], support=round(sup, 4), confidence=round(c / single[a], 3), lift=round(lift, 2)))
`));
  o.push(P('Điều kiện lift ≥ 1,2 loại những cặp gồm hai món rất phổ biến nhưng đi cùng nhau đúng bằng ngẫu nhiên (lift = 1), thứ mà chỉ xét support sẽ gợi ý nhầm. Kiểm thử `test_bo_cap_lift_thap` tái hiện tình huống này. Việc giới hạn ở cặp là đánh đổi để mã đơn giản và kết quả dễ diễn giải; combo ba món sẽ cần thuật toán Apriori thật sự. Hàm `matrix` nhận tham số `asof` để tính “như thể hôm nay là ngày đó”, dùng cho đánh giá theo thời gian.'));

  // 12.3.9
  o.push(H3('Giờ mở cửa và xu hướng loại món'));
  o.push(P('`hours.analyze` cho hai kết quả trên cửa sổ 56 ngày. Thứ nhất, **nhu cầu bỏ lỡ**: trong `browse_hourly`, các (thứ, giờ) quán đóng cửa nhưng khách vẫn xem; số đơn bỏ lỡ ước lượng bằng lượt xem mỗi tuần nhân tỷ lệ chuyển đổi (đơn / lượt xem) của cùng giờ lúc quán mở, và chỉ giữ khung có ít nhất 1 đơn mỗi tuần; lãi gộp ước tính = số đơn × giá trị đơn trung bình × biên lãi (1 − tỷ lệ giá vốn trung bình). Thứ hai, **giờ mở nhưng lỗ**: so lãi gộp trung bình mỗi giờ với chi phí ca của **chính giờ đó** (`shift_cost_by_hour`: tổng số người nhân lương giờ của các ca đang trực trong `staff_shifts`; ca trực nửa giờ tính nửa, ca qua đêm tính sang ngày sau; lấy trung bình theo bảy ngày trong tuần), nêu khi lãi gộp thấp hơn 90% chi phí ca. Ví dụ quán Gà Rán Giòn Tan có 3 người bếp × 30.000 đồng và 2 người đóng gói × 24.000 đồng, tức 138.000 đồng mỗi giờ. Kết luận “giờ lỗ” chỉ nên xem là gợi ý vì giờ vắng có thể vẫn cần người sơ chế; giả định về nhu cầu bỏ lỡ được ghi trong trường `assumptions` (“ước lượng nhu cầu bỏ lỡ = lượt xem lúc đóng cửa × tỉ lệ chuyển đổi cùng giờ lúc mở; chưa tính huỷ/nhập thêm hàng”) và giao diện hiện nó dưới danh sách. Bản tin chỉ gợi ý “mở thử hai tuần rồi đo lại”, không bảo đảm doanh thu.'));
  o.push(P('`trends.py` tính xu hướng loại món toàn khu: tỷ trọng theo tuần (thứ Hai đến Chủ nhật, chỉ tuần đủ 7 ngày) của từng `dish_type` trong những quán có bán loại đó, rồi hồi quy tuyến tính có trọng số nghịch đảo phương sai nhị thức trên 6 tuần gần nhất. Nhãn `RISING` hoặc `DECLINING` đòi hỏi |z| ≥ 3 và thay đổi tương đối ≥ 15%; dưới 30 phần mỗi tuần hoặc thiếu tuần thì nhãn `NO_DATA`. Mô-đun này đã hiện thực và được `eval/scenarios_eval.py` gọi để đo, nhưng **chưa được nối vào điểm cuối HTTP hay giao diện**; nhóm ghi rõ để báo cáo không nói quá phạm vi.'));

  // 12.3.10
  o.push(H3('Bản tin hằng ngày và hỏi đáp'));
  o.push(P('`briefing.build` là nơi mọi bộ phân tích gặp nhau. Nó gọi dự báo một lần rồi truyền cho các bộ khác, thu về các danh sách kết quả, và chuyển mỗi phát hiện đáng chú ý thành một “hành động” có khóa, loại, độ ưu tiên, tiêu đề, chi tiết kèm số liệu, gợi ý, câu hỏi cần kiểm tra và bằng chứng. Độ ưu tiên là hằng số hoặc công thức đơn giản (' + tref('h-prio') + '); danh sách cuối cùng sắp theo độ ưu tiên giảm dần.'));
  o.push(...table('h-prio', 'Nguồn và độ ưu tiên của các loại hành động trong bản tin', ['Loại', 'Điều kiện sinh', 'Độ ưu tiên'], [
    ['`REVIEW`', 'Mỗi cảnh báo vấn đề đang tăng', '100 + z'],
    ['`INVENTORY`', 'Nguyên liệu bị CUSUM đánh dấu hao hụt', '95'],
    ['`PURCHASING`', 'Nguyên liệu `urgent` và có lượng đề nghị > 0', '90'],
    ['`PRICING`', 'Hai đề xuất khuyến mãi đầu', '60 + ΔLợi nhuận / 1000'],
    ['`HOURS`', 'Khung đóng cửa bỏ lỡ lớn nhất', '55'],
    ['`MENU`', 'Món Plowhorse đầu tiên có tỷ trọng > 10%', '40'],
  ], [3, 7.2, 3.8], { zebra: 1, center: [2] }));
  o.push(P('Thứ tự này phản ánh mức độ cấp bách: chất lượng đang xấu đi và thất thoát hàng ngày hơn là cơ hội tối ưu hóa. Bản tin cũng chứa danh sách chuẩn bị hôm nay, 12 nguyên liệu đầu, tóm tắt đánh giá, nháp trả lời, giá, thực đơn, combo, giờ mở cửa và `data_notes` ghi ba giới hạn dữ liệu (dữ liệu mô phỏng, bộ trích xuất là từ điển, dự báo nhiều ngày không đệ quy). Phần “lời kể” (`narration`) là câu tiêu đề khi không có LLM; có khóa Gemini thì hàm `narrate` gọi mô hình soạn 4 đến 6 câu chỉ dựa trên số liệu trong JSON. Lời đó phải qua `critic.verify` (chương 13): nếu có một con số không nằm trong dữ kiện đưa vào, hoặc nhà cung cấp lỗi, hoặc hết hạn mức một lần gọi, hệ thống bỏ lời của mô hình và dùng câu dựng sẵn. Bản tin vì vậy luôn mở được, chỉ khác ở câu mở đầu.'));
  o.push(P('`persist` lưu bản tin vào `advisor_report` và ghi từng hành động vào `action_audit` với khóa `ngày:khóa_hành_động`. Chưa quyết định (`PROPOSED`) thì cập nhật theo số liệu mới; đã chấp nhận, từ chối hoặc áp dụng thì **giữ nguyên làm bằng chứng**, để chủ quán sau này xem lại mình đã quyết định gì dựa trên số liệu nào:'));
  o.push(...code(L`
for a in b["actions"]:
    key = f"{b['as_of']}:{a['key']}"
    exists = db.q(f"select id from {config.AI_SCHEMA}.action_audit where restaurant_id=:r and action_key=:k", r=b["restaurant_id"], k=key)
    if exists.empty:
        db.run(f"insert into {config.AI_SCHEMA}.action_audit(restaurant_id,action_key,category,title,payload,status,created_at) values(:r,:k,:c,:t,:p,'PROPOSED',now())",
               r=b["restaurant_id"], k=key, c=a["category"], t=a["title"], p=json.dumps(a, ensure_ascii=False, default=str))
    else:  # chưa quyết định thì cập nhật theo số liệu mới; đã quyết định thì giữ nguyên làm bằng chứng
        db.run(f"update {config.AI_SCHEMA}.action_audit set title=:t, payload=:p where id=:i and status='PROPOSED'",
               i=int(exists.iloc[0]["id"]), t=a["title"], p=json.dumps(a, ensure_ascii=False, default=str))
`));
  o.push(H4('Hỏi đáp'));
  o.push(P('`chat.answer` định tuyến câu hỏi theo ý định bằng từ khóa trên văn bản đã bỏ dấu, theo thứ tự cố định: kho và nhập hàng, đánh giá, dự báo, giá và khuyến mãi, thực đơn và combo, giờ mở cửa, doanh thu và số đơn; không khớp thì trả bản tin rút gọn. Mỗi nhánh gọi đúng bộ phân tích tương ứng và trả về câu trả lời, ý định nhận diện, dữ liệu gốc và danh sách **nguồn** (ví dụ `["ingredient_stock", "dish_ingredients", "forecast"]`) mà giao diện hiện bên dưới. Điểm quan trọng: **hệ thống không sinh SQL tự do**. Hai chỉ số doanh thu và số đơn dùng hai mẫu SQL cố định trong từ điển `METRICS` với tham số ràng buộc (quán, khoảng ngày), nên câu hỏi của người dùng không bao giờ trở thành câu lệnh. Khoảng ngày suy ra từ từ khóa (“tuần” 7 ngày, “tháng” 30, “hôm qua/hôm nay” 1, mặc định 7). Thứ tự khớp từ khóa có thể sai trong câu hỏi mơ hồ (câu có cả “tồn” và “doanh thu” sẽ vào nhánh kho), một hạn chế của định tuyến bằng luật mà mô-đun LLM ở mục sau cố khắc phục.'));
  o.push(...table('h-api', 'Các điểm cuối của dịch vụ AI dưới tiền tố `/api/v1/ai/advisor`', ['Phương thức và đường dẫn', 'Nội dung', 'Ghi chú'], [
    ['GET `/briefing?refresh=`', 'Bản tin hôm nay', 'Đệm theo (quán, ngày) trong bộ nhớ; `refresh=true` tính lại'],
    ['GET `/forecast?horizon=`', 'Dự báo phân vị và số chuẩn bị', 'horizon 1 đến 7'],
    ['GET `/forecast/evaluation`', 'WAPE, pinball, độ phủ 80%', 'Ghi `model_metric`'],
    ['GET `/inventory/plan`, `/inventory/variance`', 'Gợi ý nhập; chênh lệch kiểm kê (CUSUM)', ''],
    ['GET `/reviews/summary`, `/reviews/drafts`', 'Tóm tắt và cảnh báo; nháp phản hồi', '`limit` mặc định 8'],
    ['GET `/pricing/elasticity`, `/pricing/ideas`', 'Độ co giãn; ý tưởng khuyến mãi', ''],
    ['GET `/menu`, `/hours`', 'Ma trận thực đơn và combo; giờ mở cửa', ''],
    ['GET `/actions?status=`', 'Lịch sử hành động đề xuất', 'Tối đa 100, mới nhất trước'],
    ['POST `/actions/{id}/decision`', 'Chấp nhận, từ chối, đã áp dụng', 'Kiểm tra trạng thái hợp lệ; 404 nếu không thuộc quán'],
    ['POST `/chat`', 'Hỏi đáp theo luật', 'Thiếu câu hỏi: 400'],
    ['GET `/status`', 'Tình trạng, ngày hệ thống, có LLM không', 'Không cần xác thực'],
    ['POST `/chat/llm`, `/reviews/extract-llm`', 'Hỏi đáp và trích xuất bằng LLM', 'Cần khóa; 503 nếu thiếu, 502 nếu nhà cung cấp lỗi'],
  ], [5.2, 5, 3.8], { size: 20, zebra: 1 }));
  o.push(P(tref('h-api') + ' liệt kê giao diện HTTP. Tất cả điểm cuối (trừ `/status`) phụ thuộc `auth.current_restaurant`, và hàm `_clean` trong `routes.py` chuyển DataFrame, số NumPy, ngày giờ và NaN sang JSON hợp lệ (NaN thành `null`), vì JSON chuẩn không có NaN và trình duyệt sẽ không phân tích được.'));

  // 12.3.11
  o.push(H3('Mô-đun LLM và đa tác tử (giới thiệu ngắn)'));
  o.push(P('Ngoài đường phân tích xác định ở trên, gói `advisor/llm/` chứa một mô-đun độc lập dùng mô hình ngôn ngữ: ứng dụng khách Gemini qua REST có thử lại, hạn mức số lần gọi và số token cho mỗi yêu cầu (`Budget(max_calls=24, max_total_tokens=80000)`), trích xuất khía cạnh bằng LLM với kiểm tra bằng chứng, một bộ công cụ bao quanh các hàm phân tích có sẵn, và hệ đa tác tử (điều phối, chuyên gia, người viết, phản biện) bảo đảm mọi con số trong câu trả lời đều đến từ kết quả công cụ. Khi không có khóa, hai điểm cuối LLM trả 503 kèm thông báo rõ và toàn bộ phần xác định vẫn hoạt động. Khung “Hỏi cố vấn” trên trang chủ quán gọi `/chat/llm` ở hai chế độ: “Hỏi AI” (một tác tử, mặc định) và “Phân tích sâu” (đa tác tử); điểm cuối trích xuất chỉ dùng qua API. Mô-đun này được trình bày đầy đủ ở chương 13.'));

  // ------------------------------------------------------------------ 12.4
  o.push(H2('Hiện thực giao diện chủ quán'));
  o.push(P('Ứng dụng chủ quán (`apps/restaurant`, Next.js App Router) thêm hai mục vào thanh điều hướng, khai báo trong `layout.tsx` và `BottomNav.tsx`: “Cố vấn AI” (`/advisor`, biểu tượng Sparkles) và “Kho & vận hành” (`/inventory`, biểu tượng Package). Cả hai trang là thành phần khách (`\'use client\'`) dùng TanStack Query để gọi API và quản lý trạng thái tải. Lớp gọi API nằm ở `packages/api/src/advisor.ts`, dùng chung bộ gọi HTTP của monorepo (tự đính token): `advisorApi` gọi dịch vụ AI qua cổng API (tiền tố `/api/v1/ai/advisor`, phản hồi JSON thuần), còn `opsApi` gọi dịch vụ nhà hàng (`/api/v1/restaurants/my/...`, phản hồi bọc kiểu `IBackendRes` nên được gỡ bằng `unwrap`). Kiểu TypeScript của bản tin (`AdvisorBriefing`) khai báo đủ từng trường mà trang dùng, nên đổi tên cột ở dịch vụ AI sẽ báo lỗi biên dịch thay vì hỏng thầm lặng.'));
  o.push(...table('h-fe', 'Các màn hình và thành phần giao diện của Advisor', ['Màn hình', 'Tệp', 'Dữ liệu và thao tác'], [
    ['Cố vấn AI', '`advisor/page.tsx`, `features/advisor/*`', '`getBriefing`, `getActions(PROPOSED)`, `decide`, `getStatus`, `chat`, `chatLlm`; gửi phản hồi qua `reviewApi`; nút Phân tích lại'],
    ['Kho & vận hành, tab Tồn kho', '`inventory/page.tsx`', '`ingredients`, `stock`; nhập, kiểm kê, hủy từng nguyên liệu'],
    ['Tab Nguyên liệu theo món', '`features/inventory/RecipeEditor.tsx`', '`bom`, `saveBom`, `saveIngredient`, `saveDishOps`'],
    ['Tab Giá vốn món', '`inventory/page.tsx`', '`dishOps`, `saveDishOps` (ghi khi rời ô nhập)'],
    ['Tab Giờ mở cửa', '`inventory/page.tsx`', '`hours`, `saveHours`'],
    ['Tab Ca làm, Ngày nghỉ', '`features/inventory/StaffTabs.tsx`', '`shifts`, `saveShifts`, `closures`, `addClosure`, `removeClosure`'],
    ['Màn sửa món', '`features/menu/components/DishEditModal.tsx`', 'Nhúng `RecipeEditor` qua nút “Khai nguyên liệu cho món này”'],
  ], [3.6, 5.4, 5], { size: 20, zebra: 1 }));
  o.push(H3('Trang Cố vấn AI'));
  o.push(P('Trang gọi bản tin với `staleTime` 5 phút, nên chuyển tab qua lại không tính lại. Cấu trúc đọc từ trên xuống theo mức cần xử lý: đầu trang là thẻ xanh có tên quán, ngày, câu tóm tắt và dự báo thời tiết cùng nút **Phân tích lại** (gọi `getBriefing(true)`, ghi đè dữ liệu đệm và làm mới danh sách hành động); tiếp theo là danh sách “Việc nên làm”; rồi hai thẻ song song “Chuẩn bị hôm nay” và “Nguyên liệu cần đặt”; “Đánh giá của khách” kèm nháp phản hồi; “Thực đơn” và “Giờ mở cửa”; cuối cùng ô “Hỏi cố vấn” và các ghi chú dữ liệu. Các ảnh dưới đây chụp trang với dữ liệu mô phỏng của quán “Gà Rán Giòn Tan” (ngày hệ thống cố định 09/12/2026).'));
  o.push(P('Luồng tải trang được tóm tắt ở ' + fref('h-seq-bantin') + ': yêu cầu đi qua cổng API, được xác thực và gắn với quán, rồi hoặc trả bản tin đã tính trong ngày (từ bộ nhớ của tiến trình), hoặc tính mới, lưu `advisor_report`, `action_audit` và trả về.'));
  o.push(...figure('h-seq-bantin', 'Chuỗi tải bản tin hằng ngày từ trang Cố vấn AI đến dịch vụ AI', FIG + 'h-seq-bantin.png', { width: 15.5 }));
  o.push(...figure('h-advisor-1', 'Trang Cố vấn AI: đầu trang và danh sách việc nên làm, mỗi việc có nhãn loại, số liệu, gợi ý và nút Đã áp dụng/Bỏ qua', FIG + 'h-advisor-1.png', { width: 13.5 }));
  o.push(P(fref('h-advisor-1') + ' cho thấy cách trình bày một hành động: nhãn màu theo loại (`CAT_LABEL`, `CAT_COLOR`), tiêu đề, đoạn chi tiết có con số cụ thể, danh sách gợi ý và hai nút. Khóa tra cứu bản ghi quyết định là `${as_of}:${key}`, khớp với cách `persist` đặt khóa; nếu bản ghi đã không còn ở trạng thái `PROPOSED` thì thay hai nút bằng dòng “Đã xử lý”. Bấm nút gọi `decide` rồi làm mới danh sách hành động, nên quyết định lưu bền ở bảng `action_audit` chứ không chỉ ở trình duyệt.'));
  o.push(...figure('h-advisor-2', 'Trang Cố vấn AI: bảng chuẩn bị hôm nay (dự báo kèm khoảng 80%) và danh sách nguyên liệu cần đặt', FIG + 'h-advisor-2.png', { width: 13.5 }));
  o.push(P(fref('h-advisor-2') + ' hiển thị cùng lúc dự báo trung vị với khoảng 10–90%, số nên chuẩn bị và mức “hiện tại” (trung bình 7 ngày × 1,1), để chủ quán thấy ngay đề xuất chênh bao nhiêu so với thói quen. Chú thích dưới bảng giải thích cách tính mức hiện tại và ý nghĩa dấu “—”. Với nguyên liệu, mỗi dòng gồm tồn, số ngày còn đủ và lượng đặt kèm chi phí ước tính; trạng thái rỗng hiện câu “Tồn kho đủ cho vài ngày tới”.'));
  o.push(...figure('h-advisor-3', 'Trang Cố vấn AI: thẻ đánh giá của khách với nháp phản hồi chờ duyệt, giọng văn và nút Gửi phản hồi, Sửa', FIG + 'h-advisor-3.png', { width: 13.5 }));
  o.push(P('Trong ' + fref('h-advisor-3') + ', các nháp được hiển thị cùng câu trích đánh giá gốc và số sao. Nếu `checks.no_compensation_promise` sai thì dòng cảnh báo đỏ “có lời hứa bồi thường, hãy sửa” xuất hiện; nút **Sửa** mở ô soạn ngay tại chỗ, nút **Gửi phản hồi** gọi `PUT /api/v1/reviews` kèm `replySource = AI_ASSISTED` rồi bỏ nháp đó khỏi danh sách. Không có đường gửi tự động: mỗi phản hồi tới khách đều do chủ quán bấm. Ảnh chụp cho thấy một hạn chế của bộ nháp theo mẫu: câu trả lời cho nhiều đánh giá khác nhau gần giống nhau, vì chúng chỉ khác phần cam kết khắc phục theo mã vấn đề.'));
  o.push(...figure('h-advisor-4', 'Trang Cố vấn AI: phân loại thực đơn và khung giờ mở cửa', FIG + 'h-advisor-4.png', { width: 13.5 }));
  o.push(P(fref('h-advisor-4') + ' gồm thẻ thực đơn (nhóm Kasavana–Smith và lãi gộp mỗi phần) và thẻ giờ mở cửa, liệt kê các khung giờ có lãi gộp trung bình không đủ trả chi phí ca làm.'));
  o.push(...figure('h-advisor-5', 'Khung Hỏi cố vấn: ba chế độ hỏi, câu trả lời, số con số đã đối chiếu, chuyên gia và nguồn', FIG + 'h-advisor-5.png', { width: 13.5 }));
  o.push(P('Khung hỏi cố vấn (' + fref('h-advisor-5') + ') có ba chế độ: **“Hỏi AI”** (mặc định, một tác tử có phản biện), **“Phân tích sâu”** (điều phối nhiều chuyên gia, tốn khoảng gấp đôi token) và **“Trả lời nhanh”** (luật định sẵn, không gọi mô hình). Chọn mặc định theo kết quả đo ở chương thực nghiệm: nhiều tác tử không đúng hơn nhưng chậm và đắt hơn. Trang hỏi `/status` trước: dịch vụ chưa có khóa thì hai chế độ AI bị khóa và chủ quán vẫn dùng được trả lời nhanh. Dưới mỗi câu trả lời là một dòng nói rõ đã đối chiếu bao nhiêu con số với dữ liệu của quán, chuyên gia nào tham gia và nguồn nào được dùng; nếu tác tử phản biện phải lược một ý, dòng này nói thẳng. Lượt hỏi AI thường mất vài giây đến hơn mười giây, nên thời gian chờ của lớp gọi API và của proxy Next.js được nới lên 120 giây. Câu hỏi và trả lời chỉ giữ trong trạng thái cục bộ, chưa lưu lại.'));
  o.push(H4('Trạng thái tải và lỗi'));
  o.push(P('Trang xử lý ba trạng thái: đang tải (“Đang phân tích dữ liệu quán của bạn...”), lỗi hoặc không có dữ liệu (“Không tải được bản tin. Kiểm tra dịch vụ AI đang chạy (cổng 8089) và thử lại.”), và có dữ liệu. Lần tải đầu của một quán trong ngày có thể mất vài giây đến vài chục giây vì phải huấn luyện mô hình; vì thế cổng API đặt `response-timeout: -1` cho tuyến AI (không giới hạn thời gian chờ) và trang chỉ hiện chữ chờ thay vì thanh tiến độ. Nhóm chấp nhận cách trình bày đơn giản này vì lần tải sau trong ngày gần như tức thì nhờ bộ nhớ đệm; cải thiện tự nhiên là chạy bản tin trước vào buổi sáng bằng tác vụ định kỳ, hiện chưa làm.'));
  o.push(H3('Trang Kho & vận hành'));
  o.push(P('Trang có sáu tab: Tồn kho nguyên liệu, Nguyên liệu theo món, Giá vốn món, Giờ mở cửa, Ca làm, Ngày nghỉ. Truy vấn của tab chỉ chạy khi tab được mở (`enabled: tab === ...`) để không tải dữ liệu thừa. Tab tồn kho liệt kê nguyên liệu với tồn hệ thống, đơn giá, hạn dùng và ba thao tác Nhập, Kiểm kê, Hủy cho một số lượng nhập ở ô bên cạnh; nút bị vô hiệu khi ô trống hoặc đang gửi.'));
  o.push(...figure('h-kho-ton', 'Trang Kho & vận hành, tab Tồn kho nguyên liệu: tồn, đơn giá, hạn dùng và thao tác Nhập, Kiểm kê, Hủy', FIG + 'h-kho-ton.png', { width: 14 }));
  o.push(P(fref('h-kho-ton') + ' chụp tab đầu tiên; dòng chú thích nhắc rằng khi đơn giao xong hệ thống tự trừ nguyên liệu theo định mức và kiểm kê đặt lại tồn theo số đếm. Đây là chỗ người dùng tạo ra dữ liệu mà mô-đun phát hiện hao hụt cần: mỗi lần bấm Kiểm kê sinh một giao dịch `STOCKTAKE`.'));
  o.push(...figure('h-kho-dinhmuc', 'Tab Nguyên liệu theo món: danh sách món với số nguyên liệu đã khai và bộ soạn định mức', FIG + 'h-kho-dinhmuc.png', { width: 14 }));
  o.push(P('Bộ soạn định mức (`RecipeEditor`, ' + fref('h-kho-dinhmuc') + ') cho khai từng dòng gồm nguyên liệu, lượng cho một phần và phần trăm hao hụt chế biến, hoặc tạo nguyên liệu mới ngay tại chỗ. Bên dưới, giao diện tự tính **giá nguyên liệu một phần** (Σ lượng × (1 + hao hụt) × đơn giá) với nút “dùng làm giá vốn”, và **số phần còn có thể làm** từ tồn hiện tại (tối thiểu của tồn chia lượng cần cho từng nguyên liệu). Hai con số này giúp chủ quán thấy ngay hệ quả của việc khai định mức và là cách thuận tiện nhất để có giá vốn, nguyên liệu quan trọng nhất của newsvendor. Món chưa khai hiện nhãn cam “chưa khai” để nhắc rằng kho sẽ không tự trừ cho món đó.'));
  o.push(...figure('h-menu-dinhmuc', 'Màn sửa món có tab khai nguyên liệu: cùng bộ soạn định mức nhúng trong chỉnh sửa thực đơn', FIG + 'h-menu-dinhmuc.png', { width: 15 }));
  o.push(P('Để chủ quán không phải rời trang thực đơn, cùng thành phần `RecipeEditor` được nhúng vào màn sửa món (' + fref('h-menu-dinhmuc') + '), bật bằng liên kết “Khai nguyên liệu cho món này”. Dùng lại một thành phần cho hai nơi là lý do `RecipeEditor` nhận `dishId` làm thuộc tính duy nhất và tự tải dữ liệu bằng TanStack Query: hai nơi chia sẻ cùng khóa truy vấn (`[\'ops\', \'bom\']`) nên lưu ở một nơi thì nơi kia thấy ngay. Tab Giờ mở cửa cho sửa giờ mở, đóng từng ngày (giờ đóng nhỏ hơn giờ mở nghĩa là qua nửa đêm), tab Ca làm và Ngày nghỉ cho khai nhân sự và ngày đóng cửa đột xuất, hai nguồn mà `hours.analyze` dùng để so chi phí ca với lãi gộp.'));

  // ------------------------------------------------------------------ 12.5
  o.push(H2('Truyền sự kiện và tích hợp với hệ thống nền'));
  o.push(P('Advisor cần hai luồng thông tin từ hệ thống giao dịch: biết đơn nào đã giao (để trừ kho) và biết các mốc thời gian của đơn (để tính thời gian chế biến). Nhóm hiện thực cả hai trên hạ tầng Kafka có sẵn. Nguyên tắc chung là **không để một lỗi Kafka làm hỏng giao dịch nghiệp vụ**, và **không mất sự kiện khi giao dịch đã chốt**; mẫu Transactional Outbox đáp ứng cả hai. ' + tref('h-kafka') + ' liệt kê các chủ đề liên quan.'));
  o.push(...table('h-kafka', 'Các chủ đề Kafka của Advisor và trạng thái hiện thực', ['Chủ đề', 'Bên phát', 'Bên nhận', 'Trạng thái'], [
    ['`order_status_events_topic`', 'Dịch vụ đơn hàng (`OrderStatusEvents.record`)', 'Dịch vụ nhà hàng (`OrderStatusStockListener`, nhóm `restaurant-stock-group`)', 'Đã hiện thực cả hai đầu; chỉ xử lý trạng thái `DELIVERED`'],
    ['`dish_stock_events_topic`', 'Dịch vụ nhà hàng (`RestaurantEventProducer.publishDishStock`)', 'Chưa có bên nhận trong dịch vụ AI', 'Bên phát có; chỉ phát khi chủ quán sửa số phần (lý do `OWNER_SET`)'],
    ['`search_events_topic`', 'Dịch vụ nhà hàng', 'Dịch vụ tương tác (có từ trước)', 'Đã thêm trường `ts`; Advisor chưa dùng'],
  ], [3.6, 3.8, 3.8, 2.8], { size: 20, zebra: 1 }));
  o.push(H3('Transactional Outbox'));
  o.push(P('Cả dịch vụ đơn hàng và dịch vụ nhà hàng đã dùng Transactional Outbox từ Đồ án 1 và Advisor tận dụng lại thay vì tự gọi Kafka. `OrderEventProducer.publishOrderStatusEvent` và `DurableEvents.append` chỉ **ghi một dòng** vào bảng outbox (chủ đề, khóa, kiểu tải, tải dạng JSON) trong cùng giao dịch cơ sở dữ liệu với thay đổi nghiệp vụ; `append` còn bổ sung `eventId` ngẫu nhiên nếu thiếu. Một bộ phát chạy nền (`EventOutboxPublisher`, chu kỳ mặc định 1 giây) lấy tối đa 50 dòng đến hạn, **thuê** từng dòng 30 giây bằng câu lệnh cập nhật có điều kiện để nhiều bản sao dịch vụ không gửi trùng, gửi lên Kafka với tiêu đề `event-id`, và chỉ đánh dấu đã gửi sau khi nhận xác nhận trong thời hạn cửa sổ (`OutboxPublishWindow`). Gửi hỏng thì dòng được thử lại. Bảo đảm thu được là **giao ít nhất một lần với mã sự kiện ổn định**: không mất sự kiện, nhưng người nhận phải chịu được trùng lặp, đây chính là lý do việc trừ kho phải idempotent. Chỉ cho phép kiểu tải `java.util.Map` hoặc lớp trong `com.eatzy.common.event`, để một dòng outbox bị can thiệp không thể khiến bộ phát khởi tạo lớp tùy ý.'));
  o.push(H3('Sự kiện đổi trạng thái đơn và các mốc thời gian'));
  o.push(P('Trạng thái đơn đổi ở hai nơi: `OrderFulfillmentCommands` (quán nhận, sẵn sàng; tài xế lấy hàng, đến nơi) và `OrderSagaService` (tài xế nhận đơn, giao xong, hủy, vì các bước này phải phối hợp với thanh toán). Cả hai gọi cùng một hàm `OrderStatusEvents.record` trong giao dịch đổi trạng thái. Hàm này làm hai việc: ghi mốc thời gian còn thiếu vào đơn (`acceptedAt` khi `PREPARING`, `readyAt` khi `READY`, `pickedUpAt` khi `PICKED_UP`; chỉ ghi lần đầu), rồi dựng sự kiện giàu thông tin để ghi vào outbox. Khi đơn bị hủy, Saga ghi thêm bên hủy: quán từ chối thì `rejectedAt`, khách hoặc hệ thống hủy thì `cancelledAt`. Các cột mốc nằm trong migration `V3__advisor_order_milestones.sql` của dịch vụ đơn hàng (cùng `cancelled_at`, `cancelled_by`, `rejection_code`); chúng cho phép `data.order_headers` tính thời gian chế biến (`ready_at − accepted_at`), thời gian chờ tài xế và phân tích lý do từ chối. Sự kiện gồm `orderId`, `restaurantId`, `customerId`, `status`, `prevStatus`, `ts`, danh sách `items` (mã món, số phần, giá lúc mua), `subtotal`, `discountAmount`, `voucherIds`, `cancellationReason`, `cancelledBy`. Một điểm khác với hợp đồng mẫu `docs/ai-advisor/contracts/order_status_event.json`: hợp đồng có trường `options` cho từng món, mã hiện chưa điền trường này, nên định mức của tùy chọn (thêm topping, cỡ lớn) chưa được trừ. Sự kiện nằm chung giao dịch với việc đổi trạng thái: hoặc cả hai cùng được ghi, hoặc cả hai cùng hủy, nên không có đơn đã giao mà thiếu sự kiện trừ kho.'));
  o.push(H3('Trừ kho khi đơn hoàn thành'));
  o.push(P(fref('h-seq-trukho') + ' trình bày chuỗi xử lý. `OrderStatusStockListener` nghe chủ đề với nhóm `restaurant-stock-group`, bỏ qua mọi trạng thái khác `DELIVERED`, gộp số phần theo món rồi gọi `consumeForOrder` (mục 12.3.5). Nhờ kiểm tra `existsBySourceOrderIdAndType`, một sự kiện giao lại không trừ kho lần hai.'));
  o.push(...figure('h-seq-trukho', 'Chuỗi trừ kho nguyên liệu khi đơn được giao: từ đổi trạng thái đơn đến ghi giao dịch tiêu hao', FIG + 'h-seq-trukho.png', { width: 15.5 }));
  o.push(P('Khi trừ kho gặp lỗi, bộ nghe **không tự bắt lỗi** mà để ngoại lệ đi ra ngoài. Bộ xử lý lỗi dùng chung của hệ thống (`KafkaFailureConfiguration`) thử lại bốn lần, mỗi lần cách một giây; vẫn hỏng thì chuyển tin nhắn sang chủ đề thư chết `order_status_events_topic.DLT`. Nhờ vậy cơ sở dữ liệu ngưng vài giây không làm mất lượt trừ kho, còn một tin nhắn sai định dạng không chặn các đơn phía sau. Thử lại an toàn vì việc trừ kho idempotent theo mã đơn. Một giới hạn còn lại: chưa có bộ nghe cho `dish_stock_events_topic` trong dịch vụ AI; số liệu tồn món theo ngày (`dish_stock_snapshot`) và lượt xem (`browse_hourly`) hiện do bộ mô phỏng nạp, vì chưa có dữ liệu thật để nạp từ sự kiện.'));
  o.push(H3('Thay đổi cơ sở dữ liệu'));
  o.push(P('Mọi cột và bảng mới được tạo bằng migration Flyway có phiên bản, không dựa vào `ddl-auto: update`, để cấu trúc lặp lại được trên môi trường sạch và rà soát được trong mã. ' + tref('h-flyway') + ' tổng hợp; riêng lược đồ `eatzy_ai_db` do dịch vụ AI tự tạo bằng `ensure_ai_schema` lúc khởi động (gọi trong `lifespan` của `main.py`, chạy trong luồng riêng để không chặn vòng lặp sự kiện), vì dịch vụ Python không dùng Flyway.'));
  o.push(...table('h-flyway', 'Migration và bảng mới của Advisor', ['Nơi', 'Tệp hoặc cơ chế', 'Nội dung'], [
    ['Dịch vụ nhà hàng', '`V4__advisor_operations.sql`', 'Thêm 9 cột vào `dishes` (giá vốn, độ dễ hỏng, thu hồi, loại món, ...); bảng `suppliers`, `ingredients`, `dish_ingredients`, `ingredient_stock`, `stock_transactions`, `opening_hours`, `restaurant_closures`, `staff_shifts`'],
    ['Dịch vụ đơn hàng', '`V3__advisor_order_milestones.sql`', 'Thêm 7 cột mốc và lý do vào `orders`'],
    ['Dịch vụ AI', '`db.ensure_ai_schema()`', 'Tạo `eatzy_ai_db` và bảng `advisor_report`, `action_audit`, `model_metric` nếu chưa có'],
    ['Bộ mô phỏng', '`tools/eatzy-sim/eatzy_sim/load.py`', 'Tạo và nạp `browse_hourly`, `dish_stock_snapshot`, `dish_stock_event`, `event` của `eatzy_ai_db`'],
  ], [3, 4.4, 6.6], { size: 20, zebra: 1 }));

  // ------------------------------------------------------------------ 12.6
  o.push(H2('Bảo mật, cấu hình và triển khai'));
  o.push(H3('Xác thực và cô lập dữ liệu giữa các quán'));
  o.push(P('Tính chất bảo mật quan trọng nhất của Advisor là chủ quán A không bao giờ thấy dữ liệu quán B. Nhóm thực hiện bằng một quy tắc thống nhất: **mã quán luôn suy ra từ token, không bao giờ nhận từ client**. Phụ thuộc `auth.current_restaurant` xác minh chữ ký JWT RS256 bằng khóa công khai lấy từ JWKS của dịch vụ xác thực (`PyJWKClient`, giữ khóa trong bộ nhớ), lấy `user.id`, rồi tìm quán có `owner_id` tương ứng; token thiếu hoặc sai thì 401, tài khoản không sở hữu quán thì 403. Mọi hàm phân tích nhận `restaurant_id` làm tham số đầu tiên và mọi truy vấn đều ràng buộc theo tham số có tên, không ghép chuỗi giá trị người dùng. Điểm cuối cho phép danh sách mã (`/reviews/extract-llm`) lọc thêm `restaurant_id = :r` ở cả nhánh chọn theo mã đánh giá. Ở dịch vụ nhà hàng, `OpsService.myRestaurant()` dùng `SecurityUtils.getCurrentUserId()` và từng thao tác sửa kiểm tra đối tượng thuộc quán. Các kiểm thử `TenantIsolation` (mục 12.7) bảo vệ quy tắc này ở phía Python.'));
  o.push(P('Các biện pháp còn lại: CORS chỉ cho phép các nguồn trong `APP_ALLOWED_ORIGINS` với phương thức GET, POST; middleware gắn mã vết `X-Trace-Id` và biến mọi ngoại lệ chưa bắt thành 503 với thông báo chung, không lộ nội dung lỗi nội bộ (kiểm thử `test_failures_do_not_expose_secrets`); điểm cuối phân tích đánh giá của Đồ án 1 giới hạn 5 yêu cầu mỗi phút cho mỗi người dùng và 20 cho mỗi quán bằng tập lệnh Lua nguyên tử trên Redis; nội dung đánh giá bị cắt 1000 ký tự mỗi đánh giá, tối đa 50 đánh giá và 24 000 ký tự, và dặn rõ trong chỉ dẫn hệ thống rằng đó là dữ liệu không tin cậy. Nhật ký lỗi chỉ ghi tên lớp của ngoại lệ (`type(e).__name__`), không ghi nội dung thông báo có thể chứa dữ liệu nhạy cảm.'));
  o.push(H3('Cấu hình'));
  o.push(...table('h-env', 'Biến môi trường của dịch vụ AI và Advisor', ['Biến', 'Mặc định', 'Tác dụng'], [
    ['`ADVISOR_DB_URL`', '`mysql+pymysql://root:...@host.docker.internal:3307/`', 'Chuỗi kết nối MariaDB (đọc nguồn, ghi `eatzy_ai_db`); giá trị mặc định chỉ để chạy local'],
    ['`AUTH_JWKS_URI`', '`http://host.docker.internal:8081/.well-known/jwks.json`', 'Nơi lấy khóa công khai kiểm tra JWT'],
    ['`WEATHER_LAT`, `WEATHER_LON`', '10,87; 106,80', 'Tọa độ lấy thời tiết'],
    ['`ADVISOR_CACHE`', '`/tmp/advisor-cache`', 'Thư mục tệp đệm thời tiết'],
    ['`ADVISOR_TODAY`', '(không đặt)', 'Cố định ngày “hôm nay” (demo, đánh giá); không đặt thì dùng ngày thật'],
    ['`GOOGLE_API_KEY` hoặc `GEMINI_API_KEY`', '(rỗng)', 'Khóa LLM; rỗng thì chế độ không LLM'],
    ['`GEMINI_MODEL`', '`gemini-3.5-flash-lite` (Advisor), `gemini-2.5-flash` (`main.py`)', 'Mô hình; hai nơi mặc định khác nhau vì phát triển ở hai thời điểm'],
    ['`REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD`', 'localhost, 6379, rỗng', 'Redis cho hạn mức (cơ sở dữ liệu số 2)'],
    ['`EUREKA_SERVER_URL`, `EUREKA_DISABLED`', 'localhost:8761; false', 'Đăng ký Eureka; kiểm thử đặt `true`'],
    ['`API_GATEWAY_URL`, `APP_ALLOWED_ORIGINS`', 'localhost:8080; bốn cổng 3000–3004', 'Gọi cổng API; nguồn CORS được phép'],
  ], [4.4, 4.8, 4.8], { size: 20, zebra: 1 }));
  o.push(P('Mật khẩu CSDL và khóa API **không** nằm trong mã: chúng đến từ tệp `.env` hoặc biến môi trường của Compose. Giá trị mặc định trong `config.py` chỉ phục vụ máy phát triển, và nhóm nhận biết đó là rủi ro nếu ai chạy nhầm trên môi trường thật; việc chặn khởi động khi thấy mật khẩu mặc định ngoài môi trường local chưa được làm. Có một điểm không nhất quán đã nêu ở ' + tref('h-env') + ': hai chỗ đặt mô hình Gemini mặc định khác nhau.'));
  o.push(H3('Chế độ không có khóa LLM'));
  o.push(P('Toàn bộ chức năng xác định (dự báo, nguyên liệu, đánh giá bằng từ điển, giá, thực đơn, giờ mở cửa, bản tin, hỏi đáp theo luật) chạy không cần khóa. Khi không có khóa: `briefing.narrate` trả câu tiêu đề thay vì đoạn văn LLM; `/chat/llm` và `/reviews/extract-llm` trả 503 với thông báo “Chức năng LLM chưa bật: chưa cấu hình GOOGLE_API_KEY (hoặc GEMINI_API_KEY)”; `/status` báo `llm: false`. Nhóm thiết kế như vậy để một ngày hết hạn mức hay mất mạng không làm trang Cố vấn AI trắng trơn: LLM chỉ là lớp diễn đạt đặt lên trên số liệu đã được mã tính. Điểm cuối kiểm tra sức khỏe tách `health` (tiến trình sống) khỏi `ready` (có khóa, đã đăng ký Eureka, Redis trả lời), để bộ điều phối không dừng dịch vụ chỉ vì thiếu khóa.'));
  o.push(H3('Triển khai và chạy trên máy'));
  o.push(P('Dịch vụ AI chạy trong container từ `eatzy-ai-service/Dockerfile` (Python 3.12 slim, cổng 8089, người dùng 10001, lệnh `uvicorn main:app`). Tệp `docker-compose.yml` định nghĩa dịch vụ với kiểm tra sức khỏe qua `/api/v1/ai/health`, phụ thuộc máy chủ khám phá và máy chủ cấu hình. Để tiết kiệm bộ nhớ khi phát triển, nhóm dùng thêm `docker-compose.local.yml`: chỉ dựng MariaDB (cổng 3307), Redis, Kafka, Zookeeper và dịch vụ AI, gắn thư mục mã nguồn vào `/app` nên sửa mã chỉ cần khởi động lại container; các dịch vụ Java chạy trực tiếp trên máy. Biến `ADVISOR_TODAY` đặt sẵn `2026-12-09` trong tệp local để bản demo luôn thấy cùng bộ số. Các bước chạy lại toàn bộ như sau:'));
  o.push(...code(L`
# 1. Hạ tầng và dịch vụ AI
docker compose -f docker-compose.yml -f docker-compose.local.yml up -d zookeeper kafka redis mariadb ai-service
# 2. Dịch vụ Java chạy trên máy (script riêng); Flyway tự áp V4 (nhà hàng), V3 (đơn hàng)
# 3. Sinh và nạp dữ liệu mô phỏng bằng tools/eatzy-sim (xem README của thư mục)
# 4. Giao diện: pnpm dev trong eatzy_frontend, mở ứng dụng chủ quán, đăng nhập tài khoản quán mô phỏng
# 5. Kiểm thử Python (không cần máy chủ thật)
docker exec eatzy-ai-service python -m unittest discover -s tests -v
`));
  o.push(P('Tài khoản đăng nhập thử của các quán mô phỏng nằm trong `tools/eatzy-sim/DEMO_ACCOUNTS.md`, tệp này không đưa vào kho mã. Mật khẩu chỉ là giá trị thử nghiệm của máy phát triển. Dịch vụ chưa có tác vụ định kỳ: bản tin tính khi có yêu cầu đầu tiên trong ngày.'));
  o.push(H3('Quy ước mã và quy trình'));
  o.push(...bullets([
    '**Nhánh và commit.** Mỗi việc một nhánh con từ nhánh tích hợp Advisor; commit một ý, đặt tên dạng `ai(review): ...` hoặc `fix(advisor): ...` (xem lịch sử nhánh); không sửa thẳng `main`. Nhánh Advisor được gộp lại với `main` định kỳ để giữ khớp mã.',
    '**Mọi truy vấn có `restaurant_id`.** Không có hàm nào đọc “toàn bộ”, trừ `trends.weekly_shares` có chủ đích tính toàn khu và chỉ trả số tổng hợp.',
    '**Tiền là số nguyên đồng.** Tỷ lệ là số thực từ 0 đến 1, chỉ đổi sang phần trăm khi hiển thị; thời gian lưu UTC, ngày nghiệp vụ theo giờ Việt Nam.',
    '**Con số do mã tính, văn bản do mẫu hoặc LLM diễn đạt.** LLM không bao giờ được là nguồn của một con số.',
    '**Thang số liệu ghi trong `data_notes`.** Điều gì là mô phỏng hoặc chưa đo đều ghi ngay trong kết quả trả về.',
    '**Không dùng `print` cho vận hành** ngoại trừ `init_advisor` (ghi lỗi khi không tạo được lược đồ); các mô-đun LLM dùng `logging`.',
  ]));

  // ------------------------------------------------------------------ 12.7
  o.push(H2('Kiểm thử'));
  o.push(P('Chiến lược kiểm thử theo hai tầng. Tầng thứ nhất là kiểm thử tự động nhanh, không cần cơ sở dữ liệu, Kafka hay mạng, chạy được mỗi lần sửa mã: chúng thay các hàm đọc dữ liệu bằng dữ liệu giả (`unittest.mock.patch`), thay ứng dụng khách LLM bằng bản giả (`advisor/llm/fake.py`) và thay máy chủ ngoài bằng `httpx.MockTransport`. Tầng thứ hai là các phép đo định lượng chạy tay trên dữ liệu mô phỏng (`eval/run_eval.py`), có đáp án ẩn, mà kết quả nằm ở chương thực nghiệm chứ không tính là kiểm thử đơn vị. Cách phân tầng này tránh hai cực đoan: kiểm thử chậm nên không ai chạy, và kiểm thử nhanh nhưng không biết mô hình có tốt không.'));
  o.push(...table('h-tests', 'Các nhóm kiểm thử tự động của dịch vụ AI', ['Tệp', 'Số kiểm thử', 'Nhóm', 'Điều bảo đảm'], [
    ['`tests/test_advisor.py`', '10', 'Trích xuất, combo, cô lập dữ liệu', 'Không bắt nhầm “đặt món”, “gia đình” thành “đắt”; bắt đúng “giá hơi cao”, “mắc quá”; phủ định “không mặn” không thành vấn đề; tên món “Xôi mặn” không bị tính là chê; bắt “sốt đổ”. Combo chỉ gợi ý cặp thật sự đi cùng nhau và loại cặp lift ≤ 1. Thiếu token 401; quán lấy theo `owner_id` trong token; không sở hữu quán 403'],
    ['`tests/test_insights.py`', '10', 'Điểm cuối phân tích đánh giá của Đồ án 1 (có LLM giả)', 'Không token 401, khách hàng và sai chủ quán 403, không gọi nhà cung cấp trước khi qua xác thực; kết quả có cấu trúc, giới hạn và được đệm (một lần gọi cho hai yêu cầu); hạn mức dùng chung từ chối trước khi tốn tiền (429); lược đồ sai trả 502 không lộ trường lạ; không có đánh giá thì không gọi nhà cung cấp; đầu vào bị giới hạn (≤ 50 đánh giá, ≤ 24 000 ký tự); hết chỗ xử lý trả 503; `health` khác `ready`; lỗi không lộ bí mật và có `X-Trace-Id`'],
    ['`tests/test_llm.py`', '49', 'Mô-đun LLM và đa tác tử (với bản giả)', 'Ghi token và chi phí; thử lại khi lỗi tạm thời, không thử lại khi lỗi khóa; hạn mức; trích xuất đủ 13 mã, bỏ vấn đề không có bằng chứng, chống chèn lệnh trong đánh giá; kiểm tra số trong câu trả lời với kết quả công cụ (định dạng Việt Nam, phần trăm, ngày); phản biện sửa hoặc lược bỏ số sai; chuyên gia chỉ dùng công cụ của mình; lỗi LLM rơi về quy tắc; các điểm cuối 503/401/200/400/502'],
    ['`tests/test_analytics.py`', '18', 'Newsvendor, tiền công theo giờ, khuyến mãi, gợi ý nhập, lời bản tin', 'Số phần đề xuất đúng phân vị của phân phối đã dự báo; tiền công chỉ cộng ca đang trực, kể cả ca qua đêm; Tỷ lệ tới hạn đúng công thức; món lãi cao được chuẩn bị nhiều hơn trung vị; bán lỗ không gây chia cho 0; chỉ đề xuất giảm giá khi cầu co giãn rõ và không lỗ ở trường hợp xấu; đặt hàng theo gói và mức tối thiểu; lời LLM có số bịa thì bị bỏ'],
    ['`tests/test_shrinkage_cusum.py`', '4', 'Phát hiện hao hụt', 'Chuỗi ổn định không báo; hao hụt tăng thì báo ngay kỳ đầu; lệch dưới 3 điểm phần trăm không báo; chưa đủ kỳ khởi động không báo'],
    ['`tests/test_quota_redis.py`', '2', 'Hạn mức Redis dùng chung', 'Hai bản dịch vụ chia sẻ hạn mức người dùng nguyên tử và có hết hạn; hạn mức theo quán chia sẻ giữa người dùng. Chỉ chạy khi `EATZY_AUDIT_REDIS=true` (cần Redis cách ly)'],
  ], [3.2, 1.6, 3, 6.2], { size: 20, zebra: 1, center: [1] }));
  o.push(P('Tổng cộng có **93** kiểm thử (10 + 10 + 49 + 18 + 4 + 2), xem ' + tref('h-tests') + '. Hai kiểm thử Redis chỉ chạy khi có Redis cách ly nên mặc định bị bỏ qua. Lệnh chạy là `python -m pytest tests`; ảnh Docker của dịch vụ không cài sẵn `pytest` nên cần cài thêm khi kiểm thử. Với trích xuất, nhóm ưu tiên những mẫu dễ nhầm (“đặt món”, “Xôi mặn”, “không mặn”) hơn mẫu dễ, vì từ điển biểu thức chính quy hay hỏng đúng ở các trường hợp ngữ cảnh.'));
  o.push(P('**Kết quả chạy** ngày 24/12/2026 trên mã hiện tại, trong container của dịch vụ AI: **91 đạt, 2 bỏ qua, 0 lỗi**, mất dưới 15 giây. Trình kiểm tra kiểu TypeScript của ứng dụng chủ quán chạy không còn lỗi.'));
  o.push(H3('Kiểm thử của các dịch vụ Java'));
  o.push(P('Các dịch vụ Java có bộ kiểm thử riêng (JUnit, Spring Boot Test, một phần dùng cơ sở dữ liệu H2). Sau khi gộp `main`, kết quả là: dịch vụ thanh toán **121** kiểm thử đạt hết (chạy ngày 23/12/2026); dịch vụ đơn hàng **743** kiểm thử và dịch vụ nhà hàng **210** kiểm thử (chạy ngày 24/12/2026), mỗi dịch vụ có 2 bài bỏ qua vì cần hạ tầng riêng, còn lại đạt hết. Các tệp migration Flyway chạy tuần tự trên cơ sở dữ liệu trống đều thành công. Riêng phần Advisor có hai nhóm: `OrderStatusStockListenerTest` (7 bài: trừ đúng định mức cộng hao hụt, gộp nguyên liệu dùng chung giữa hai món, sự kiện đến lặp không trừ hai lần, trạng thái khác không động đến kho, lỗi hạ tầng được đẩy ra để thử lại) và các bài ở dịch vụ đơn hàng (mỗi bước giao hàng phát đúng một sự kiện, đơn giao xong kèm danh sách món, ghi đủ mốc thời gian và bên hủy).'));
  o.push(H3('Kiểm thử tích hợp và đầu cuối'));
  o.push(P('Ngày 24/12/2026 nhóm dựng toàn hệ thống trên một cơ sở dữ liệu trống: Flyway tạo bảng, nạp dữ liệu mô phỏng, rồi chạy các dịch vụ Java, dịch vụ AI và ứng dụng chủ quán; mọi lời gọi đi qua cổng API. Đây là phép kiểm chạy tay, không tính vào số kiểm thử tự động ở trên. ' + tref('h-e2e') + ' tóm tắt kết quả.'));
  o.push(...table('h-e2e', 'Kiểm thử toàn tuyến ngày 24/12/2026', ['Luồng', 'Cách kiểm', 'Kết quả'], [
    ['Bản tin và các trang Advisor', 'Đăng nhập chủ quán Gà Rán, mở trang và chụp màn hình', 'Hiển thị đủ số liệu, gồm bảy việc nên làm; sau khi sửa cách tính số phần còn sáu việc (ảnh chụp lại với bước đăng nhập giả lập)'],
    ['Hỏi đáp', 'Hỏi ở chế độ “Hỏi AI” và “Phân tích sâu” với Gemini thật', 'Trả lời trong khoảng 6 giây, có dòng đối chiếu con số'],
    ['Gửi phản hồi đánh giá', 'Bấm Gửi phản hồi trên một nháp', 'Lưu vào đánh giá, đánh dấu `AI_ASSISTED`; nháp biến khỏi danh sách'],
    ['Đơn hàng đến trừ kho', 'Khách đặt 2 Gà sốt cay và 1 Khoai tây chiên; quán nhận, sẵn sàng; tài xế nhận, lấy hàng, đến nơi, giao xong', 'Đơn `DELIVERED`, đã thanh toán; cả 6 nguyên liệu giảm đúng bằng định mức (ví dụ đùi gà 370,8 g)'],
    ['Dịch vụ AI không có dữ liệu', 'Gây lỗi 503 ở bản tin', 'Trang hiện “Không tải được bản tin…”, không sập'],
  ], [3.2, 5.6, 5.2], { size: 20, zebra: 1 }));
  o.push(P('Trong luồng đơn hàng, bước ghép tài xế được đặt thẳng vào cơ sở dữ liệu vì việc tìm tài xế gần nhất cần vị trí trực tiếp trong Redis; các bước còn lại là API thật. Chạy toàn tuyến phát hiện ba lỗi mà kiểm thử từng dịch vụ không thấy, đều đã sửa:'));
  o.push(...bullets([
    '**Đơn giao xong không trừ kho.** Nhánh chính mới chuyển bước giao hàng sang Saga, nên hàm phát sự kiện cũ không còn ai gọi. Đơn vẫn hoàn tất bình thường nhưng kho đứng yên. Nhóm đưa việc phát sự kiện vào cả hai nơi đổi trạng thái (mục 12.5) và viết kiểm thử để lỗi không quay lại.',
    '**Không gửi được phản hồi đánh giá (403).** Nhánh chính kiểm quyền theo mã quán của đánh giá, còn bộ nạp dữ liệu mô phỏng chưa ghi mã này. Nhóm sửa bộ nạp, không nới luật quyền.',
    '**Lỗi 500 khi lưu.** Dữ liệu nạp thiếu số phiên bản của khóa lạc quan. Nhóm sửa bộ nạp để luôn ghi giá trị ban đầu.',
  ]));
  o.push(P('Những gì **chưa** được kiểm thử tự động nên nói rõ: chưa có kiểm thử giao diện tự động cho hai trang mới (nhóm chạy kịch bản Playwright để chụp và xem bằng mắt); mô hình dự báo, ước lượng độ co giãn và phần giờ mở cửa mới được đo bằng `eval/` chứ chưa có kiểm thử đúng sai ở mức hàm; các API nhập kho, kiểm kê, định mức, ca làm và giờ mở cửa ở dịch vụ nhà hàng chưa có kiểm thử riêng (phần trừ kho theo đơn đã có). Đây là những khoảng trống chính của chất lượng hiện tại, và là điều nhóm sẽ ưu tiên bù nếu đề tài tiếp tục.'));
  o.push(H3('Tổng kết điểm khác với kế hoạch'));
  o.push(P('Để người đọc không nhầm giữa thiết kế và hiện thực, ' + tref('h-diff') + ' đối chiếu những điểm mã thực tế khác với tài liệu thiết kế ban đầu hoặc còn dang dở.'));
  o.push(...table('h-diff', 'Điểm khác biệt giữa thiết kế và mã hiện tại', ['Hạng mục', 'Thiết kế', 'Thực tế trong mã'], [
    ['Lưu mô hình', 'Tệp mô hình kèm siêu dữ liệu trong ổ đĩa', 'Bộ nhớ trong tiến trình theo (quán, ngày); chỉ số đo lưu ở `model_metric`'],
    ['Cấu trúc dịch vụ AI', 'Gói `app/` với `service.py`, `repo.py`, `router.py` từng mô-đun; worker và ETL riêng', 'Gói `advisor/` một tệp cho mỗi bài toán; không có worker, ETL hay ChromaDB'],
    ['Nhận sự kiện tồn món và lượt xem', 'Bộ nghe Kafka ở dịch vụ AI', 'Bảng do bộ mô phỏng nạp; sự kiện tồn món có bên phát, chưa có bên nhận'],
    ['Sự kiện đơn', 'Có danh sách `options` mỗi món', 'Chưa điền `options`'],
    ['Lý do tồn món', '`OWNER_SET`, `ORDER_PLACED`, `ORDER_CANCELLED`, `DAILY_RESET`', 'Chỉ phát `OWNER_SET`'],
    ['Xu hướng loại món', 'Hiển thị cho chủ quán', 'Trả về qua `GET /menu` (trường `area_trends`, chỉ loại món có từ ba quán bán); giao diện chưa hiện'],
    ['Lưu vết hỏi đáp LLM', 'Bảng lưu câu hỏi, câu trả lời và chi phí', 'Chỉ ghi nhật ký token, độ trễ, chi phí; không lưu nội dung'],
    ['Kiểm thử tự động Java cho Advisor', 'Có cho kho, trừ kho, sự kiện', 'Có cho sự kiện đơn và trừ kho; các API nhập, kiểm kê, ca làm, giờ mở cửa chưa có'],
  ], [3.4, 4.6, 6], { size: 20, zebra: 1 }));
  o.push(P('Những điểm này không làm sai kết quả phân tích đã công bố, nhưng ảnh hưởng đến độ bền khi vận hành thật, nên được ghi lại ở đây và đưa vào chương hướng phát triển.'));
  return o;
}

module.exports = { ch12 };
