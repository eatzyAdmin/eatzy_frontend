// ch10b: thiết kế hệ thống Eatzy Advisor (kiến trúc, dữ liệu, API, giao diện, truy vết). Tiền tố khóa: b-
const ox = require('../ox');
const { P, H2, H3, H4, bullets, numbered, table, figure, code, tref, fref } = ox;
const FIG = require('path').join(__dirname, '..', 'figs') + '/';

const W4 = [2.2, 2.3, 2.3, 4.8];
function dd(key, caption, rows) { return table(key, caption, ['Cột', 'Kiểu dữ liệu', 'Ràng buộc', 'Mô tả'], rows, W4, { size: 20, center: [1] }); }

// ---------------------------------------------------------------- 1. KIẾN TRÚC
function kienTruc() {
  const o = [];
  o.push(H2('Kiến trúc tổng thể của Eatzy Advisor'));
  o.push(P('Mục này mô tả Advisor đặt ở đâu trong hệ thống Eatzy, các thành phần nào tham gia, dữ liệu đi qua những đường nào và vì sao nhóm chọn cách tổ chức như vậy. Mọi chi tiết dưới đây được đối chiếu với mã nguồn hiện tại trong `eatzy_microservices` và `eatzy_frontend`; chỗ nào kế hoạch ban đầu (tài liệu `docs/ai-advisor/04`) khác với mã đã có thì được nêu rõ ở các mục sau.'));
  o.push(P('**Quy ước mã nhóm dùng trong phần thiết kế.** Bảng yêu cầu ở mục 10.1 có 42 dòng, quá chi tiết để truy vết từng điểm cuối. Từ đây nhóm gộp chúng thành chín nhóm chức năng: N1 dự báo nhu cầu theo món; N2 số phần nên chuẩn bị; N3 nguyên liệu, định mức, gợi ý nhập hàng và hao hụt; N4 phân tích đánh giá; N5 độ co giãn giá và khuyến mãi; N6 ma trận thực đơn và combo; N7 giờ mở cửa và ca làm; N8 bản tin, hành động đề xuất và hỏi đáp theo quy tắc; N9 mô-đun LLM và đa tác tử. ' + tref('b-t-fruc') + ' ở cuối chương nối mỗi nhóm với các mã FR và UC tương ứng.'));

  o.push(H3('Sơ đồ thành phần và ngữ cảnh'));
  o.push(P(fref('b-h-context') + ' cho thấy vị trí của Advisor. Chủ quán dùng ứng dụng Next.js `apps/restaurant`, trong đó hai trang liên quan là `/advisor` (Cố vấn AI) và `/inventory` (Kho và vận hành). Mọi lời gọi đi qua API Gateway: đường dẫn `/api/v1/ai/**` được chuyển tới `eatzy-ai-service`, còn `/api/v1/restaurants/my/**` đi tới `eatzy-restaurant-service`. Dịch vụ AI không có cơ sở dữ liệu riêng tách biệt về máy chủ: nó dùng cùng một máy chủ MariaDB với các dịch vụ khác, đọc các lược đồ `eatzy_order_db`, `eatzy_restaurant_db`, `eatzy_interaction_db`, `eatzy_payment_db` và ghi kết quả vào lược đồ riêng `eatzy_ai_db`.'));
  o.push(...figure('b-h-context', 'Sơ đồ thành phần của Eatzy Advisor trong hệ thống Eatzy (nét đứt là phụ thuộc tùy chọn hoặc bên ngoài)', FIG + 'b-context.png', { width: 15.5 }));
  o.push(P('Nhìn vào ' + fref('b-h-context') + ' có ba điểm đáng chú ý. Thứ nhất, bên trong dịch vụ AI có ba tầng: tầng tuyến API và xác thực, tầng bộ phân tích (dự báo, kho, đánh giá, giá, thực đơn, giờ) và tầng LLM chỉ gọi lại các bộ phân tích chứ không tự truy vấn dữ liệu. Thứ hai, các phụ thuộc ngoài (Open-Meteo, Gemini, Redis, JWKS của auth-service) đều là phụ thuộc mềm: thiếu chúng thì từng chức năng suy giảm chứ không làm sập cả dịch vụ (xem mục về chế độ không có khóa LLM). Thứ ba, Kafka hiện chỉ có một người nghe có thật cho Advisor là restaurant-service (trừ kho nguyên liệu khi đơn giao xong); dịch vụ AI chưa nghe Kafka, điều này được phân tích ở mục luồng dữ liệu.'));

  o.push(H3('Các thành phần và trách nhiệm'));
  o.push(P(tref('b-t-thanh-phan') + ' liệt kê từng thành phần, vị trí trong mã và trách nhiệm chính. Cột "Vị trí" dùng tên tệp thật để người đọc có thể mở đối chiếu.'));
  o.push(...table('b-t-thanh-phan', 'Các thành phần của Advisor và trách nhiệm', ['Thành phần', 'Vị trí trong mã', 'Trách nhiệm'], [
    ['Tuyến API Advisor', '`eatzy-ai-service/advisor/routes.py`', '15 điểm cuối dưới `/api/v1/ai/advisor`; làm sạch kết quả về JSON thuần (`_clean`), giữ bộ nhớ đệm bản tin trong tiến trình; tạo bảng AI khi khởi động (`init_advisor`).'],
    ['Tuyến LLM', '`advisor/routes_llm.py`', '`POST /chat/llm` và `POST /reviews/extract-llm`; mỗi yêu cầu tạo một `GeminiClient` riêng với hạn mức 24 lần gọi và 80.000 token; trả 503 nếu chưa có khóa.'],
    ['Xác thực', '`advisor/auth.py`', 'Kiểm chữ ký JWT RS256 bằng JWKS của auth-service (`PyJWKClient`); suy ra quán từ `restaurants.owner_id`.'],
    ['Truy cập dữ liệu', '`advisor/db.py`, `advisor/data.py`', 'Kết nối SQLAlchemy (`pool_size=5`), hàm `q`/`run`, tạo ba bảng của Advisor; dựng bảng nhu cầu theo ngày có hiệu chỉnh phần bị che do hết hàng.'],
    ['Dự báo và chuẩn bị', '`advisor/forecast.py`', 'LightGBM Poisson cộng độ phân tán nhị thức âm cho khoảng 10/50/90; newsvendor tính số phần nên chuẩn bị; `evaluate` đo trên 14 ngày cuối.'],
    ['Nguyên liệu', '`advisor/inventory.py`', 'Nhu cầu nguyên liệu = dự báo món nhân định mức; gợi ý nhập theo chu kỳ rà soát; phát hiện hao hụt bằng CUSUM trên các kỳ kiểm kê.'],
    ['Đánh giá', '`advisor/reviews.py`, `advisor/playbook.py`', 'Trích 13 mã vấn đề bằng từ điển không dấu; so tỉ lệ nhắc 14 ngày với 56 ngày trước đó (z ≥ 2,5, ít nhất 4 lượt); sổ tay hành động; nháp phản hồi có kiểm tra lời hứa bồi thường.'],
    ['Giá và khuyến mãi', '`advisor/pricing.py`', 'Hồi quy log-log ước lượng độ co giãn (khoảng tin cậy 90%); chỉ đề xuất giảm giá khi cận xấu nhất vẫn không lỗ.'],
    ['Thực đơn', '`advisor/menu.py`', 'Ma trận Kasavana-Smith (Star, Plowhorse, Puzzle, Dog) và combo theo luật kết hợp (lift ≥ 1,2).'],
    ['Giờ mở cửa', '`advisor/hours.py`', 'Ước lượng nhu cầu bị bỏ lỡ khi đóng cửa từ lượt xem theo giờ; giờ mở nhưng lãi gộp không đủ trả chi phí ca.'],
    ['Bản tin và hỏi đáp', '`advisor/briefing.py`, `advisor/chat.py`', 'Ghép các bộ phân tích thành danh sách hành động có bằng chứng và ghi vết vào `action_audit`; hỏi đáp theo ý định bằng mẫu truy vấn cố định (không sinh SQL tự do).'],
    ['Mô-đun LLM', '`advisor/llm/*.py`', 'Client Gemini có thử lại và hạn mức; công cụ chỉ đọc; đa tác tử điều phối, một tác tử, phản biện bằng mã; trích xuất đánh giá có ràng buộc bằng chứng.'],
    ['Dịch vụ vận hành quán', '`eatzy-restaurant-service/.../ops/*`', 'Nhập liệu nguyên liệu, định mức, phiếu nhập, kiểm kê, hủy, giờ mở cửa, ngày nghỉ, ca làm, giá vốn món; trừ kho khi đơn DELIVERED (Kafka).'],
    ['Dịch vụ đơn hàng', '`eatzy-order-service/.../OrderStatusEvents.java`', 'Ghi mốc thời gian (nhận, sẵn sàng, lấy hàng, từ chối) và phát `order_status_events_topic` mỗi lần đổi trạng thái.'],
    ['Giao diện', '`apps/restaurant/src/app/(protected)/(normal)/advisor`, `.../inventory`', 'Hiển thị bản tin, duyệt hành động, hỏi đáp; khai báo dữ liệu vận hành. Gọi qua `advisorApi` và `opsApi` trong `packages/api`.'],
  ], [2.2, 3.2, 6.6], { size: 20 }));
  o.push(P(tref('b-t-thanh-phan') + ' cho thấy Advisor được cắt theo chiều chức năng: mỗi bộ phân tích là một mô-đun độc lập, nhận mã quán và trả cấu trúc JSON. Cách cắt này giúp kiểm thử từng bộ riêng (các hàm thuần như `inventory.cusum`, `forecast.newsvendor`, `critic.verify` không cần cơ sở dữ liệu) và cho phép lớp LLM bọc lại đúng các hàm đó làm công cụ mà không phải viết lại logic.'));

  o.push(H3('Sơ đồ triển khai'));
  o.push(P(fref('b-h-deploy') + ' mô tả các container thật khi chạy bằng Docker Compose. Tệp `docker-compose.yml` định nghĩa hạ tầng (zookeeper, kafka, redis) cùng các dịch vụ Spring Boot và `eatzy-ai-service`; tệp `docker-compose.local.yml` bổ sung `eatzy-mariadb` (image `mariadb:10.11`, cổng 3307 ở máy chủ) và ghi đè cấu hình dịch vụ AI cho môi trường phát triển: kết nối tới MariaDB bằng `host.docker.internal:3307`, nạp mã bằng volume để sửa mà không cần dựng lại ảnh, và đặt `ADVISOR_TODAY=2026-12-09` để cố định "hôm nay" khi trình diễn và đánh giá.'));
  o.push(...figure('b-h-deploy', 'Sơ đồ triển khai Docker Compose của Eatzy Advisor', FIG + 'b-deploy.png', { width: 15.5 }));
  o.push(P('Dịch vụ AI được đóng gói từ `python:3.12-slim`, cài thư viện theo tệp khóa có mã băm (`--require-hashes`), cài thêm `libgomp1` vì LightGBM cần OpenMP, và chạy bằng người dùng không đặc quyền (`uid 10001`). Kiểm tra sống dùng `GET /api/v1/ai/health`; kiểm tra sẵn sàng `GET /api/v1/ai/ready` tách riêng (cần khóa Gemini, đã đăng ký Eureka và Redis trả lời). Việc tách "sống" khỏi "sẵn sàng" giúp bộ điều phối không khởi động lại container chỉ vì thiếu khóa LLM, một tình huống bình thường khi chạy chế độ không LLM. ' + tref('b-t-container') + ' tóm tắt các container.'));
  o.push(...table('b-t-container', 'Các container liên quan đến Advisor khi chạy Docker Compose', ['Container', 'Ảnh', 'Cổng', 'Vai trò với Advisor'], [
    ['eatzy-ai-service', 'ảnh dựng từ `eatzy-ai-service/Dockerfile` (python:3.12-slim)', '8089', 'Chạy toàn bộ API Advisor và LLM; đăng ký Eureka; xuất số liệu Prometheus ở `/actuator/prometheus`.'],
    ['eatzy-api-gateway', 'Spring Cloud Gateway', '8080', 'Định tuyến `/api/v1/ai/**` và `/api/v1/restaurants/**`; CORS; chặn đường dẫn có đoạn `internal`.'],
    ['eatzy-auth-service', 'Spring Boot', '8081', 'Phát JWT, công khai JWKS để dịch vụ AI kiểm chữ ký.'],
    ['eatzy-restaurant-service', 'Spring Boot', 'qua Eureka', 'API vận hành quán và người nghe Kafka trừ kho.'],
    ['eatzy-order-service, eatzy-interaction-service, eatzy-payment-service', 'Spring Boot', 'qua Eureka', 'Chủ sở hữu dữ liệu đơn, đánh giá, voucher mà Advisor đọc.'],
    ['eatzy-discovery-server', 'Eureka', '8761', 'Dịch vụ AI tự đăng ký (`py-eureka-client`) để cổng định tuyến `lb://EATZY-AI-SERVICE`.'],
    ['eatzy-mariadb', 'mariadb:10.11', '3307 (máy chủ), 3306 (container)', 'Chứa mọi lược đồ `eatzy_*_db` và `eatzy_ai_db`.'],
    ['redis', 'redis:7-alpine', '6379', 'Hạn mức và bộ nhớ đệm của endpoint phân tích đánh giá (cơ sở dữ liệu số 2).'],
    ['kafka, zookeeper', 'confluentinc/cp-kafka:7.4.0, cp-zookeeper:7.4.0', '9092, 2181', 'Truyền sự kiện đơn hàng, tồn món, tìm kiếm.'],
  ], [2.6, 3.0, 1.6, 4.8], { size: 20 }));
  o.push(P('Cần nói rõ rằng đây là cấu hình phát triển và trình diễn trên một máy: một nút MariaDB, một nút Redis, một bản sao của dịch vụ AI. Nhóm chưa triển khai và chưa đo trên nhiều bản sao hay trên hạ tầng đám mây, nên các nhận định về khả năng mở rộng ở cuối mục này là phân tích thiết kế, không phải số đo.'));

  o.push(H3('Luồng dữ liệu từ sự kiện đến giao diện'));
  o.push(P(fref('b-h-dataflow') + ' theo dõi một đơn hàng từ lúc phát sinh tới lúc nó ảnh hưởng đến thứ chủ quán nhìn thấy. Có hai nhánh nhập dữ liệu vào Advisor (mục 1 và 2 dưới đây), kèm hai việc phụ (mục 3 và 4); việc phân biệt các nhánh là quan trọng để không mô tả sai hệ thống.'));
  o.push(...figure('b-h-dataflow', 'Luồng dữ liệu từ đơn hàng và sự kiện Kafka đến kho dữ liệu, mô hình, API và giao diện', FIG + 'b-dataflow.png', { width: 12 }));
  o.push(...numbered([
    '**Nhánh giao dịch (có thật, chạy bằng Kafka).** Khi đơn đổi trạng thái, `OrderStatusEvents.record` ghi mốc thời gian vào bảng `orders` và dựng sự kiện `order_status_events_topic` (khóa là mã đơn), ghi vào outbox trong cùng giao dịch. `OrderStatusStockListener` của restaurant-service (nhóm `restaurant-stock-group`) chỉ xử lý trạng thái `DELIVERED`, gọi `OpsService.consumeForOrder` để trừ nguyên liệu theo định mức, tạo giao dịch `CONSUMPTION` và cập nhật `ingredient_stock`. Việc trừ kho idempotent theo `source_order_id`, nên sự kiện đến trùng không trừ hai lần.',
    '**Nhánh phân tích (đọc trực tiếp cơ sở dữ liệu).** Dịch vụ AI không nghe Kafka. Khi chủ quán mở trang, `data.demand_table` đọc `orders` và `order_items` (đơn DELIVERED, đổi giờ sang UTC+7), ghép với `dish_stock_snapshot` để biết món nào hết hàng lúc mấy giờ, rồi cộng bù phần nhu cầu bị che. Thời tiết lấy từ Open-Meteo (lịch sử và dự báo, lưu tệp JSON trong `CACHE_DIR`). Kết quả đi qua các bộ phân tích, được `briefing.build` ghép thành bản tin và hành động.',
    '**Ghi vết.** `briefing.persist` lưu toàn bộ bản tin vào `advisor_report` và mỗi hành động đề xuất vào `action_audit` với trạng thái `PROPOSED`; chủ quán chọn Áp dụng hoặc Bỏ qua thì `POST /actions/{id}/decision` cập nhật `status`, `decided_at`, `decided_by`.',
    '**Dữ liệu mô phỏng.** Các bảng `browse_hourly`, `dish_stock_snapshot`, `dish_stock_event`, `event` trong `eatzy_ai_db` hiện do bộ mô phỏng `tools/eatzy-sim` nạp trực tiếp, không đi qua Kafka. Kế hoạch ban đầu là một tiến trình `ai-worker` nghe các sự kiện `dish_stock_events_topic`, `search_events_topic`... rồi ghi vào các bảng này; tiến trình đó chưa được viết, nên các sự kiện ấy tuy đã được phát (`RestaurantEventProducer`) nhưng chưa có bên tiêu thụ phía AI.',
  ]));
  o.push(P('Hệ quả của thiết kế ở ' + fref('b-h-dataflow') + ': độ tươi của bản tin phụ thuộc vào thời điểm tính (bản tin được đệm theo `(mã quán, ngày)` trong bộ nhớ tiến trình, tham số `refresh=true` buộc tính lại), chứ không phải vào độ trễ Kafka. Ưu điểm là đơn giản và dễ kiểm chứng; nhược điểm là mỗi lần tính lại phải đọc cả lịch sử đơn của quán, chi phí tăng theo khối lượng dữ liệu.'));

  o.push(H3('Các quyết định kiến trúc'));
  o.push(P(tref('b-t-adr') + ' ghi lại những quyết định kiến trúc quan trọng dưới dạng bản ghi quyết định (ADR): bối cảnh, quyết định, lý do và cái giá phải trả. Phần "đánh đổi" nêu thẳng điểm yếu để người đọc thấy đây là lựa chọn có cân nhắc chứ không phải lựa chọn hoàn hảo.'));
  o.push(...table('b-t-adr', 'Bản ghi các quyết định kiến trúc của Advisor', ['Mã', 'Bối cảnh', 'Quyết định', 'Lý do', 'Đánh đổi'], [
    ['ADR-01', 'Cần mô hình thống kê và học máy (LightGBM, statsmodels, SciPy); dịch vụ Java sẵn có khó dùng các thư viện này.', 'Đặt Advisor trong `eatzy-ai-service` (Python, FastAPI) sẵn có, không tạo dịch vụ mới.', 'Tái dùng đăng ký Eureka, Dockerfile, giám sát Prometheus; hệ sinh thái pandas rút ngắn thời gian hiện thực.', 'Thêm một ngôn ngữ vào hệ thống; ảnh Docker nặng hơn vì LightGBM, SciPy.'],
    ['ADR-02', 'Advisor cần lịch sử đơn, đánh giá, voucher do các dịch vụ khác sở hữu.', 'Đọc trực tiếp các lược đồ `eatzy_order_db`, `eatzy_interaction_db`, `eatzy_payment_db`, `eatzy_restaurant_db` bằng SQL chỉ đọc.', 'Một truy vấn nối bảng rẻ hơn nhiều so với kéo toàn bộ lịch sử qua API hoặc dựng bản sao dữ liệu; phù hợp quy mô đồ án.', 'Phá ranh giới "mỗi dịch vụ một cơ sở dữ liệu": AI ghép chặt với tên bảng và cột của dịch vụ khác; đổi cột ở dịch vụ nguồn có thể làm hỏng truy vấn. Bù lại bằng việc chỉ đọc và tập trung truy vấn ở `data.py` và vài mô-đun.'],
    ['ADR-03', 'Nguyên liệu, định mức, phiếu nhập, kiểm kê là dữ liệu giao dịch do chủ quán nhập.', 'Đặt các bảng này ở restaurant-service (Java), có API ghi riêng; AI chỉ đọc. Trừ kho bằng sự kiện Kafka idempotent.', 'Dữ liệu cần ràng buộc nhất quán và quyền sở hữu (mỗi quán chỉ sửa của mình); thuộc nghiệp vụ quán chứ không thuộc phân tích.', 'AI phụ thuộc vào việc chủ quán khai định mức; món chưa khai thì không có gợi ý nhập (giao diện nhắc "chưa khai").'],
    ['ADR-04', 'Cần lưu bản tin, vết quyết định, chỉ số mô hình, dữ liệu mô phỏng hành vi duyệt.', 'Lược đồ riêng `eatzy_ai_db`; bản tin lưu nguyên JSON trong `advisor_report.payload` (longtext).', 'Cấu trúc bản tin thay đổi liên tục khi thêm chức năng; lưu JSON tránh phải đổi lược đồ mỗi lần.', 'Khó truy vấn theo trường bên trong; phải đọc cả JSON để so sánh hai bản tin.'],
    ['ADR-05', 'Dự báo cần huấn luyện lại theo từng quán; chưa có hàng đợi tác vụ.', 'Tính theo yêu cầu; mô hình LightGBM của mỗi `(quán, ngày)` được giữ trong bộ nhớ tiến trình (`forecast._cache`), bản tin đệm ở `routes._cache`. Không có bộ lập lịch.', 'Tiết kiệm hạ tầng; dữ liệu mô phỏng nhỏ nên huấn luyện đủ nhanh; tránh vận hành thêm tiến trình worker.', 'Lần gọi đầu sau khi khởi động chậm; bộ nhớ đệm mất khi khởi động lại và không chia sẻ giữa các bản sao; kế hoạch dùng APScheduler trong `ai-worker` chưa làm.'],
    ['ADR-06', 'Chủ quán chỉ được xem dữ liệu của quán mình.', 'Không nhận `restaurantId` từ client. Suy ra quán từ JWT: `restaurants.owner_id = user.id`; mọi truy vấn có điều kiện `restaurant_id = :r`.', 'Loại bỏ cả lớp lỗi "đổi số trong URL để xem quán khác" (IDOR) từ thiết kế.', 'Mỗi tài khoản gắn đúng một quán (`iloc[0]`); chủ nhiều quán cần mở rộng thiết kế.'],
    ['ADR-07', 'LLM có thể bịa số; chủ quán ra quyết định tiền bạc dựa trên câu trả lời.', 'LLM chỉ chọn công cụ và diễn đạt; mọi con số do công cụ (hàm Python) tính; `critic.verify` bằng mã đối chiếu từng số với kết quả công cụ và sửa hoặc lược bỏ số không có căn cứ.', 'Không tin LLM để kiểm LLM; kiểm bằng mã cho kết quả tất định và kiểm thử được.', 'Câu trả lời có thể bị cắt bớt ý khi số không khớp; kiểm tra số không bắt được lỗi suy luận (đúng số, sai kết luận).'],
    ['ADR-08', 'Không phải lúc nào cũng có khóa LLM; dịch vụ ngoài có thể lỗi.', 'LLM là tùy chọn. Không khóa thì `/chat/llm` trả 503 rõ ràng, `/chat` và bản tin vẫn chạy bằng quy tắc; LLM lỗi giữa chừng thì rơi về quy tắc (`fallback=true`).', 'Hệ thống phải dùng được và chấm điểm được mà không cần tài khoản trả phí.', 'Hai đường mã (quy tắc và LLM) cần duy trì; chất lượng diễn đạt của đường quy tắc thấp hơn.'],
    ['ADR-09', 'Gợi ý của Advisor có thể sai; cần trách nhiệm của con người.', 'Advisor chỉ đề xuất. Mỗi đề xuất ghi vào `action_audit` (PROPOSED) và chỉ chuyển ACCEPTED, REJECTED hoặc APPLIED khi chủ quán bấm; hệ thống không tự đổi giá, tự đặt hàng hay tự gửi phản hồi.', 'Giảm rủi ro khi mô hình sai; có bằng chứng để đo tỉ lệ chấp nhận sau này.', 'Tốn thao tác của chủ quán; chưa có kênh thông báo đẩy (hợp đồng `ai_notification` mới ở mức đặc tả).'],
    ['ADR-10', 'Dữ liệu thật chưa có; cần dữ liệu có đáp án để đo.', 'Dữ liệu mô phỏng được nạp thẳng vào `eatzy_ai_db` và các lược đồ nguồn, kèm bảng đáp án ẩn ở lược đồ `eatzy_sim_db` mà AI không đọc.', 'Đo được phát hiện sự cố vì biết trước sự cố cài sẵn; tách đáp án khỏi dữ liệu AI nhìn thấy để tránh rò rỉ.', 'Mọi kết quả đo là trên dữ liệu mô phỏng, không suy ra hiệu quả thực tế.'],
  ], [0.9, 2.4, 2.9, 2.6, 2.7], { size: 18 }));
  o.push(P('Điểm chung của các quyết định trong ' + tref('b-t-adr') + ' là ưu tiên tính đúng và tính kiểm chứng được hơn tính tự động hóa: các quyết định ADR-06, ADR-07 và ADR-09 cùng đặt con người và mã tất định ở vị trí chốt chặn. Hai khoản nợ kỹ thuật lớn nhất là ADR-02 (đọc chéo cơ sở dữ liệu) và ADR-05 (chưa có bộ lập lịch và hàng đợi); cả hai được nêu lại ở phần hạn chế của báo cáo.'));

  o.push(H3('Cách ly dữ liệu theo quán'));
  o.push(P('Cách ly dữ liệu giữa các quán là yêu cầu phi chức năng quan trọng nhất vì Advisor chứa doanh thu, giá vốn và đánh giá của từng quán. ' + tref('b-t-cachly') + ' liệt kê các lớp bảo vệ có trong mã và nơi kiểm chứng chúng.'));
  o.push(...table('b-t-cachly', 'Các lớp cách ly dữ liệu theo quán', ['Lớp', 'Cơ chế', 'Vị trí trong mã', 'Kiểm chứng'], [
    ['Danh tính', 'Lấy `user.id` từ JWT đã kiểm chữ ký RS256; không đọc `restaurantId` từ yêu cầu.', '`auth.current_user`, `auth.current_restaurant`', '`TenantIsolation.test_thieu_token`, `test_quan_lay_theo_chu_so_huu_trong_token`, `test_khong_so_huu_quan`'],
    ['Phân quyền theo sở hữu', 'Tra `restaurants.owner_id = user.id`; không có quán thì 403.', '`auth.current_restaurant`', 'như trên'],
    ['Truy vấn', 'Mọi câu SQL của bộ phân tích có `restaurant_id = :r` với tham số ràng buộc (không nối chuỗi người dùng).', '`data.py`, `reviews.py`, `inventory.py`, `hours.py`, `chat.py`', 'Đọc mã; không có bài kiểm thử riêng cho từng truy vấn'],
    ['Công cụ LLM', '`restaurant_id` do máy chủ gán khi chạy công cụ, không phải tham số LLM điền; không có text-to-SQL.', '`llm/tools.Tool.run`', '`AgentTests.test_cong_cu_that_tuan_thu_tham_so`'],
    ['Trích xuất đánh giá bằng LLM', 'Danh sách `review_ids` được lọc lại theo `restaurant_id` của quán, id của quán khác bị bỏ.', '`routes_llm.extract_llm`', '`RouteTests.test_extract_llm_chi_doc_review_cua_quan_minh`'],
    ['Quyết định hành động', 'Cập nhật `action_audit` chỉ khi `id` và `restaurant_id` cùng khớp; nếu không trả 404.', '`routes.decide`', 'Đọc mã'],
    ['Dịch vụ vận hành', 'Quán lấy từ `SecurityUtils.getCurrentUserId()`; kiểm món và nguyên liệu thuộc quán trước khi ghi.', '`OpsService.myRestaurant`, `myDish`, `saveIngredient`, `replaceBom`', 'Đọc mã; chưa có kiểm thử tự động cho Java ở phần này'],
  ], [1.8, 4.2, 3.0, 3.0], { size: 20 }));
  o.push(P('Có một ngoại lệ có chủ đích: `trends.weekly_shares` cộng gộp số phần bán theo loại món của nhiều quán để tính xu hướng toàn khu vực. Kết quả được trả qua `GET /menu` ở trường `area_trends`, chỉ gồm nhãn đang tăng hoặc đang giảm và chỉ với loại món có từ ba quán bán trở lên, nên một quán không suy ra được doanh số của quán khác. Giao diện hiện chưa hiển thị trường này.'));

  o.push(H3('Xác thực và phân quyền qua cổng'));
  o.push(P('Mọi lời gọi từ trình duyệt mang tiêu đề `Authorization: Bearer <JWT>` do auth-service cấp. Cổng API (`SecurityConfig`) cho phép CORS theo danh sách nguồn cấu hình, từ chối các đường dẫn chứa đoạn `internal`, và chỉ cho `GET /actuator/prometheus` khi có thông tin xác thực số liệu; cổng không giải mã JWT mà chuyển tiếp tiêu đề. Việc kiểm chữ ký diễn ra tại từng dịch vụ đích. Với dịch vụ AI, `PyJWKClient` tải khóa công khai từ `AUTH_JWKS_URI` (mặc định `http://host.docker.internal:8081/.well-known/jwks.json`) và giữ khóa trong bộ nhớ; chấp nhận thuật toán RS256, tắt kiểm `aud` (`verify_aud=False`). Lỗi giải mã trả 401 với thông điệp "Token không hợp lệ".'));
  o.push(P('Các điểm cuối Advisor chưa kiểm tra vai trò (`role`) trong token mà chỉ yêu cầu tài khoản sở hữu một quán. Điều này đủ cho mục tiêu cách ly dữ liệu, nhưng khác với các điểm cuối cũ của `main.py` (`/models`, `/restaurants/{id}/insights`) vốn kiểm vai trò ADMIN hoặc RESTAURANT bằng cách hỏi lại `/api/v1/auth/account`. Nhóm ghi nhận đây là điểm cần thống nhất nếu triển khai thật.'));

  o.push(H3('Cơ chế tính toán theo yêu cầu, bộ nhớ đệm và hạn mức'));
  o.push(P('Vì chưa có bộ lập lịch, Advisor là hệ "tính khi cần". ' + tref('b-t-job') + ' liệt kê mọi nơi hệ thống giữ trạng thái hoặc giới hạn tài nguyên, kèm phạm vi và hạn chế của từng cơ chế. Đây là phần dễ bị hiểu nhầm nhất khi đọc kế hoạch (tài liệu 04 mô tả `ai-worker` và APScheduler), nên bảng ghi đúng hiện trạng mã.'));
  o.push(...table('b-t-job', 'Bộ nhớ đệm, lập lịch và hạn mức trong mã hiện tại', ['Cơ chế', 'Chi tiết', 'Phạm vi', 'Hạn chế'], [
    ['Lập lịch / job', 'Không có. Mọi phép tính chạy trong yêu cầu HTTP; `init_advisor` chỉ tạo bảng khi khởi động (`lifespan`).', 'Toàn dịch vụ', 'Không có tính trước bản tin buổi sáng; chưa có thông báo đẩy.'],
    ['Đệm bản tin', '`routes._cache[(restaurant_id, ngày)]`; `refresh=true` bỏ qua đệm.', 'Bộ nhớ tiến trình', 'Mất khi khởi động lại; không nhất quán giữa nhiều bản sao.'],
    ['Đệm mô hình dự báo', '`forecast._cache[(restaurant_id, ngày)]` giữ khung đặc trưng, mô hình LightGBM và bảng nhu cầu.', 'Bộ nhớ tiến trình', 'Bộ nhớ tăng theo số quán đã truy cập; không có chính sách loại bỏ.'],
    ['Đệm thời tiết', 'Tệp JSON trong `CACHE_DIR` (`/tmp/advisor-cache`), khóa theo khoảng ngày; dự báo khóa theo ngày hôm nay.', 'Hệ tệp container', 'Mất khi container bị thay; lỗi mạng Open-Meteo thì dự báo thời tiết rỗng và mô hình dùng giá trị mặc định.'],
    ['Đệm sự kiện công khai', '`events._cache` đọc bảng `event` một lần; lỗi hoặc bảng thiếu thì coi như không có sự kiện.', 'Bộ nhớ tiến trình', 'Không tự làm mới (có `reset_cache`).'],
    ['Hạn mức LLM theo lượt', '`Budget(max_calls=24, max_total_tokens=80000)` mỗi yêu cầu; vượt thì `BudgetExceeded`.', 'Mỗi yêu cầu `/chat/llm`, `/extract-llm`', 'Không giới hạn số yêu cầu mỗi phút của một người dùng ở các điểm cuối Advisor.'],
    ['Hạn mức Redis (điểm cuối phân tích đánh giá cũ)', 'Script Lua nguyên tử: tối đa 5 lượt/phút/người dùng và 20 lượt/phút/quán; khóa `ai:quota:{ai-quota}:user:{id}` và `...:restaurant:{id}`, hết hạn 60 giây; vượt thì 429 kèm `Retry-After: 60`.', 'Dùng chung giữa các bản sao nhờ Redis', 'Chỉ áp dụng cho `POST /restaurants/{id}/insights` và `GET /models` ở `main.py`.'],
    ['Đệm kết quả phân tích đánh giá cũ', 'Khóa `ai:insights:{quán}:{sha256(model+payload)}`, sống 300 giây.', 'Redis', 'Chỉ cho điểm cuối cũ.'],
    ['Giới hạn đồng thời', '`Semaphore(4)` và `asyncio.timeout(25)`; đầy thì 503 kèm `Retry-After: 2`.', 'Điểm cuối cũ', 'Các điểm cuối Advisor (đồng bộ, chạy trong luồng của FastAPI) chưa có giới hạn đồng thời riêng.'],
    ['Thử lại gọi Gemini', 'Tối đa 5 lần với lùi theo cấp số nhân (2 s nhân 2^k, tối đa 40 s) cộng nhiễu; chỉ thử lại mã 408, 429, 500, 502, 503, 504; thời gian chờ 45 giây (`LLM_TIMEOUT_S`).', 'Mỗi lời gọi LLM', 'Không thử lại 400, 401, 403 vì vô ích.'],
  ], [2.2, 4.6, 2.0, 3.2], { size: 18 }));
  o.push(P('Hai họ cơ chế trong ' + tref('b-t-job') + ' có nguồn gốc khác nhau: phần Redis, semaphore và thời gian chờ thuộc điểm cuối "phân tích đánh giá" có từ trước đề tài (do nhóm khác viết, được giữ nguyên và có bộ kiểm thử `InsightsTests`, `SharedQuotaTests`), còn phần Advisor mới dùng đệm trong tiến trình. Nhóm không hợp nhất hai cách vì sẽ làm thay đổi hành vi của điểm cuối cũ đang có kiểm thử; nhưng việc đưa hạn mức theo người dùng của Redis vào các điểm cuối Advisor, nhất là `/chat/llm` vốn tốn tiền, là bước cải thiện rõ ràng đã được ghi lại.'));

  o.push(H3('Chế độ chạy khi không có khóa LLM'));
  o.push(P('Hệ thống được thiết kế để dùng được đầy đủ phần phân tích mà không cần khóa API. ' + tref('b-t-nokey') + ' cho biết từng chức năng hành xử ra sao khi `GOOGLE_API_KEY` (hoặc `GEMINI_API_KEY`) không được cấu hình, và khi có khóa nhưng nhà cung cấp lỗi. Điểm cuối `GET /status` trả `llm: true/false` để giao diện biết trạng thái.'));
  o.push(...table('b-t-nokey', 'Hành vi của từng chức năng khi không có hoặc mất LLM', ['Chức năng', 'Không có khóa', 'Có khóa nhưng LLM lỗi hoặc hết hạn mức'], [
    ['Bản tin (`/briefing`)', 'Dòng tóm tắt là tiêu đề đếm số việc; toàn bộ danh sách hành động vẫn có đầy đủ.', 'Dòng tóm tắt quay về tiêu đề dựng sẵn; lỗi ghi vào nhật ký. Lời LLM có số không khớp dữ kiện cũng bị bỏ theo cách này.'],
    ['Hỏi đáp (`/chat`)', 'Luôn chạy bằng định tuyến ý định và mẫu truy vấn cố định, không dùng LLM.', 'Không áp dụng.'],
    ['Hỏi đáp LLM (`/chat/llm`)', '503 với thông điệp nêu rõ chưa cấu hình khóa.', '502 "Nhà cung cấp LLM tạm thời lỗi" nếu lỗi ở bước đầu; nếu lỗi giữa chừng thì trả lời bằng bộ quy tắc, đặt `fallback=true`.'],
    ['Trích xuất đánh giá (`/reviews/extract-llm`)', '503 như trên.', 'Từng lô: lỗi mạng, JSON hỏng, thiếu id, mã lạ hoặc hết hạn mức thì các đánh giá đó rơi về từ điển (`source = dictionary_fallback`).'],
    ['Phân tích đánh giá (`reviews.alerts`, `draft_replies`)', 'Chạy bằng từ điển và mẫu câu; không dùng LLM.', 'Không áp dụng.'],
  ], [3.0, 4.0, 5.0], { size: 20 }));
  o.push(P('Cách thiết kế ở ' + tref('b-t-nokey') + ' có hệ quả đo lường: toàn bộ số liệu thực nghiệm về dự báo, kho, đánh giá và giá trong báo cáo được đo với đường mã không LLM. Phần LLM và đa tác tử được kiểm thử tự động bằng `FakeClient` (không gọi mạng), rồi đo riêng với mô hình thật; kết quả nằm ở mục 14.9 và 14.10.'));
  return o;
}

// ---------------------------------------------------------------- 2. DỮ LIỆU
function duLieu() {
  const o = [];
  o.push(H2('Thiết kế dữ liệu'));
  o.push(P('Dữ liệu của Advisor nằm ở ba nơi. Thứ nhất là lược đồ riêng `eatzy_ai_db` của dịch vụ AI (kết quả phân tích, vết quyết định, và các bảng hành vi do bộ mô phỏng nạp). Thứ hai là các bảng vận hành mới của dịch vụ nhà hàng (nguyên liệu, định mức, kho, giờ mở cửa, ca làm), được thêm bằng migration Flyway `V4__advisor_operations.sql`. Thứ ba là các bảng nguồn do dịch vụ khác sở hữu mà Advisor chỉ đọc (đơn hàng, đánh giá, voucher, món). Các mục dưới đây vẽ sơ đồ cho từng nhóm, rồi đặc tả từng bảng.'));
  o.push(P('**Quy ước mô tả.** Cột "Ràng buộc" ghi khóa chính (PK), khóa phụ (FK), duy nhất (UQ), chỉ mục (IX) và khả năng rỗng (NULL/NOT NULL) đúng như lược đồ thật đọc từ `information_schema` của MariaDB đang chạy và từ tệp migration. Ở nhiều bảng của Java, các cột đều cho phép rỗng vì thực thể JPA không khai `nullable=false`; bảng ghi đúng như vậy chứ không "lý tưởng hóa". Ràng buộc khóa ngoại giữa các lược đồ khác nhau chỉ có ở mức logic (không có `FOREIGN KEY` thật), vì mỗi dịch vụ sở hữu lược đồ riêng.'));

  o.push(H3('Sơ đồ quan hệ thực thể'));
  o.push(P(fref('b-h-er-rep') + ' vẽ các bảng kết quả của Advisor trong `eatzy_ai_db`. Cả ba bảng cùng gắn với một quán qua cột `restaurant_id` (liên kết logic tới `restaurants` của dịch vụ nhà hàng). `advisor_report` lưu nguyên bản tin mỗi lần tính, `action_audit` lưu từng hành động đề xuất và quyết định của chủ quán, `model_metric` lưu các chỉ số đo mô hình dự báo.'));
  o.push(...figure('b-h-er-rep', 'Các bảng kết quả của Advisor trong eatzy_ai_db', FIG + 'b-er-rep.png', { width: 14 }));
  o.push(P('Điểm đáng chú ý ở ' + fref('b-h-er-rep') + ' là không có khóa ngoại thật và không có bảng chi tiết cho bản tin: hành động nằm hai nơi (trong `payload` JSON của `advisor_report`, và dưới dạng một dòng riêng ở `action_audit`) vì hai nơi phục vụ hai mục đích khác nhau. Bản tin là ảnh chụp bất biến tại thời điểm tính; `action_audit` là trạng thái sống của quyết định. Khóa `action_key` có dạng `<ngày>:<khóa hành động>` (ví dụ `2026-12-09:order:41`) nên một hành động của ngày nào chỉ tạo một dòng, và tính lại trong ngày chỉ cập nhật nội dung khi chưa được quyết định.'));
  o.push(P(fref('b-h-er-sim') + ' vẽ các bảng hành vi trong `eatzy_ai_db`: lượt xem và đơn theo giờ (để ước lượng nhu cầu lúc đóng cửa), ảnh chụp tồn món theo ngày (để biết món hết lúc mấy giờ) và sự kiện đổi tồn. Hiện các bảng này do bộ mô phỏng nạp; bảng `event` (lịch sự kiện công khai như trận bóng đá, cột `type`, `start_at`, `importance`) được mã đọc nếu có nhưng không được vẽ vì không có quan hệ với bảng khác và trong cơ sở dữ liệu đang chạy bảng này chưa được tạo; khi thiếu bảng, `events._load` trả rỗng và mô hình chạy như không có sự kiện.'));
  o.push(...figure('b-h-er-sim', 'Các bảng hành vi và tồn món trong eatzy_ai_db', FIG + 'b-er-sim.png', { width: 14 }));
  o.push(P('Bảng `dish_stock_snapshot` ở ' + fref('b-h-er-sim') + ' là nguyên liệu của bước hiệu chỉnh nhu cầu bị che (censored demand): nếu món hết lúc 14 giờ thì số bán thực tế thấp hơn nhu cầu thật, và `data.demand_table` ước lượng nhu cầu bằng số bán chia cho tỉ lệ nhu cầu tích lũy đến giờ hết hàng (chặn dưới 0,15 và không vượt ba lần số bán). Nếu bỏ bảng này, mô hình sẽ học nhu cầu thấp hơn thực và luôn khuyên chuẩn bị ít.'));
  o.push(P(fref('b-h-er-ops') + ' vẽ nhóm nguyên liệu và kho của dịch vụ nhà hàng, và ' + fref('b-h-er-sched') + ' vẽ nhóm giờ mở cửa, ngày nghỉ, ca làm. Hai nhóm tách rời nhau nên được vẽ riêng để chữ đủ lớn.'));
  o.push(...figure('b-h-er-ops', 'Nhóm bảng nguyên liệu, định mức và tồn kho của restaurant-service', FIG + 'b-er-ops.png', { width: 13.5 }));
  o.push(P('Trong ' + fref('b-h-er-ops') + ', `dish_ingredients` là bảng định mức (BOM, bill of materials): một dòng cho mỗi cặp (món, nguyên liệu) với lượng dùng cho một phần và tỉ lệ hao hụt chế biến; ràng buộc duy nhất `uk_dish_ingredient(dish_id, ingredient_id)` bảo đảm không khai trùng. `ingredient_stock` giữ tồn hiện tại (khóa chính là `ingredient_id`, quan hệ một-một), còn mọi biến động nằm ở `stock_transactions` với năm loại `ADJUST`, `CONSUMPTION`, `RECEIPT`, `STOCKTAKE`, `WASTE`. Tồn hiện tại là dữ liệu dẫn xuất có thể dựng lại từ giao dịch; nhóm vẫn lưu riêng để đọc nhanh, và phải bảo đảm cả hai cập nhật trong cùng một giao dịch (`OpsService.record` được đánh dấu `@Transactional`).'));
  o.push(...figure('b-h-er-sched', 'Nhóm bảng giờ mở cửa, ngày nghỉ và ca làm', FIG + 'b-er-sched.png', { width: 12.5 }));
  o.push(P('Ba bảng ở ' + fref('b-h-er-sched') + ' đều đơn giản nhưng là đầu vào cho bài toán giờ mở cửa: `opening_hours` cho biết giờ nào quán mở (kể cả ca qua đêm khi giờ đóng nhỏ hơn giờ mở), `restaurant_closures` loại các ngày nghỉ, `staff_shifts` cho chi phí nhân công theo giờ để so với lãi gộp.'));
  o.push(P(fref('b-h-er-src') + ' vẽ các bảng nguồn mà Advisor đọc. Sơ đồ chỉ giữ những cột mà mã phân tích thực sự dùng, không phải toàn bộ lược đồ của các dịch vụ này (ví dụ `orders` thật có hơn 25 cột).'));
  o.push(...figure('b-h-er-src', 'Các bảng nguồn do dịch vụ khác sở hữu mà Advisor đọc (chỉ hiện các cột được dùng)', FIG + 'b-er-src.png', { width: 15.5 }));
  o.push(P('Ở ' + fref('b-h-er-src') + ', các đường liên kết là liên kết logic xuyên lược đồ: ví dụ `orders.restaurant_id` trỏ tới `eatzy_restaurant_db.restaurants.id` nhưng cơ sở dữ liệu không ép. Việc đọc chéo lược đồ vì thế phải qua tên đầy đủ (`eatzy_order_db.orders`), và đó chính là điểm ghép chặt đã nêu ở ADR-02.'));

  o.push(H3('Sơ đồ lớp'));
  o.push(P('Advisor viết theo kiểu hàm trong các mô-đun Python nên "lớp" ở phía Python chủ yếu là mô-đun; các lớp thật nằm ở mô-đun LLM (client, ngân sách, công cụ, lượt chạy) và ở phía Java (controller, service, thực thể). Nhóm vẽ ba sơ đồ lớp, dùng tên thật trong mã. ' + fref('b-h-cls-api') + ' vẽ tầng tuyến API và các phụ thuộc chính.'));
  o.push(...figure('b-h-cls-api', 'Sơ đồ lớp: tầng tuyến API, xác thực, bản tin và hỏi đáp của dịch vụ AI', FIG + 'b-class-api.png', { width: 15 }));
  o.push(P('Từ ' + fref('b-h-cls-api') + ' thấy `routes` là điểm vào duy nhất cho nhóm điểm cuối quy tắc, phụ thuộc `auth` để xác định quán; `briefing` là nơi ghép kết quả của sáu bộ phân tích; `chat` dùng lại `briefing` cho câu hỏi chung. `routes_llm` tách riêng thành một router thứ hai để việc gắn hay gỡ nhóm LLM không đụng đến nhóm quy tắc. ' + fref('b-h-cls-an') + ' đi sâu vào sáu bộ phân tích và tầng dữ liệu.'));
  o.push(...figure('b-h-cls-an', 'Sơ đồ lớp: các bộ phân tích và tầng truy cập dữ liệu', FIG + 'b-class-an.png', { width: 11 }));
  o.push(P('Sơ đồ ' + fref('b-h-cls-an') + ' cho thấy `data.demand_table` là điểm hội tụ: dự báo, thực đơn, đánh giá, giờ đều đọc qua nó, và nó là mô-đun duy nhất chạm trực tiếp vào các bảng đơn hàng ở lược đồ khác ngoài `db`. `inventory` và `pricing` phụ thuộc `forecast` vì nhu cầu nguyên liệu và đề xuất giảm giá đều bắt đầu từ số phần dự báo. Sự phụ thuộc một chiều này (không có vòng) giúp có thể chạy riêng từng mô-đun trong kịch bản đo.'));
  o.push(...figure('b-h-cls-llm', 'Sơ đồ lớp của mô-đun LLM và đa tác tử', FIG + 'b-class-llm.png', { width: 12 }));
  o.push(P('Trong ' + fref('b-h-cls-llm') + ', `LLMClient` là lớp trừu tượng giữ sổ chi phí (`Usage`), hạn mức (`Budget`) và hàm `generate` chung; `GeminiClient` cài việc gọi REST thật, còn `FakeClient` cho phép kiểm thử toàn bộ đa tác tử mà không cần mạng hay khóa. `Run` đại diện một lượt hỏi đáp: nó giữ kết quả công cụ, vết các bước (`trace`) và các vi phạm (chuyên gia gọi công cụ không thuộc mình); `critic` là mô-đun hàm thuần để dễ kiểm thử. Cách tách này là lý do `CriticTests` kiểm được từng quy tắc đối chiếu số mà không cần LLM.'));
  o.push(...figure('b-h-cls-java', 'Sơ đồ lớp của phần vận hành trong restaurant-service', FIG + 'b-class-java.png', { width: 10.5 }));
  o.push(P('Phía Java trong ' + fref('b-h-cls-java') + ' theo kiến trúc phân lớp quen thuộc: `OpsController` nhận yêu cầu dưới `/api/v1/restaurants/my`, `OpsService` giữ nghiệp vụ (lấy quán từ token, kiểm quyền sở hữu, trừ kho, tính chênh lệch kiểm kê, tính "quán có mở lúc này không"), `OrderStatusStockListener` là cổng vào từ Kafka và chỉ gọi lại `OpsService`, nên hai đường vào (HTTP và Kafka) dùng chung một nghiệp vụ trừ kho.'));

  o.push(H3('Từ điển dữ liệu'));
  o.push(P('Các bảng dưới đây được đặc tả theo thứ tự: bảng của dịch vụ AI, bảng của dịch vụ nhà hàng, rồi các bảng nguồn chỉ đọc. Kiểu dữ liệu lấy từ lược đồ MariaDB đang chạy (đối với `eatzy_ai_db` và các bảng nguồn) và từ tệp migration `V4` (đối với bảng vận hành).'));

  o.push(H4('Bảng của dịch vụ AI (eatzy_ai_db)'));
  o.push(P(tref('b-t-dd-report') + ' đặc tả bảng lưu bản tin.'));
  o.push(...dd('b-t-dd-report', 'Bảng advisor_report: ảnh chụp bản tin theo ngày', [
    ['id', 'BIGINT', 'PK, tự tăng', 'Mã bản ghi.'],
    ['restaurant_id', 'BIGINT', 'NULL, IX `ix_rep`', 'Quán sở hữu bản tin (liên kết logic tới `restaurants.id`).'],
    ['kind', 'VARCHAR(32)', 'NULL, IX `ix_rep`', 'Loại báo cáo; hiện chỉ ghi giá trị `briefing`.'],
    ['as_of', 'DATE', 'NULL, IX `ix_rep`', 'Ngày "hôm nay" của hệ thống lúc tính (có thể bị cố định bởi `ADVISOR_TODAY`).'],
    ['created_at', 'DATETIME', 'NULL', 'Thời điểm ghi (giờ máy chủ cơ sở dữ liệu, hàm `now()`).'],
    ['payload', 'LONGTEXT', 'NULL', 'Toàn bộ bản tin dạng JSON: tiêu đề, thời tiết, bảng chuẩn bị, hành động, gợi ý nhập, đánh giá, giá, thực đơn, giờ, hao hụt, ghi chú dữ liệu.'],
  ]));
  o.push(P(tref('b-t-dd-audit') + ' đặc tả bảng vết hành động; đây là bảng duy nhất mà thao tác của chủ quán làm thay đổi.'));
  o.push(...dd('b-t-dd-audit', 'Bảng action_audit: hành động đề xuất và quyết định của chủ quán', [
    ['id', 'BIGINT', 'PK, tự tăng', 'Mã hành động; giao diện dùng mã này để gửi quyết định.'],
    ['restaurant_id', 'BIGINT', 'NULL, IX `ix_act`', 'Quán nhận đề xuất; mọi truy vấn và cập nhật đều lọc theo cột này.'],
    ['action_key', 'VARCHAR(120)', 'NULL', 'Khóa nghiệp vụ dạng `<ngày>:<loại>:<đối tượng>`, ví dụ `...:review:SAUCE_SPILL`, `...:order:<mã nguyên liệu>`, `...:variance:<mã>`, `...:promo:<mã món>`, `...:hours:<thứ>:<giờ>`, `...:menu:<mã món>`.'],
    ['category', 'VARCHAR(32)', 'NULL', 'Nhóm hành động: REVIEW, INVENTORY, PURCHASING, PRICING, HOURS, MENU.'],
    ['title', 'VARCHAR(255)', 'NULL', 'Tiêu đề hiển thị cho chủ quán.'],
    ['payload', 'LONGTEXT', 'NULL', 'Toàn bộ hành động dạng JSON (chi tiết, gợi ý, kiểm tra, bằng chứng).'],
    ['status', 'VARCHAR(16)', 'NULL, IX `ix_act`', 'PROPOSED (mới), ACCEPTED, REJECTED hoặc APPLIED. Chỉ hành động còn PROPOSED mới được cập nhật nội dung khi tính lại.'],
    ['created_at', 'DATETIME', 'NULL', 'Thời điểm đề xuất.'],
    ['decided_at', 'DATETIME', 'NULL', 'Thời điểm chủ quán quyết định.'],
    ['decided_by', 'BIGINT', 'NULL', 'Mã người dùng (từ JWT) đã quyết định.'],
    ['note', 'TEXT', 'NULL', 'Ghi chú tùy chọn kèm quyết định.'],
  ]));
  o.push(...dd('b-t-dd-metric', 'Bảng model_metric: chỉ số đo mô hình theo quán', [
    ['id', 'BIGINT', 'PK, tự tăng', 'Mã bản ghi.'],
    ['restaurant_id', 'BIGINT', 'NULL, IX `ix_mm`', 'Quán được đo.'],
    ['model', 'VARCHAR(40)', 'NULL, IX `ix_mm`', 'Tên mô hình; hiện là `demand_lgbm`.'],
    ['metric', 'VARCHAR(40)', 'NULL', 'Tên chỉ số: `wape_model`, `wape_roll7`, `wape_roll_dow`, `pinball50_model`, `pinball50_roll7`, `coverage_80`.'],
    ['value', 'DOUBLE', 'NULL', 'Giá trị chỉ số.'],
    ['baseline', 'DOUBLE', 'NULL', 'Giá trị mốc so sánh (cột có trong lược đồ; hàm `evaluate` hiện chưa ghi cột này).'],
    ['n', 'INT', 'NULL', 'Số dòng (món-ngày) dùng để đo.'],
    ['created_at', 'DATETIME', 'NULL', 'Thời điểm ghi.'],
  ]));
  o.push(P(tref('b-t-dd-metric') + ' ở trên được `forecast.evaluate` ghi lại mỗi lần đo: hàm xóa các dòng cũ của quán rồi chèn lại, nên bảng chỉ giữ lần đo gần nhất. Hai bảng tiếp theo, ' + tref('b-t-dd-browse') + ' và ' + tref('b-t-dd-snap') + ', là bảng hành vi dùng cho giờ mở cửa và hiệu chỉnh nhu cầu.'));
  o.push(...dd('b-t-dd-browse', 'Bảng browse_hourly: lượt xem và đơn theo giờ', [
    ['restaurant_id', 'BIGINT', 'PK (thành phần 1), NOT NULL', 'Quán.'],
    ['day', 'DATE', 'PK (thành phần 2), NOT NULL', 'Ngày địa phương.'],
    ['hour', 'TINYINT', 'PK (thành phần 3), NOT NULL', 'Giờ trong ngày, từ 0 đến 23.'],
    ['views', 'INT', 'NULL', 'Số lượt xem trang quán trong giờ đó (mô phỏng, theo hợp đồng `search_event` loại `RESTAURANT_VIEWED`).'],
    ['orders', 'INT', 'NULL', 'Số đơn trong giờ đó.'],
    ['is_open', 'TINYINT', 'NULL', '1 nếu quán mở cửa trong giờ đó, 0 nếu đóng; giờ đóng có lượt xem là nhu cầu bị bỏ lỡ.'],
  ]));
  o.push(...dd('b-t-dd-snap', 'Bảng dish_stock_snapshot: ảnh chụp tồn món theo ngày', [
    ['day', 'DATE', 'PK (thành phần 1), NOT NULL', 'Ngày địa phương.'],
    ['dish_id', 'BIGINT', 'PK (thành phần 2), NOT NULL', 'Món (liên kết logic tới `dishes.id`).'],
    ['restaurant_id', 'BIGINT', 'NULL', 'Quán; dùng để lọc theo quán.'],
    ['open_qty', 'INT', 'NULL', 'Số phần chuẩn bị đầu ngày.'],
    ['sold_qty', 'INT', 'NULL', 'Số phần đã bán trong ngày.'],
    ['soldout_hour', 'TINYINT', 'NULL', 'Giờ món hết hàng; rỗng nếu không hết. Cột này quyết định món-ngày có bị coi là "bị che" hay không.'],
    ['close_qty', 'INT', 'NULL', 'Số phần còn cuối ngày (phần hao hụt của món dễ hỏng).'],
  ]));
  o.push(...dd('b-t-dd-stockev', 'Bảng dish_stock_event: sự kiện đổi tồn món', [
    ['restaurant_id', 'BIGINT', 'NULL', 'Quán.'],
    ['dish_id', 'BIGINT', 'NULL', 'Món.'],
    ['ts', 'DATETIME', 'NULL', 'Thời điểm đổi tồn.'],
    ['available_qty', 'INT', 'NULL', 'Số phần còn lại sau sự kiện.'],
    ['delta', 'INT', 'NULL', 'Thay đổi so với trước (âm khi bán).'],
    ['reason', 'VARCHAR(24)', 'NULL', 'Lý do, ví dụ `ORDER_PLACED` (theo hợp đồng `dish_stock_event`).'],
  ]));
  o.push(P('Bảng `dish_stock_event` ở ' + tref('b-t-dd-stockev') + ' hiện chưa có mã phân tích nào đọc; nó là nơi dành cho worker Kafka sau này và đã có sẵn trong bộ nạp. Bảng `event` (không vẽ) gồm `id` (PK), `type`, `name`, `start_at`, `end_at`, `importance`, `scope`, `source`, `external_id`; mã chỉ đọc `type = FOOTBALL`, `start_at`, `importance` và cộng 7 giờ để về giờ địa phương.'));

  o.push(H4('Bảng của dịch vụ nhà hàng (eatzy_restaurant_db)'));
  o.push(P('Tám bảng mới và chín cột mới của bảng `dishes` được tạo bởi migration `V4__advisor_operations.sql`. Tất cả dùng `ENGINE=InnoDB`, bộ ký tự `utf8mb4`, đối chiếu `utf8mb4_unicode_ci`. Trước hết là các cột Advisor thêm vào bảng món có sẵn (' + tref('b-t-dd-dishes') + ').'));
  o.push(...dd('b-t-dd-dishes', 'Các cột vận hành thêm vào bảng dishes (migration V4)', [
    ['cost_price', 'DECIMAL(10,2)', 'NULL', 'Giá vốn một phần; dùng tính lãi gộp, newsvendor và khuyến mãi. Nếu rỗng, mã dùng giả định 35% giá bán và hệ thống nhắc chủ quán khai.'],
    ['perishability', 'VARCHAR(255)', 'NULL', 'Độ dễ hỏng: `LOW` (đóng sẵn, không cần chuẩn bị trước) hoặc mức cao hơn (cần cân chuẩn bị).'],
    ['salvage_rate', 'DECIMAL(3,2)', 'NULL', 'Tỉ lệ thu hồi giá vốn của phần dư (0 đến 1); vào chi phí thừa của newsvendor.'],
    ['batch_size', 'INT', 'NULL', 'Cỡ mẻ chế biến.'],
    ['max_daily_qty', 'INT', 'NULL', 'Công suất tối đa mỗi ngày.'],
    ['prep_time_minutes', 'INT', 'NULL', 'Thời gian chế biến một phần.'],
    ['dish_type', 'VARCHAR(255)', 'NULL', 'Loại món, dùng để gộp ước lượng độ co giãn theo nhóm.'],
    ['active', 'BIT(1)', 'NULL', 'Món còn bán; bộ phân tích chỉ lấy `coalesce(active,1)=1`.'],
    ['stock_updated_at', 'DATETIME(6)', 'NULL', 'Lần cập nhật tồn món gần nhất.'],
  ]));
  o.push(...dd('b-t-dd-supplier', 'Bảng suppliers: nhà cung cấp', [
    ['id', 'BIGINT', 'PK, tự tăng', 'Mã nhà cung cấp.'],
    ['restaurant_id', 'BIGINT', 'NULL, IX `ix_supplier_rest`', 'Quán sở hữu danh bạ.'],
    ['name', 'VARCHAR(255)', 'NULL', 'Tên nhà cung cấp.'],
    ['phone', 'VARCHAR(255)', 'NULL', 'Số điện thoại.'],
    ['lead_time_days', 'INT', 'NULL', 'Số ngày từ lúc đặt tới lúc nhận hàng; vào công thức chu kỳ bao phủ.'],
    ['order_cutoff_time', 'VARCHAR(255)', 'NULL', 'Giờ chốt đơn trong ngày (ví dụ `15:00`), hiện trong gợi ý nhập.'],
    ['note', 'VARCHAR(255)', 'NULL', 'Ghi chú.'],
  ]));
  o.push(...dd('b-t-dd-ing', 'Bảng ingredients: nguyên liệu', [
    ['id', 'BIGINT', 'PK, tự tăng', 'Mã nguyên liệu.'],
    ['restaurant_id', 'BIGINT', 'NULL, IX `ix_ing_rest`', 'Quán sở hữu; service kiểm tra khi sửa.'],
    ['name', 'VARCHAR(255)', 'NULL', 'Tên.'],
    ['unit', 'VARCHAR(255)', 'NULL', 'Đơn vị đo: `g`, `ml`, `cái`...'],
    ['unit_cost', 'DECIMAL(12,4)', 'NULL', 'Đơn giá một đơn vị; ước tính chi phí đặt hàng và giá vốn món.'],
    ['shelf_life_days', 'INT', 'NULL', 'Hạn dùng (ngày); ≤ 5 ngày được coi là dễ hỏng và có cảnh báo tồn dư.'],
    ['pack_size', 'INT', 'NULL', 'Cỡ gói; số lượng đặt làm tròn lên bội số của cỡ gói.'],
    ['min_order_qty', 'INT', 'NULL', 'Số lượng đặt tối thiểu.'],
    ['supplier_id', 'BIGINT', 'FK logic tới `suppliers.id`, NULL', 'Nhà cung cấp mặc định.'],
    ['safety_days', 'INT', 'NULL', 'Số ngày tồn an toàn; mã dùng mặc định 2 khi rỗng.'],
    ['active', 'BIT(1)', 'NULL', 'Còn dùng (service gán `true` khi không truyền).'],
  ]));
  o.push(...dd('b-t-dd-bom', 'Bảng dish_ingredients: định mức nguyên liệu theo món', [
    ['id', 'BIGINT', 'PK, tự tăng', 'Mã dòng định mức.'],
    ['dish_id', 'BIGINT', 'NULL, UQ `uk_dish_ingredient` (1)', 'Món.'],
    ['ingredient_id', 'BIGINT', 'NULL, UQ `uk_dish_ingredient` (2)', 'Nguyên liệu.'],
    ['qty_per_portion', 'DECIMAL(12,4)', 'NULL', 'Lượng nguyên liệu cho một phần món, tính theo đơn vị của nguyên liệu.'],
    ['waste_pct', 'DECIMAL(5,4)', 'NULL (mặc định 0 khi lưu)', 'Tỉ lệ hao hụt chế biến, dạng phân số (0,03 là 3%). Lượng cần = lượng một phần nhân (1 + hao hụt) nhân số phần.'],
  ]));
  o.push(...dd('b-t-dd-stock', 'Bảng ingredient_stock: tồn hiện tại của nguyên liệu', [
    ['ingredient_id', 'BIGINT', 'PK, NOT NULL', 'Nguyên liệu (quan hệ một-một với `ingredients`).'],
    ['restaurant_id', 'BIGINT', 'NULL', 'Quán; dùng lọc danh sách tồn.'],
    ['on_hand_qty', 'DECIMAL(14,4)', 'NULL', 'Tồn hiện tại theo đơn vị nguyên liệu.'],
    ['last_stocktake_at', 'DATETIME(6)', 'NULL', 'Lần kiểm kê gần nhất.'],
    ['updated_at', 'DATETIME(6)', 'NULL', 'Lần cập nhật gần nhất.'],
  ]));
  o.push(...dd('b-t-dd-tx', 'Bảng stock_transactions: sổ giao dịch kho', [
    ['id', 'BIGINT', 'PK, tự tăng', 'Mã giao dịch.'],
    ['restaurant_id', 'BIGINT', 'NULL, IX `ix_stx_rest_ing_ts` (1)', 'Quán.'],
    ['ingredient_id', 'BIGINT', 'NULL, IX `ix_stx_rest_ing_ts` (2)', 'Nguyên liệu.'],
    ['type', 'ENUM', 'NULL', '`RECEIPT` (nhập, cộng tồn), `CONSUMPTION` (tiêu hao theo đơn, trừ tồn), `WASTE` (hủy, trừ tồn), `STOCKTAKE` (kiểm kê, đặt lại tồn bằng số đếm), `ADJUST` (điều chỉnh, cộng đại số).'],
    ['qty', 'DECIMAL(14,4)', 'NULL', 'Số lượng của giao dịch (luôn dương trừ `ADJUST`).'],
    ['unit_cost', 'DECIMAL(12,4)', 'NULL', 'Đơn giá tại thời điểm; nếu không truyền thì lấy đơn giá của nguyên liệu.'],
    ['ts', 'DATETIME(6)', 'NULL, IX `ix_stx_rest_ing_ts` (3)', 'Thời điểm giao dịch (UTC).'],
    ['source_order_id', 'BIGINT', 'NULL, IX `ix_stx_order`', 'Đơn hàng sinh ra giao dịch tiêu hao; khóa idempotent cho việc trừ kho.'],
    ['created_by', 'BIGINT', 'NULL', 'Người nhập (rỗng với giao dịch tự động).'],
    ['note', 'VARCHAR(255)', 'NULL', 'Ghi chú, ví dụ lý do hủy.'],
  ]));
  o.push(P('Sổ giao dịch ' + tref('b-t-dd-tx') + ' là cơ sở của bài toán hao hụt: `inventory.periods` duyệt giao dịch theo thời gian, ở mỗi lần `STOCKTAKE` so số đếm với tồn lý thuyết (tồn đầu kỳ cộng nhập, trừ tiêu hao và hủy) để ra chênh lệch và tỉ lệ hao hụt của kỳ; chuỗi tỉ lệ này đi vào kiểm định CUSUM.'));
  o.push(...dd('b-t-dd-hours', 'Bảng opening_hours: giờ mở cửa', [
    ['id', 'BIGINT', 'PK, tự tăng', 'Mã dòng.'],
    ['restaurant_id', 'BIGINT', 'NULL, IX `ix_oh_rest`', 'Quán.'],
    ['day_of_week', 'INT', 'NULL', 'Thứ trong tuần theo chuẩn ISO: 1 là Thứ Hai, 7 là Chủ nhật.'],
    ['open_time', 'VARCHAR(255)', 'NULL', 'Giờ mở dạng `HH:mm`.'],
    ['close_time', 'VARCHAR(255)', 'NULL', 'Giờ đóng dạng `HH:mm`; nhỏ hơn giờ mở nghĩa là qua nửa đêm.'],
    ['seq', 'INT', 'NULL', 'Thứ tự khung trong ngày (một ngày có thể có nhiều khung).'],
  ]));
  o.push(...dd('b-t-dd-clos', 'Bảng restaurant_closures: ngày nghỉ', [
    ['id', 'BIGINT', 'PK, tự tăng', 'Mã dòng.'],
    ['restaurant_id', 'BIGINT', 'NULL, IX `ix_rc_rest` (1)', 'Quán.'],
    ['closure_date', 'DATE', 'NULL, IX `ix_rc_rest` (2)', 'Ngày nghỉ.'],
    ['reason', 'VARCHAR(255)', 'NULL', 'Lý do.'],
  ]));
  o.push(...dd('b-t-dd-shift', 'Bảng staff_shifts: ca làm của nhân viên', [
    ['id', 'BIGINT', 'PK, tự tăng', 'Mã dòng.'],
    ['restaurant_id', 'BIGINT', 'NULL, IX `ix_ss_rest`', 'Quán.'],
    ['day_of_week', 'INT', 'NULL', 'Thứ (1 đến 7).'],
    ['start_time', 'VARCHAR(255)', 'NULL', 'Giờ bắt đầu `HH:mm`.'],
    ['end_time', 'VARCHAR(255)', 'NULL', 'Giờ kết thúc.'],
    ['role', 'VARCHAR(255)', 'NULL', 'Vị trí: `KITCHEN` (bếp), `PACKING` (đóng gói), `CASHIER` (thu ngân) trên giao diện.'],
    ['headcount', 'INT', 'NULL', 'Số người của ca.'],
    ['hourly_wage', 'DECIMAL(10,2)', 'NULL', 'Lương giờ (đồng); chi phí giờ = số người nhân lương giờ.'],
  ]));
  o.push(P('Các bảng vận hành (' + tref('b-t-dd-supplier') + ', ' + tref('b-t-dd-ing') + ', ' + tref('b-t-dd-bom') + ', ' + tref('b-t-dd-stock') + ', ' + tref('b-t-dd-tx') + ', ' + tref('b-t-dd-hours') + ', ' + tref('b-t-dd-clos') + ' và ' + tref('b-t-dd-shift') + ') đều có `restaurant_id` đứng đầu chỉ mục: mọi truy vấn của Advisor lọc theo quán, nên chỉ mục này vừa phục vụ hiệu năng vừa phản ánh quy tắc cách ly dữ liệu.'));

  o.push(H4('Bảng nguồn do dịch vụ khác sở hữu (chỉ đọc)'));
  o.push(P('Các bảng sau không do Advisor tạo; bảng liệt kê các cột mà mã phân tích thực sự đọc. ' + tref('b-t-dd-orders') + ' và ' + tref('b-t-dd-items') + ' là nguồn nhu cầu, ' + tref('b-t-dd-reviews') + ' là nguồn của phân tích đánh giá, còn ' + tref('b-t-dd-misc') + ' gom các bảng nguồn còn lại.'));
  o.push(...dd('b-t-dd-orders', 'Bảng eatzy_order_db.orders (cột được Advisor dùng)', [
    ['id', 'BIGINT', 'PK', 'Mã đơn.'],
    ['restaurant_id', 'BIGINT', 'NULL', 'Quán; mọi truy vấn lọc theo cột này.'],
    ['order_status', 'VARCHAR(255)', 'NULL', 'Trạng thái; nhu cầu chỉ tính đơn `DELIVERED`; `REJECTED` được đếm riêng ở hỏi đáp.'],
    ['created_at', 'DATETIME(6)', 'NULL', 'Thời điểm tạo (UTC); mã cộng 7 giờ để ra ngày và giờ địa phương.'],
    ['subtotal, discount_amount, delivery_fee', 'DECIMAL(10,2)', 'NULL', 'Tạm tính, giảm giá, phí giao; doanh thu = tạm tính trừ giảm giá.'],
    ['accepted_at, ready_at, assigned_at, delivered_at', 'DATETIME(6)', 'NULL', 'Mốc thời gian để tính thời gian chế biến và chờ tài xế (mốc do `OrderStatusEvents.record` ghi).'],
    ['rejection_code, cancelled_by', 'VARCHAR(255)', 'NULL', 'Lý do từ chối và bên hủy.'],
  ]));
  o.push(...dd('b-t-dd-items', 'Bảng eatzy_order_db.order_items (cột được Advisor dùng)', [
    ['id', 'BIGINT', 'PK', 'Mã dòng.'],
    ['order_id', 'BIGINT', 'IX', 'Đơn chứa dòng này.'],
    ['dish_id', 'BIGINT', 'NULL', 'Món (liên kết logic).'],
    ['quantity', 'INT', 'NULL', 'Số phần; tổng theo (ngày, món) là số bán.'],
    ['price_at_purchase', 'DECIMAL(10,2)', 'NULL', 'Giá lúc mua; biến thiên giá theo thời gian là đầu vào ước lượng độ co giãn.'],
  ]));
  o.push(...dd('b-t-dd-reviews', 'Bảng eatzy_interaction_db.reviews (cột được Advisor dùng)', [
    ['id', 'BIGINT', 'PK', 'Mã đánh giá.'],
    ['restaurant_id', 'BIGINT', 'NULL', 'Quán được đánh giá; điều kiện lọc cách ly.'],
    ['review_target', 'VARCHAR(255)', 'NULL', 'Đối tượng đánh giá; Advisor chỉ lấy `restaurant` (bỏ đánh giá tài xế).'],
    ['rating', 'INT', 'NULL', 'Số sao 1 đến 5.'],
    ['comment', 'TEXT', 'NULL', 'Nội dung chữ; chỉ đánh giá có chữ mới được trích vấn đề.'],
    ['reply, replied_at, reply_source', 'TEXT, DATETIME(6), VARCHAR', 'NULL', 'Phản hồi của quán, thời điểm và nguồn (tính tỉ lệ trả lời; tránh soạn nháp cho đánh giá đã trả lời).'],
    ['order_id, created_at', 'BIGINT, DATETIME(6)', 'NOT NULL (order_id)', 'Đơn được đánh giá và thời điểm.'],
  ]));
  o.push(...dd('b-t-dd-misc', 'Các bảng nguồn còn lại được Advisor đọc', [
    ['restaurants: id, name, owner_id', 'BIGINT, VARCHAR, BIGINT', 'PK (id)', 'Xác định quán của người đăng nhập (`owner_id` bằng `user.id` trong JWT).'],
    ['dishes: id, restaurant_id, name, price, category_id, availability_quantity', 'nhiều kiểu', 'PK (id), IX', 'Danh mục món và giá hiện hành; cộng các cột vận hành ở bảng thêm ở trên.'],
    ['vouchers: id, code, discount_value, min_order_value, start_date, end_date', 'nhiều kiểu', 'PK (id)', 'Chiến dịch khuyến mãi để dựng biến `promo` (ngày nằm trong khoảng hiệu lực).'],
    ['voucher_restaurant: voucher_id, restaurant_id', 'BIGINT', 'IX (voucher_id)', 'Quán nào áp dụng voucher nào.'],
  ]));

  o.push(H3('Sự kiện Kafka và hợp đồng JSON'));
  o.push(P('Hợp đồng sự kiện được giữ dưới dạng tệp JSON mẫu trong `docs/ai-advisor/contracts/`, mỗi tệp là một ví dụ hợp lệ; quy ước của nhóm là đổi cấu trúc thì sửa tệp mẫu trước rồi sửa hai phía. ' + tref('b-t-topic') + ' tổng hợp từng chủ đề, kèm trạng thái thật trong mã, vì có sự khác biệt giữa "đã đặc tả" và "đã hiện thực".'));
  o.push(...table('b-t-topic', 'Các chủ đề Kafka liên quan đến Advisor và trạng thái hiện thực', ['Chủ đề', 'Bên phát', 'Bên nghe', 'Tệp hợp đồng', 'Trạng thái trong mã'], [
    ['`order_status_events_topic`', 'order-service (`OrderEventProducer.publishOrderStatusEvent`, khóa là mã đơn)', 'restaurant-service (`OrderStatusStockListener`, nhóm `restaurant-stock-group`)', '`order_status_event.json`', 'Có đủ hai phía. Người nghe chỉ xử lý `DELIVERED`.'],
    ['`dish_stock_events_topic`', 'restaurant-service (`RestaurantEventProducer.publishDishStock`, khóa là mã món)', 'dự kiến: ai-worker', '`dish_stock_event.json`', 'Có bên phát; chưa có bên nghe.'],
    ['`search_events_topic`', 'restaurant-service (`RestaurantEventProducer`)', 'interaction-service (nhóm `interaction-group`, chấm điểm); dự kiến thêm ai-worker', '`search_event.json`', 'Bên phát và interaction-service có thật; phía AI chưa nghe.'],
    ['`review_created_topic`', 'dự kiến: interaction-service', 'dự kiến: ai-worker', '`review_created.json`', 'Mới ở mức hợp đồng; không có mã phát hay nghe.'],
    ['`inventory_events_topic`', 'dự kiến: restaurant-service', 'dự kiến: ai-worker', '`inventory_event.json`', 'Mới ở mức hợp đồng.'],
    ['`ai_notification_topic`', 'dự kiến: ai-worker', 'dự kiến: communication-service', '`ai_notification.json`', 'Mới ở mức hợp đồng; chưa có thông báo đẩy.'],
  ], [2.2, 2.7, 2.7, 2.0, 2.4], { size: 18 }));
  o.push(P('Điều ' + tref('b-t-topic') + ' thể hiện là mặt trái của quyết định ADR-02: vì dịch vụ AI chọn đọc thẳng cơ sở dữ liệu, chỉ một trong sáu hợp đồng (`order_status_events_topic`) chạy đủ hai phía; năm hợp đồng còn lại thiếu phía AI hoặc thiếu cả hai phía. Nhóm giữ các hợp đồng ấy để định hướng bước tiếp theo (tiến trình nghe Kafka thay cho việc đọc chéo lược đồ), nhưng không tính chúng là chức năng đã hoàn thành.'));
  o.push(P(tref('b-t-event-order') + ' đặc tả sự kiện duy nhất đã chạy đầu cuối. Cột "Có trong mã phát" so hợp đồng mẫu với hàm `OrderStatusEvents.record`, vì hai nơi không hoàn toàn trùng.'));
  o.push(...table('b-t-event-order', 'Cấu trúc sự kiện order_status_events_topic', ['Trường', 'Kiểu', 'Ý nghĩa', 'Có trong mã phát'], [
    ['orderId', 'số nguyên', 'Mã đơn; cũng là khóa phân vùng Kafka, nên các sự kiện của một đơn được xử lý theo thứ tự.', 'Có'],
    ['restaurantId', 'số nguyên', 'Quán.', 'Có'],
    ['customerId', 'số nguyên', 'Khách đặt.', 'Có'],
    ['status, prevStatus', 'chuỗi', 'Trạng thái mới và trước đó (ví dụ `PICKED_UP` sang `DELIVERED`).', 'Có'],
    ['ts', 'chuỗi ISO-8601 (UTC)', 'Thời điểm đổi trạng thái.', 'Có'],
    ['items[]', 'mảng', 'Mỗi phần tử `dishId`, `qty`, `priceAtPurchase`.', 'Có (hợp đồng mẫu còn trường `options`, mã phát chưa gửi trường này)'],
    ['subtotal, discountAmount', 'số', 'Tạm tính và giảm giá.', 'Có'],
    ['voucherIds', 'mảng số', 'Voucher đã dùng.', 'Có'],
    ['cancellationReason, cancelledBy', 'chuỗi hoặc null', 'Lý do và bên hủy nếu đơn bị hủy.', 'Có'],
  ], [2.4, 2.0, 5.2, 2.4], { size: 20 }));
  o.push(P('Hai sự kiện còn lại đã có bên phát có cấu trúc rất gọn, nên được mô tả bằng văn bản: `dish_stock_events_topic` gồm `dishId`, `restaurantId`, `availableQty`, `delta`, `reason`, `ts`; `search_events_topic` gồm `action` (ví dụ `RESTAURANT_VIEWED`), `userId`, `restaurantId`, `restaurantTypeIds`, `ts` và trong hợp đồng mẫu còn `dishId`, `query`, `restaurantOpen`, `lat`, `lng` (mã phát hiện tại chỉ gửi năm trường đầu). Các trường `restaurantOpen` và tọa độ là thứ cần để bảng `browse_hourly` biết lượt xem diễn ra lúc quán đóng hay mở; hiện giá trị này do bộ mô phỏng điền.'));
  o.push(...code([
    '// order_status_event.json (hợp đồng mẫu)',
    '{ "orderId": 8812, "restaurantId": 3, "customerId": 120,',
    '  "status": "DELIVERED", "prevStatus": "PICKED_UP", "ts": "2026-10-05T11:42:10Z",',
    '  "items": [{ "dishId": 301, "qty": 2, "priceAtPurchase": 45000, "options": [12] }],',
    '  "subtotal": 90000, "discountAmount": 9000, "voucherIds": [55],',
    '  "cancellationReason": null, "cancelledBy": null }',
  ]));
  return o;
}

// ---------------------------------------------------------------- 3. API
function api() {
  const o = [];
  o.push(H2('Thiết kế API'));
  o.push(P('Advisor mở hai nhóm API cho giao diện: nhóm phân tích của dịch vụ AI (tiền tố `/api/v1/ai/advisor`, chỉ đọc trừ quyết định hành động và hỏi đáp) và nhóm vận hành của dịch vụ nhà hàng (tiền tố `/api/v1/restaurants/my`, là nơi chủ quán khai dữ liệu đầu vào). Dịch vụ AI còn giữ bốn điểm cuối cũ có từ trước đề tài. Mọi đường dẫn đi qua cổng API ở cổng 8080 (cổng 8089 chỉ dùng khi gọi trực tiếp trong mạng Docker hoặc khi kiểm thử).'));
  o.push(P('**Quy ước chung.** Định dạng JSON, mã hóa UTF-8, tiêu đề `Authorization: Bearer <JWT>`. Quán không bao giờ nằm trong tham số: nó được suy ra từ token. Kết quả của nhóm phân tích được `_clean` chuyển về JSON thuần (NaN thành `null`, ngày thành chuỗi ISO). Tên trường của nhóm AI dùng `snake_case`, của nhóm Java dùng `camelCase` theo từng ngôn ngữ; giao diện (`packages/api`) giữ nguyên hai kiểu này. Dịch vụ AI gắn tiêu đề phản hồi `X-Trace-Id` (UUID) cho mọi yêu cầu để truy vết lỗi trong nhật ký.'));

  o.push(H3('Các điểm cuối phân tích của dịch vụ AI'));
  o.push(P(tref('b-t-api-ai') + ' liệt kê đủ các điểm cuối dưới `/api/v1/ai/advisor`. Cột "Quyền" ghi cách xác thực: "chủ quán" nghĩa là phải có JWT hợp lệ và tài khoản sở hữu một quán (`auth.current_restaurant`).'));
  o.push(...table('b-t-api-ai', 'Các điểm cuối của Advisor (tiền tố /api/v1/ai/advisor)', ['Phương thức', 'Đường dẫn', 'Quyền', 'Tham số', 'Phản hồi 200', 'Nhóm'], [
    ['GET', '/briefing', 'chủ quán', '`refresh` (bool, mặc định false)', 'Bản tin: `headline`, `weather`, `narration`, `prep[]`, `actions[]`, `purchasing[]`, `reviews`, `pricing[]`, `menu`, `combos[]`, `hours`, `variance[]`, `data_notes[]`', 'N8'],
    ['GET', '/forecast', 'chủ quán', '`horizon` (1 đến 7, mặc định 3; ngoài khoảng được kẹp lại)', 'Mảng theo (ngày, món): `q10`, `q50`, `q90`, `recommended_qty`, `baseline_qty`, `critical_ratio`, `exp_profit_gain`, `rain_mm`, `tmax`', 'N1, N2'],
    ['GET', '/forecast/evaluation', 'chủ quán', 'không', '`n`, `wape_model`, `wape_roll7`, `wape_roll_dow`, `pinball50_model`, `pinball50_roll7`, `coverage_80`; `{}` nếu chưa đủ dữ liệu; ghi `model_metric`', 'N1'],
    ['GET', '/inventory/plan', 'chủ quán', 'không', '`items[]`: `on_hand`, `daily_need`, `days_left`, `lead_time_days`, `suggest_order_qty`, `est_cost`, `overstock_risk`, `urgent`', 'N3'],
    ['GET', '/inventory/variance', 'chủ quán', 'không', 'Mảng theo nguyên liệu: `flagged`, `avg_rate_last2`, `baseline_rate`, `cusum`, `series[]`', 'N3'],
    ['GET', '/reviews/summary', 'chủ quán', 'không', '`summary` (n, avg_rating, with_text, reply_rate, top_issues) và `alerts[]`', 'N4'],
    ['GET', '/reviews/drafts', 'chủ quán', '`limit` (mặc định 8)', 'Nháp phản hồi: `review_id`, `rating`, `comment`, `issues`, `tone`, `draft`, `checks`', 'N4'],
    ['GET', '/pricing/elasticity', 'chủ quán', 'không', 'Theo món: `epsilon`, `ci_low`, `ci_high`, `method`, `reliable`, `note`', 'N5'],
    ['GET', '/pricing/ideas', 'chủ quán', 'không', 'Tối đa 5 đề xuất: `discount_pct`, `delta_profit`, `delta_profit_worst`, `extra_qty`, `epsilon`, `ci`', 'N5'],
    ['GET', '/menu', 'chủ quán', 'không', '`matrix` (`thresholds`, `items[]` có `cls`, `tip`) và `combos[]` (`items`, `support`, `confidence`, `lift`)', 'N6'],
    ['GET', '/hours', 'chủ quán', 'không', '`missed[]`, `low_hours[]`, `assumptions`', 'N7'],
    ['GET', '/actions', 'chủ quán', '`status` (tùy chọn)', 'Tối đa 100 hành động mới nhất của quán, giảm dần theo `id`', 'N8'],
    ['POST', '/actions/{action_id}/decision', 'chủ quán', 'Thân: `status` (ACCEPTED, REJECTED, APPLIED), `note`', '`{id, status}`', 'N8'],
    ['POST', '/chat', 'chủ quán', 'Thân: `message`', '`answer`, `intent`, `data`, `sources`', 'N8'],
    ['GET', '/status', 'không cần', 'không', '`ok`, `today`, `llm` (có khóa hay không), `as_of`', 'N8, N9'],
    ['POST', '/chat/llm', 'chủ quán', 'Thân: `message` (≤ 1000 ký tự), `mode` (`multi` hoặc `single`), `critic` (bool)', '`answer`, `mode`, `critic`, `agents`, `tools`, `violations`, `trace`, `usage`, `fallback`', 'N9'],
    ['POST', '/reviews/extract-llm', 'chủ quán', 'Thân: `limit` (1 đến 50), `review_ids[]` (≤ 50), `few_shot`', '`results[]`, `stats`, `usage`', 'N9, N4'],
  ], [1.2, 2.6, 1.2, 2.9, 4.6, 1.2], { size: 18 }));
  o.push(P('Quan sát từ ' + tref('b-t-api-ai') + ': các điểm cuối `GET` đều "không tác dụng phụ" về nghiệp vụ (riêng `/briefing` ghi `advisor_report` và `action_audit`, `/forecast/evaluation` ghi `model_metric`, nên chúng là GET có ghi vết; nhóm chấp nhận vì ghi chỉ là nhật ký). Chỉ có hai điểm cuối thay đổi trạng thái do người dùng quyết định là `/actions/{id}/decision` và các điểm cuối của dịch vụ nhà hàng. Điều này khớp nguyên tắc ADR-09: máy đề xuất, người quyết định.'));

  o.push(H3('Các điểm cuối cũ của dịch vụ AI (phân tích đánh giá bằng LLM)'));
  o.push(P('Bốn điểm cuối trong ' + tref('b-t-api-old') + ' có từ trước phần Advisor và được giữ nguyên; chúng dùng cơ chế xác thực khác (hỏi lại `/api/v1/auth/account` qua cổng, chấp nhận vai trò ADMIN hoặc RESTAURANT) và có hạn mức Redis riêng.'));
  o.push(...table('b-t-api-old', 'Các điểm cuối cũ của main.py (tiền tố /api/v1/ai)', ['Phương thức', 'Đường dẫn', 'Quyền', 'Mô tả', 'Mã lỗi đặc thù'], [
    ['GET', '/health', 'không cần', 'Kiểm tra sống: `{"status":"UP"}`.', '—'],
    ['GET', '/ready', 'không cần', 'Kiểm tra sẵn sàng: có khóa Gemini, tên mô hình hợp lệ, đã đăng ký Eureka và Redis trả lời.', '503'],
    ['GET', '/models', 'ADMIN', 'Liệt kê tối đa 50 mô hình Gemini; chịu hạn mức Redis.', '401, 403, 429, 503, 504'],
    ['POST', '/restaurants/{restaurant_id}/insights', 'chủ quán đó hoặc ADMIN', 'Phân tích tối đa 50 đánh giá gần nhất của quán, kết quả có cấu trúc `summary`, `strengths`, `improvements`, `actions`; đệm 300 giây.', '401, 403, 404, 429, 502, 503, 504'],
  ], [1.4, 3.2, 2.0, 5.2, 2.2], { size: 20 }));

  o.push(H3('Các điểm cuối vận hành của dịch vụ nhà hàng'));
  o.push(P(tref('b-t-api-ops') + ' liệt kê hai mươi điểm cuối của `OpsController`, tiền tố `/api/v1/restaurants/my`. Đây là nơi chủ quán nhập dữ liệu mà Advisor cần: không có chúng thì phần nguyên liệu và giờ mở cửa không có đầu vào. Mọi điểm cuối đều lấy quán từ token (`OpsService.myRestaurant`), nên không có tham số quán.'));
  o.push(...table('b-t-api-ops', 'Các điểm cuối vận hành của restaurant-service (tiền tố /api/v1/restaurants/my)', ['Phương thức', 'Đường dẫn', 'Thân / tham số', 'Phản hồi', 'Ghi chú nghiệp vụ'], [
    ['GET', '/dish-ops', '—', 'Danh sách `DishOps` (giá, giá vốn, độ dễ hỏng, tỉ lệ thu hồi, cỡ mẻ, công suất, thời gian chế biến, loại món, `active`, tồn món)', 'Chỉ món của quán.'],
    ['PUT', '/dish-ops/{dishId}', '`DishOps` (chỉ trường khác null được ghi)', '`DishOps` sau cập nhật', 'Lỗi nếu món không thuộc quán.'],
    ['GET', '/inventory/suppliers', '—', 'Danh sách nhà cung cấp', '—'],
    ['POST', '/inventory/suppliers', '`Supplier`', '`Supplier`', '`restaurantId` bị ghi đè bằng quán của token.'],
    ['GET', '/inventory/ingredients', '—', 'Danh sách nguyên liệu', '—'],
    ['POST', '/inventory/ingredients', '`Ingredient` (có `id` là sửa)', '`Ingredient`', 'Tạo kèm dòng tồn bằng 0; sửa nguyên liệu quán khác bị từ chối.'],
    ['GET', '/inventory/bom', '—', 'Toàn bộ dòng định mức của quán', '—'],
    ['PUT', '/inventory/bom/{dishId}', 'Mảng `DishIngredient` (ingredientId, qtyPerPortion, wastePct)', 'Mảng dòng đã lưu', 'Thay toàn bộ định mức của món trong một giao dịch; `wastePct` rỗng thành 0.'],
    ['GET', '/inventory/stock', '—', 'Danh sách `IngredientStock`', 'Tồn hiện tại.'],
    ['POST', '/inventory/receipts', '`StockTransaction` (ingredientId, qty, unitCost)', 'Giao dịch đã lưu', 'Loại gán `RECEIPT`; cộng tồn.'],
    ['POST', '/inventory/stocktakes', '`StockTransaction` (ingredientId, qty)', 'Giao dịch đã lưu', 'Loại `STOCKTAKE`; đặt lại tồn bằng số đếm, ghi `lastStocktakeAt`.'],
    ['POST', '/inventory/waste', '`StockTransaction` (ingredientId, qty, note)', 'Giao dịch đã lưu', 'Loại `WASTE`; trừ tồn.'],
    ['GET', '/inventory/variance', '`from`, `to` (ISO-8601 date-time, bắt buộc)', 'Mảng `Variance` (theoretical, actual, diff, diffRate)', 'Chênh lệch kiểm kê trong khoảng thời gian.'],
    ['GET', '/opening-hours', '—', 'Danh sách khung giờ theo thứ và `seq`', '—'],
    ['PUT', '/opening-hours', 'Mảng `OpeningHours`', 'Mảng đã lưu', 'Thay toàn bộ giờ mở cửa.'],
    ['GET', '/closures', '—', 'Danh sách ngày nghỉ', '—'],
    ['POST', '/closures', '`RestaurantClosure` (closureDate, reason)', 'Bản ghi đã lưu', '—'],
    ['DELETE', '/closures/{id}', '—', 'Không có thân', 'Lỗi nếu ngày nghỉ không thuộc quán.'],
    ['GET', '/shifts', '—', 'Danh sách ca làm', '—'],
    ['PUT', '/shifts', 'Mảng `StaffShift`', 'Mảng đã lưu', 'Thay toàn bộ ca làm.'],
  ], [1.2, 2.6, 3.2, 3.2, 3.2], { size: 18 }));
  o.push(P('Các thao tác "thay toàn bộ" (PUT trên `/opening-hours`, `/shifts`, `/inventory/bom/{dishId}`) được chọn thay cho thêm và sửa từng dòng vì giao diện soạn cả bảng rồi lưu một lần (xem mục giao diện), nên cách này đơn giản hóa cả hai phía. Cái giá là một yêu cầu lỗi giữa chừng có thể để lại bảng ở trạng thái cũ chứ không phải nửa mới nửa cũ, nhờ `@Transactional`; ngoài ra, định mức phải xóa rồi `flush` trước khi chèn lại để không vi phạm ràng buộc duy nhất `(dish_id, ingredient_id)`, một lỗi nhóm đã gặp và sửa.'));

  o.push(H3('Ví dụ yêu cầu và phản hồi'));
  o.push(P('Các ví dụ dưới đây rút gọn từ cấu trúc thật trong mã. Các giá trị ở ví dụ 1 và một số giá trị ở ví dụ 3 lấy từ bản tin của quán trình diễn trên dữ liệu mô phỏng ngày 09/12/2026 (ảnh chụp ở mục giao diện), phần còn lại (mã, giá, giá vốn, một số hệ số) là minh họa định dạng; ví dụ về LLM chỉ minh họa cấu trúc, không phải số đo; kết quả đo với mô hình thật nằm ở chương 14.'));
  o.push(H4('Ví dụ 1. Dự báo và số phần nên chuẩn bị'));
  o.push(...code([
    'GET /api/v1/ai/advisor/forecast?horizon=1',
    'Authorization: Bearer <JWT chủ quán>',
    '',
    '200 OK',
    '[ { "date": "2026-12-09", "dish_id": 35, "name": "Gà sốt cay",',
    '    "perishability": "HIGH", "price": 65000.0, "cost": 20200.0,',
    '    "q10": 14.0, "q50": 24.0, "q90": 37.0,',
    '    "recommended_qty": 29, "baseline_qty": 25.5,',
    '    "critical_ratio": 0.69, "exp_profit_gain": 12595.4,',
    '    "rain_mm": 2.0, "tmax": 33.7 } ]',
  ]));
  o.push(P('Trong ví dụ 1, `q10`, `q50`, `q90` là ba phân vị dự báo của số phần bán; `recommended_qty` là phân vị tới hạn `critical_ratio` = Cu / (Cu + Co) của phân phối nhị thức âm đã dự báo (newsvendor), nên khác với `q50`. Các con số là phản hồi thật của dịch vụ và khớp bảng “Chuẩn bị hôm nay” trong ảnh chụp.'));
  o.push(H4('Ví dụ 2. Quyết định một hành động đề xuất'));
  o.push(...code([
    'POST /api/v1/ai/advisor/actions/57/decision',
    'Content-Type: application/json',
    '{ "status": "APPLIED", "note": "Đã đặt 3.000 g phô mai" }',
    '',
    '200 OK            { "id": 57, "status": "APPLIED" }',
    '400 Bad Request   { "detail": "status phải là ACCEPTED, REJECTED hoặc APPLIED" }   // status khác',
    '404 Not Found     { "detail": "Không có hành động này" }                          // id của quán khác',
  ]));
  o.push(P('Ví dụ 2 minh họa nguyên tắc cách ly: một chủ quán gửi `id` của hành động thuộc quán khác sẽ nhận 404 chứ không phải 403, nên không tiết lộ rằng id đó tồn tại.'));
  o.push(H4('Ví dụ 3. Hỏi đáp theo quy tắc'));
  o.push(...code([
    'POST /api/v1/ai/advisor/chat',
    '{ "message": "Nguyên liệu nào sắp hết?" }',
    '',
    '200 OK',
    '{ "answer": "- Phô mai: tồn 741 g, đủ ~1.5 ngày, nên đặt 3.000 g\\n- Sốt cay: tồn 4.130 ml, đủ ~3.1 ngày, nên đặt 4.000 ml",',
    '  "intent": "inventory",',
    '  "data": [ { "name": "Phô mai", "on_hand": 741.0, "days_left": 1.5, "suggest_order_qty": 3000.0 } ],',
    '  "sources": ["ingredient_stock", "dish_ingredients", "forecast"] }',
  ]));
  o.push(P('`sources` trong ví dụ 3 trỏ về bảng hoặc bộ phân tích đã cấp số liệu; giao diện hiện dòng "Nguồn" bên dưới câu trả lời để chủ quán biết con số đến từ đâu.'));
  o.push(H4('Ví dụ 4. Hỏi đáp bằng LLM đa tác tử'));
  o.push(...code([
    'POST /api/v1/ai/advisor/chat/llm',
    '{ "message": "Tuần này doanh thu thế nào và cần nhập gì?", "mode": "multi", "critic": true }',
    '',
    '200 OK   (cấu trúc; giá trị minh họa)',
    '{ "answer": "- Doanh thu 7 ngày ... [revenue_orders]\\n- Phô mai sắp hết ... [inventory_plan]",',
    '  "mode": "multi", "agents": ["demand_ops"],',
    '  "tools": [ { "step": "tool", "agent": "demand_ops", "tool": "revenue_orders", "args": { "days": 7 } } ],',
    '  "critic": { "enabled": true, "rounds": 0, "corrected": false, "redacted": 0, "final_ok": true },',
    '  "violations": [], "fallback": false,',
    '  "usage": { "model": "gemini-3.5-flash-lite", "total": { "calls": 4, "total_tokens": 0 } } }',
    '',
    '503 Service Unavailable   { "detail": "Chức năng LLM chưa bật: chưa cấu hình GOOGLE_API_KEY ..." }',
    '502 Bad Gateway          { "detail": "Nhà cung cấp LLM tạm thời lỗi, thử lại sau" }',
  ]));
  o.push(P('Ví dụ 4 cho thấy phản hồi giàu vết hơn câu trả lời: `agents` cho biết chuyên gia nào được chọn, `tools` là công cụ đã chạy kèm tham số, `critic` cho biết phản biện có phát hiện và sửa số sai không, `violations` ghi các lần chuyên gia gọi công cụ không thuộc phạm vi của mình, `usage` là sổ token và chi phí ước tính. Kết quả thô của công cụ (`tool_results`) được loại khỏi phản hồi để gọn, vì đã có trong vết. Tên mô hình lấy từ cấu hình (`GEMINI_MODEL`), và con số token trong ví dụ để 0 vì không phải kết quả đo.'));
  o.push(H4('Ví dụ 5. Khai báo định mức nguyên liệu của một món'));
  o.push(...code([
    'PUT /api/v1/restaurants/my/inventory/bom/301',
    '[ { "ingredientId": 11, "qtyPerPortion": 185, "wastePct": 0.03 },',
    '  { "ingredientId": 14, "qtyPerPortion": 60,  "wastePct": 0.03 },',
    '  { "ingredientId": 19, "qtyPerPortion": 1,   "wastePct": 0.03 } ]',
    '',
    '200 OK   [ { "id": 902, "dishId": 301, "ingredientId": 11, "qtyPerPortion": 185, "wastePct": 0.03 }, ... ]',
  ]));
  o.push(P('Ví dụ 5 khớp màn "Nguyên liệu theo món" (mã nguyên liệu và dòng ở phản hồi là minh họa; đùi gà 185 g, bột chiên 60 g, hộp giấy 1 cái, hao hụt 3%). Lượng 185 g nhân 1,03 cho 190,55 g tiêu hao khi bán một phần; con số này là cái `consumeForOrder` trừ khỏi tồn mỗi lần một đơn có món đó được giao xong.'));
  o.push(H4('Ví dụ 6. Ghi kiểm kê và đọc chênh lệch'));
  o.push(...code([
    'POST /api/v1/restaurants/my/inventory/stocktakes',
    '{ "ingredientId": 12, "qty": 24800 }',
    '200 OK   { "id": 5531, "type": "STOCKTAKE", "ingredientId": 12, "qty": 24800, "ts": "2026-12-09T09:30:00Z" }',
    '',
    'GET /api/v1/restaurants/my/inventory/variance?from=2026-11-01T00:00:00Z&to=2026-12-09T23:59:59Z',
    '200 OK   [ { "ingredientId": 12, "name": "Đùi gà", "theoretical": 27800.0, "actual": 24800.0,',
    '             "diff": -3000.0, "diffRate": 0.0412 } ]',
  ]));
  o.push(P('Ở ví dụ 6, điểm cuối `variance` của Java trả chênh lệch gộp theo khoảng thời gian, còn phát hiện hao hụt bất thường (CUSUM) nằm ở `GET /inventory/variance` của dịch vụ AI. Hai điểm cuối trùng tên đường dẫn nhưng khác dịch vụ và khác mục đích: một bên cho số liệu thô, một bên cho kết luận có kiểm định. Giá trị số trong ví dụ 6 là minh họa định dạng.'));

  o.push(H3('Quy ước lỗi'));
  o.push(P(tref('b-t-loi') + ' tổng hợp mã lỗi HTTP mà các điểm cuối trả, kèm nguồn phát sinh. Dịch vụ AI trả thân lỗi dạng `{"detail": "..."}` (chuẩn FastAPI) với thông điệp tiếng Việt cho nhóm Advisor; các điểm cuối cũ dùng thông điệp tiếng Anh. Dịch vụ Java ném `IdInvalidException` với thông điệp tiếng Việt cho vi phạm nghiệp vụ; mã HTTP tương ứng do bộ xử lý lỗi toàn cục của hệ thống quyết định và nhóm chưa kiểm thử riêng phần này, nên bảng không cam kết mã cụ thể cho nhóm Java.'));
  o.push(...table('b-t-loi', 'Mã lỗi của dịch vụ AI và điều kiện phát sinh', ['Mã', 'Thông điệp (rút gọn)', 'Điều kiện', 'Nguồn'], [
    ['400', 'Thiếu câu hỏi / Câu hỏi quá dài (tối đa 1000 ký tự) / mode phải là multi hoặc single / status phải là ACCEPTED, REJECTED hoặc APPLIED', 'Tham số thân yêu cầu sai', '`routes.py`, `routes_llm.py`'],
    ['401', 'Thiếu token / Token không hợp lệ: ...', 'Không có tiêu đề Bearer, hoặc chữ ký, hạn dùng không đúng', '`auth.current_user`'],
    ['403', 'Tài khoản này không sở hữu quán nào', 'Người dùng đăng nhập nhưng không có bản ghi `restaurants.owner_id`', '`auth.current_restaurant`'],
    ['404', 'Không có hành động này', '`action_id` không tồn tại hoặc thuộc quán khác', '`routes.decide`'],
    ['429', 'AI request quota exceeded (kèm `Retry-After: 60`)', 'Vượt 5 lượt/phút/người dùng hoặc 20 lượt/phút/quán', 'điểm cuối cũ'],
    ['502', 'Nhà cung cấp LLM tạm thời lỗi / AI provider returned an invalid analysis', 'LLM lỗi mạng, HTTP lỗi, hoặc phản hồi sai định dạng', '`routes_llm.py`, `main.py`'],
    ['503', 'Chức năng LLM chưa bật... / AI service is temporarily unavailable', 'Thiếu khóa LLM; ngoại lệ không bắt được (middleware `trace_requests` đổi thành 503)', '`routes_llm.py`, `main.py`'],
    ['504', 'AI analysis exceeded its time budget', 'Điểm cuối cũ quá 25 giây', '`main.py`'],
  ], [0.8, 5.4, 4.4, 2.2], { size: 20 }));
  o.push(P('Điều đáng nói ở ' + tref('b-t-loi') + ' là mã 503: middleware `trace_requests` bắt mọi ngoại lệ chưa xử lý (ví dụ cơ sở dữ liệu mất kết nối giữa lúc `forecast.predict` đang chạy) và đổi thành 503 với thông điệp chung, nhằm không để lộ chi tiết nội bộ như tên bảng hay câu SQL ra phía khách; nguyên nhân thật chỉ ghi vào nhật ký kèm `X-Trace-Id`.'));

  o.push(H3('Phân quyền'));
  o.push(P(tref('b-t-quyen') + ' gom quyền truy cập theo nhóm điểm cuối. Hệ thống không có vai trò "quản trị Advisor" riêng: ngoài hai điểm cuối công khai (`/health`, `/ready`, `/status`), mọi điểm cuối Advisor đều chỉ phục vụ chủ quán đối với quán của chính họ.'));
  o.push(...table('b-t-quyen', 'Ma trận phân quyền theo nhóm điểm cuối', ['Nhóm điểm cuối', 'Chưa đăng nhập', 'Chủ quán (quán của mình)', 'Chủ quán (quán khác)', 'ADMIN'], [
    ['Phân tích Advisor (`/advisor/*` trừ `/status`)', '401', 'Được', 'Không áp dụng: quán không nhận từ yêu cầu', 'Không có quyền riêng (cần sở hữu quán)'],
    ['`/advisor/status`, `/health`, `/ready`', 'Được', 'Được', 'Được', 'Được'],
    ['Vận hành quán (`/restaurants/my/*`)', 'Bị cổng hoặc dịch vụ từ chối', 'Được', 'Không áp dụng: quán lấy từ token', 'Theo cấu hình dịch vụ nhà hàng (chưa kiểm thử)'],
    ['`/restaurants/{id}/insights`', '401', 'Được', '403', 'Được'],
    ['`/models`', '401', '403', '403', 'Được'],
  ], [4.0, 2.0, 2.4, 2.4, 2.4], { size: 20 }));
  return o;
}

// ---------------------------------------------------------------- 4. GIAO DIỆN
function giaoDien() {
  const o = [];
  o.push(H2('Thiết kế giao diện chủ quán'));
  o.push(P('Giao diện của Advisor nằm trong ứng dụng dành cho chủ quán (`apps/restaurant`, Next.js với React Query và Tailwind), dùng chung thanh điều hướng bên trái với các chức năng đã có (đơn hàng, thực đơn, lịch sử, đánh giá, khuyến mãi, báo cáo, ví). Advisor thêm hai mục vào thanh này: **Cố vấn AI** (`/advisor`) và **Kho và vận hành** (`/inventory`). Cách đặt này chủ ý: chủ quán không phải vào một "ứng dụng AI" riêng mà gặp cố vấn ngay trong công cụ họ dùng hằng ngày.'));
  o.push(H3('Sơ đồ điều hướng'));
  o.push(P(fref('b-h-nav') + ' vẽ điều hướng từ đăng nhập đến các màn hình và vùng chức năng của Advisor. Nét đứt là các liên kết ngữ cảnh: khai nguyên liệu và định mức ở trang Kho làm thay đổi gợi ý nhập ở trang Cố vấn, và phản hồi gửi từ nháp ở Cố vấn xuất hiện ở trang Đánh giá.'));
  o.push(...figure('b-h-nav', 'Sơ đồ điều hướng màn hình liên quan đến Advisor', FIG + 'b-nav.png', { width: 15.5 }));
  o.push(P('Ở ' + fref('b-h-nav') + ', trang Cố vấn AI là một trang cuộn dọc gồm nhiều thẻ (card), không chia tab, vì mục tiêu của nó là cho chủ quán "đọc một lượt" buổi sáng: việc nên làm ở trên cùng, rồi chuẩn bị, nguyên liệu, đánh giá, thực đơn, giờ mở cửa, và cuối cùng là ô hỏi cố vấn. Trang Kho và vận hành thì ngược lại: đây là trang nhập liệu nên chia sáu tab (tồn kho, nguyên liệu theo món, giá vốn, giờ mở cửa, ca làm, ngày nghỉ).'));

  o.push(H3('Danh sách màn hình và vùng chức năng'));
  o.push(P(tref('b-t-manhinh') + ' liệt kê từng vùng chức năng, điểm cuối API nó gọi (qua `advisorApi` và `opsApi` trong `packages/api`) và nhóm yêu cầu phục vụ.'));
  o.push(...table('b-t-manhinh', 'Màn hình, vùng chức năng và điểm cuối API tương ứng', ['Màn hình', 'Vùng / tab', 'Nội dung', 'API', 'Nhóm'], [
    ['Cố vấn AI (`/advisor`)', 'Đầu trang', 'Tên quán, ngày, câu tóm tắt, ghi chú thời tiết, nút "Phân tích lại" (gọi lại với `refresh=true`).', 'GET /briefing', 'N8'],
    ['', 'Việc nên làm', 'Thẻ hành động có nhãn nhóm (Đánh giá, Kho, Nhập hàng, Giá, Giờ mở cửa, Thực đơn), chi tiết có số liệu, danh sách gợi ý, mục "cần kiểm tra"; hai nút "Đã áp dụng" và "Bỏ qua".', 'GET /briefing, GET /actions?status=PROPOSED, POST /actions/{id}/decision', 'N8, N3, N4, N5, N6, N7'],
    ['', 'Chuẩn bị hôm nay (khoảng 80%)', 'Bảng món: dự báo q50 kèm khoảng q10 đến q90, số nên chuẩn bị, mức hiện tại; chú thích cách tính "hiện tại" (trung bình 7 ngày nhân 1,1).', 'GET /briefing (trường `prep`)', 'N1, N2'],
    ['', 'Nguyên liệu cần đặt', 'Nguyên liệu cần đặt hoặc khẩn cấp: tồn, số ngày còn đủ, số lượng đặt, tiền ước tính.', 'GET /briefing (trường `purchasing`)', 'N3'],
    ['', 'Đánh giá của khách', 'Tóm tắt 28 ngày (số đánh giá, điểm trung bình), cảnh báo vấn đề đang tăng, nháp phản hồi chờ duyệt kèm nút "Gửi phản hồi", "Sửa" và cảnh báo nếu nháp có lời hứa bồi thường.', 'GET /briefing (trường `reviews`)', 'N4'],
    ['', 'Thực đơn', 'Phân loại Star, Plowhorse, Puzzle, Dog kèm lãi gộp một phần; combo gợi ý và độ nâng.', 'GET /briefing (trường `menu`, `combos`)', 'N6'],
    ['', 'Giờ mở cửa', 'Khung đóng cửa có nhu cầu bị bỏ lỡ, khung giờ lãi gộp không đủ trả ca, ghi chú giả định.', 'GET /briefing (trường `hours`)', 'N7'],
    ['', 'Hỏi cố vấn', 'Ô nhập câu hỏi, luồng hỏi đáp, dòng nguồn dữ liệu dưới mỗi câu trả lời.', 'POST /chat', 'N8'],
    ['', 'Chân trang', 'Các ghi chú về dữ liệu mô phỏng và giới hạn của bộ trích xuất đánh giá.', 'GET /briefing (trường `data_notes`)', 'N8'],
    ['Kho và vận hành (`/inventory`)', 'Tồn kho nguyên liệu', 'Bảng nguyên liệu: tồn hệ thống, đơn giá, hạn dùng; ô số lượng và nút Nhập, Kiểm kê, Hủy.', 'GET /inventory/ingredients, GET /inventory/stock, POST /inventory/receipts, /stocktakes, /waste', 'N3'],
    ['', 'Nguyên liệu theo món', 'Danh sách món (nhãn "chưa khai" nếu chưa có định mức) và bộ soạn định mức: chọn nguyên liệu, lượng, hao hụt %, thêm nguyên liệu mới; hiện giá nguyên liệu một phần và số phần còn đủ tồn.', 'GET /dish-ops, GET /inventory/bom, PUT /inventory/bom/{dishId}, POST /inventory/ingredients', 'N3'],
    ['', 'Giá vốn món', 'Bảng giá bán, giá vốn (sửa trực tiếp khi rời ô), lãi gộp %, độ dễ hỏng.', 'GET /dish-ops, PUT /dish-ops/{dishId}', 'N2, N5'],
    ['', 'Giờ mở cửa', 'Mỗi thứ một dòng giờ mở và giờ đóng (giờ đóng nhỏ hơn giờ mở là qua nửa đêm), nút lưu.', 'GET, PUT /opening-hours', 'N7'],
    ['', 'Ca làm', 'Danh sách ca: thứ, giờ, vị trí (Bếp, Đóng gói, Thu ngân), số người, lương giờ; thêm, xóa, lưu.', 'GET, PUT /shifts', 'N7'],
    ['', 'Ngày nghỉ', 'Thêm và xóa ngày nghỉ kèm lý do.', 'GET, POST /closures, DELETE /closures/{id}', 'N7'],
  ], [2.2, 2.4, 5.0, 3.6, 1.6], { size: 18 }));
  o.push(P('Từ ' + tref('b-t-manhinh') + ' có thể thấy giao diện chưa phủ hết chức năng của API: phân tích độ co giãn giá (N5) chỉ xuất hiện dưới dạng các hành động "Giảm giá..." trong thẻ Việc nên làm chứ chưa có màn hình riêng cho bảng độ co giãn; trích xuất đánh giá bằng LLM (một phần của N9) mới dùng được qua API. Đây là phần việc còn lại và được ghi vào ma trận truy vết như một khoảng trống, không giấu đi.'));

  o.push(H3('Hình ảnh các màn hình'));
  o.push(P('Các ảnh dưới đây chụp giao diện thật với dữ liệu mô phỏng của quán "Gà Rán Giòn Tan" vào ngày trình diễn 09/12/2026. Các ảnh trang Cố vấn AI được chụp lại sau khi sửa cách tính số phần và tiền công theo giờ: giao diện là bản đang dùng, số liệu và câu trả lời là kết quả thật của dịch vụ AI (gọi thẳng các hàm của dịch vụ), riêng bước đăng nhập và cổng API được giả lập để khỏi chạy toàn bộ hệ thống. ' + fref('b-h-scr-adv1') + ' là nửa trên của trang Cố vấn AI.'));
  o.push(...figure('b-h-scr-adv1', 'Trang Cố vấn AI: phần đầu và danh sách việc nên làm', FIG + 'b-man-hinh-advisor-1.png', { width: 13.5 }));
  o.push(P('Trong ' + fref('b-h-scr-adv1') + ', hành động ưu tiên cao nhất là "Hao hụt bất thường: Đùi gà", với bằng chứng ghi ngay trong câu: kiểm kê hai tuần gần nhất thấp hơn tồn lý thuyết khoảng 11% lượng tiêu hao, trước đó thường chỉ 3%; ba gợi ý kiểm tra đi kèm. Các hành động đặt hàng nêu rõ tồn, số ngày còn đủ, thời gian giao, giờ chốt đơn và số lượng gợi ý. Thiết kế "có bằng chứng ngay trên thẻ" là chủ đích: chủ quán cần đủ lý do để tin hoặc bác bỏ gợi ý trước khi bấm. ' + fref('b-h-scr-adv2') + ' là nửa dưới.'));
  o.push(...figure('b-h-scr-adv2', 'Trang Cố vấn AI: chuẩn bị, nguyên liệu, đánh giá, thực đơn, giờ mở cửa và hỏi cố vấn', FIG + 'b-man-hinh-advisor-2.png', { width: 11.2 }));
  o.push(P('Ở ' + fref('b-h-scr-adv2') + ', bảng "Chuẩn bị hôm nay" đặt số nên chuẩn bị cạnh mức hiện tại để chủ quán so; dấu "—" ở nước ngọt lon là món đóng sẵn không cần chuẩn bị trước. Các nháp phản hồi hiện giọng "thân thiện" suy ra từ phản hồi cũ của quán. Ảnh này cũng cho thấy một hạn chế của dữ liệu mô phỏng: nội dung đánh giá do mẫu câu sinh ra nên có câu lặp kiểu "nói chung là ...". ' + fref('b-h-scr-ton') + ' là trang Kho và vận hành ở tab tồn kho.'));
  o.push(...figure('b-h-scr-ton', 'Trang Kho và vận hành: tab tồn kho nguyên liệu', FIG + 'b-man-hinh-ton-kho.png', { width: 14 }));
  o.push(P('Tab tồn kho trong ' + fref('b-h-scr-ton') + ' cho chủ quán ba thao tác bằng một ô số lượng và ba nút: Nhập (cộng tồn), Kiểm kê (đặt lại tồn bằng số đếm) và Hủy (trừ tồn). Dòng chú thích nhắc rằng hệ thống tự trừ nguyên liệu theo định mức khi đơn giao xong, tức là chủ quán không phải ghi tiêu hao bằng tay. ' + fref('b-h-scr-bom') + ' là màn khai định mức.'));
  o.push(...figure('b-h-scr-bom', 'Tab Nguyên liệu theo món: soạn định mức cho món Gà sốt cay', FIG + 'b-man-hinh-dinh-muc.png', { width: 14 }));
  o.push(P('Màn ở ' + fref('b-h-scr-bom') + ' giải quyết nút thắt dữ liệu lớn nhất của phần nguyên liệu: định mức do chủ quán khai. Thiết kế cố ý chỉ đòi "nguyên liệu chính, đắt hoặc dễ hỏng" để giảm công khai báo, hiện ngay giá nguyên liệu một phần (18.087 đồng) kèm liên kết "dùng làm giá vốn", và báo tồn hiện tại đủ làm bao nhiêu phần. Nhãn "chưa khai" màu cam ở danh sách bên trái nhắc những món chưa có định mức, vì với các món đó Advisor không thể gợi ý nhập. ' + fref('b-h-scr-ca') + ' là tab Ca làm.'));
  o.push(...figure('b-h-scr-ca', 'Tab Ca làm: khai ca và lương giờ để Advisor tính chi phí nhân công theo giờ', FIG + 'b-man-hinh-ca-lam.png', { width: 13.5 }));
  o.push(P('Tab Ca làm ở ' + fref('b-h-scr-ca') + ' chỉ có ý nghĩa với bài toán giờ mở cửa: chi phí nhân công theo giờ (số người nhân lương giờ, lấy trung bình mỗi ngày) được so với lãi gộp của từng khung giờ để tìm giờ "mở mà lỗ". Dòng chú thích dưới nút Lưu giải thích mục đích này cho người dùng, tránh cảm giác phải khai thêm một việc vô nghĩa.'));

  o.push(H3('Nguyên tắc thiết kế giao diện'));
  o.push(...bullets([
    '**Bằng chứng trước, kết luận sau.** Mỗi hành động ghi con số và khoảng thời gian làm căn cứ ngay trên thẻ; khoảng dự báo hiển thị cùng giá trị trung vị chứ không chỉ một con số.',
    '**Người quyết định.** Chỉ có nút "Đã áp dụng" và "Bỏ qua"; hệ thống không tự thực hiện. Sau khi bấm, thẻ chuyển thành "Đã xử lý".',
    '**Trung thực về dữ liệu.** Chân trang luôn nêu rằng dữ liệu là mô phỏng và bộ trích xuất đánh giá là từ điển; khi chưa có đủ dữ liệu, giao diện nói "chưa có" thay vì hiện số đoán.',
    '**Giảm công khai báo.** Định mức chỉ cần nguyên liệu chính; giá vốn có thể lấy từ định mức; nhập kho, kiểm kê, hủy dùng chung một ô số.',
    '**Trạng thái rõ ràng.** Có thông báo đang phân tích, lỗi kèm hướng dẫn kiểm tra dịch vụ AI, và trạng thái trống ("Hôm nay chưa có việc nào cần chú ý").',
  ]));
  return o;
}

// ---------------------------------------------------------------- 5. TRUY VẾT
function truyVet() {
  const o = [];
  o.push(H2('Ma trận truy vết'));
  o.push(P('Ma trận truy vết nối từng nhóm yêu cầu với use case, điểm cuối API, bảng dữ liệu, màn hình và kiểm thử, để kiểm tra được hai chiều: yêu cầu nào đã có hiện thực và kiểm chứng, và mỗi phần mã thuộc yêu cầu nào. Ma trận dùng mã nhóm N1 đến N9 đã quy ước ở phần kiến trúc.'));
  o.push(P(tref('b-t-fruc') + ' nối mỗi nhóm với mã yêu cầu ở mục 10.1 và mã use case ở mục 10.4. Bốn yêu cầu FR-39 đến FR-42 (sự kiện đơn, sự kiện tồn món, dữ liệu mô phỏng, lịch sự kiện) và các use case UC-22, UC-23, UC-24, UC-26 là phần nền dùng chung nên không xếp vào nhóm nào.'));
  o.push(...table('b-t-fruc', 'Nhóm chức năng, yêu cầu và use case tương ứng', ['Nhóm', 'Nội dung', 'Yêu cầu', 'Use case'], [
    ['N1', 'Dự báo số phần bán theo món, kèm khoảng dao động 10/50/90', 'FR-09 đến FR-11, FR-13, FR-14', 'UC-03, UC-04'],
    ['N2', 'Đề xuất số phần nên chuẩn bị (newsvendor)', 'FR-12, FR-21', 'UC-03, UC-20'],
    ['N3', 'Quản lý nguyên liệu, định mức, nhập, kiểm kê, hủy; gợi ý nhập hàng; cảnh báo hao hụt', 'FR-15 đến FR-20, FR-22', 'UC-05 đến UC-10, UC-21'],
    ['N4', 'Phân tích đánh giá: 13 mã vấn đề, cảnh báo xu hướng, nháp phản hồi', 'FR-23 đến FR-27', 'UC-11, UC-12, UC-25'],
    ['N5', 'Độ co giãn giá và đề xuất khuyến mãi', 'FR-30, FR-31, FR-36', 'UC-14'],
    ['N6', 'Ma trận thực đơn và combo', 'FR-29, FR-32, FR-33', 'UC-15'],
    ['N7', 'Phân tích giờ mở cửa; khai giờ, ca, ngày nghỉ', 'FR-34, FR-35', 'UC-16, UC-17'],
    ['N8', 'Bản tin, hành động đề xuất có vết quyết định, hỏi đáp theo quy tắc', 'FR-01 đến FR-08, FR-37', 'UC-01, UC-02, UC-18'],
    ['N9', 'Hỏi đáp bằng LLM đa tác tử có phản biện; trích xuất đánh giá bằng LLM', 'FR-28, FR-38', 'UC-13, UC-19'],
  ], [1.0, 5.6, 3.2, 2.6], { size: 20 }));
  o.push(P(tref('b-t-tv1') + ' là phần chính của ma trận: với mỗi nhóm yêu cầu, điểm cuối API và màn hình hiện thực nó.'));
  o.push(...table('b-t-tv1', 'Ma trận truy vết: yêu cầu, use case, điểm cuối API và màn hình', ['Nhóm', 'UC', 'Điểm cuối API', 'Màn hình / vùng'], [
    ['N1', 'UC-03, UC-04', 'GET /advisor/forecast; GET /advisor/forecast/evaluation', 'Cố vấn AI > Chuẩn bị hôm nay (cột Dự báo)'],
    ['N2', 'UC-03, UC-20', 'GET /advisor/forecast (`recommended_qty`); GET /advisor/briefing (`prep`); PUT /restaurants/my/dish-ops/{dishId} (giá vốn)', 'Cố vấn AI > Chuẩn bị hôm nay; Kho và vận hành > Giá vốn món'],
    ['N3', 'UC-05 đến UC-10, UC-21', 'GET /advisor/inventory/plan; GET /advisor/inventory/variance; các điểm cuối `/restaurants/my/inventory/*` (suppliers, ingredients, bom, stock, receipts, stocktakes, waste, variance)', 'Cố vấn AI > Nguyên liệu cần đặt, Việc nên làm; Kho và vận hành > Tồn kho, Nguyên liệu theo món'],
    ['N4', 'UC-11, UC-12, UC-25', 'GET /advisor/reviews/summary; GET /advisor/reviews/drafts; (POST /advisor/reviews/extract-llm cho phần LLM)', 'Cố vấn AI > Đánh giá của khách; Việc nên làm (nhóm Đánh giá)'],
    ['N5', 'UC-14', 'GET /advisor/pricing/elasticity; GET /advisor/pricing/ideas', 'Cố vấn AI > Việc nên làm (nhóm Giá); chưa có màn bảng độ co giãn'],
    ['N6', 'UC-15', 'GET /advisor/menu', 'Cố vấn AI > Thực đơn'],
    ['N7', 'UC-16, UC-17', 'GET /advisor/hours; GET, PUT /restaurants/my/opening-hours; GET, PUT /restaurants/my/shifts; GET, POST, DELETE /restaurants/my/closures', 'Cố vấn AI > Giờ mở cửa; Kho và vận hành > Giờ mở cửa, Ca làm, Ngày nghỉ'],
    ['N8', 'UC-01, UC-02, UC-18', 'GET /advisor/briefing; GET /advisor/actions; POST /advisor/actions/{id}/decision; POST /advisor/chat; GET /advisor/status', 'Cố vấn AI (toàn trang), Hỏi cố vấn'],
    ['N9', 'UC-13, UC-19', 'POST /advisor/chat/llm; GET /advisor/status (biết có khóa hay không); POST /advisor/reviews/extract-llm', 'Hỏi cố vấn, chế độ “Hỏi AI” và “Phân tích sâu”; trích xuất đánh giá chỉ có API'],
  ], [1.0, 1.9, 5.9, 3.6], { size: 20 }));
  o.push(P('Hàng N5 trong ' + tref('b-t-tv1') + ' là khoảng trống rõ nhất giữa API và giao diện, sau đó là phần trích xuất của N9. Nhóm không ghi "đã xong" cho hai chức năng này ở mức người dùng cuối, dù API đã chạy. ' + tref('b-t-tv2') + ' tiếp tục với bảng dữ liệu mỗi nhóm yêu cầu đọc hoặc ghi.'));
  o.push(...table('b-t-tv2', 'Ma trận truy vết: yêu cầu và bảng dữ liệu', ['Nhóm', 'Bảng đọc', 'Bảng ghi'], [
    ['N1', '`orders`, `order_items`, `dishes`, `dish_stock_snapshot`, `vouchers`, `voucher_restaurant`, `event` (nếu có)', '`model_metric` (khi đo)'],
    ['N2', 'như N1, thêm `dishes.cost_price`, `salvage_rate`, `perishability`', 'không (giá vốn do chủ quán sửa qua PUT /restaurants/my/dish-ops)'],
    ['N3', '`ingredients`, `suppliers`, `ingredient_stock`, `dish_ingredients`, `stock_transactions`', '`ingredients`, `suppliers`, `dish_ingredients`, `ingredient_stock`, `stock_transactions` (qua API Java và Kafka)'],
    ['N4', '`reviews`, `dishes` (để loại tên món khỏi câu)', 'không'],
    ['N5', '`orders`, `order_items`, `dishes`, `vouchers`, `voucher_restaurant`', 'không'],
    ['N6', '`order_items`, `orders`, `dishes`', 'không'],
    ['N7', '`browse_hourly`, `orders`, `dishes`, `staff_shifts`, `opening_hours`, `restaurant_closures`', '`opening_hours`, `staff_shifts`, `restaurant_closures` (qua API Java)'],
    ['N8', 'tất cả bảng của N1 đến N7; `action_audit`', '`advisor_report`, `action_audit`'],
    ['N9', 'công cụ chỉ đọc gọi lại N1 đến N7; `reviews` (trích xuất)', 'không (không lưu kết quả LLM)'],
  ], [1.0, 6.0, 5.4], { size: 20 }));
  o.push(P('Từ ' + tref('b-t-tv2') + ' có hai nhận xét thiết kế. Một là chỉ N3 và N7 có bảng do người dùng nhập; mọi nhóm phân tích khác thuần đọc, nên rủi ro làm hỏng dữ liệu nghiệp vụ từ phía Advisor rất thấp. Hai là N9 không ghi gì, nghĩa là kết quả LLM hiện không được lưu để kiểm toán; ngoài nhật ký `llm_call` ở mức INFO (thẻ bước, số token, độ trễ, chi phí) chưa có bảng lưu câu hỏi và vết đa tác tử, một điểm có thể bổ sung nếu đưa vào dùng thật.'));
  o.push(P(tref('b-t-tv3') + ' đối chiếu yêu cầu với kiểm thử. Cột "Kiểm thử tự động" chỉ liệt kê tên bài kiểm thử có thật trong `eatzy-ai-service/tests`; cột "Cách kiểm chứng khác" ghi bằng chứng không phải kiểm thử đơn vị. Chỗ nào chưa có thì ghi "chưa có".'));
  o.push(...table('b-t-tv3', 'Ma trận truy vết: yêu cầu và kiểm thử', ['Nhóm', 'Kiểm thử tự động (tên thật)', 'Cách kiểm chứng khác'], [
    ['N1', 'Chưa có kiểm thử đơn vị riêng.', 'Đo ngoài mẫu: `eval/run_eval.py` (WAPE, pinball, độ phủ 80%), `eval/run_weather_ablation.py`; kết quả trong `eval/results.json`, `eval/weather_ablation.json`.'],
    ['N2', '`Newsvendor.test_ti_le_toi_han`, `test_lai_cao_thi_chuan_bi_nhieu_hon_trung_vi`, `test_ban_lo_khong_chia_cho_khong`', 'Đo trong `eval/run_eval.py` (so sánh lãi với chính sách chuẩn, mục 14.4).'],
    ['N3', 'Bốn kiểm thử của `test_shrinkage_cusum.py` (chuỗi ổn định thì không báo, hao hụt tăng thì báo ngay kỳ đầu, dịch chuyển nhỏ dưới ngưỡng thực tế thì không báo, chưa đủ kỳ khởi động thì không báo); `Purchasing.test_dat_theo_goi_va_du_muc_tieu`, `test_dat_khong_duoi_muc_toi_thieu`, `test_du_hang_thi_khong_dat_va_bao_ton_du`. Trừ kho ở Java: `OrderStatusStockListenerTest` (7 bài).', 'Kiểm thử toàn tuyến ngày 24/12/2026: một đơn đặt qua API đi đến DELIVERED và kho trừ đúng định mức ở cả 6 nguyên liệu (mục 12.7); đo phát hiện hao hụt (S9) trong `eval/run_eval.py`.'],
    ['N4', '`AnalyzeText.test_dat_mon_khong_phai_gia_dat`, `test_gia_dat`, `test_phu_dinh`, `test_ten_mon_khong_phai_loi_che`, `test_sot_do`; với LLM: `ExtractTests.test_dung_13_ma`, `test_dau_ra_hop_le`, `test_bo_van_de_khong_co_bang_chung`, `test_ma_la_roi_ve_tu_dien`, `test_json_hong_va_loi_mang_roi_ve_tu_dien`, `test_thieu_id`, `test_het_han_muc_dung_goi`, `test_chong_chen_lenh_trong_review`, `test_few_shot_them_vi_du`', 'Đo độ chính xác trích vấn đề trên bộ nhãn trong `eval/labeling` (kết quả ở `eval/results.json`).'],
    ['N5', '`PromoIdeas`: năm kiểm thử (cầu co giãn mạnh thì đề xuất và không lỗ ở trường hợp xấu; cầu ít co giãn, khoảng tin cậy rộng, chưa đủ dữ liệu hoặc nhu cầu đang cao thì không giảm giá)', 'Đo độ co giãn so với đáp án ẩn trong `eval/run_eval.py`.'],
    ['N6', '`Combos.test_chi_goi_y_cap_that_su_di_cung_nhau`, `Combos.test_bo_cap_lift_thap`', '—'],
    ['N7', 'Chưa có.', 'Đo bằng hai kịch bản có đáp án ẩn S12 và S13 (mục 14.15); quan sát giao diện.'],
    ['N8', 'Cách ly: `TenantIsolation.test_thieu_token`, `test_quan_lay_theo_chu_so_huu_trong_token`, `test_khong_so_huu_quan`. Lời bản tin: `Narrate`, bốn kiểm thử (không khóa, lời đúng số, lời bịa số, LLM lỗi). Chưa có kiểm thử riêng cho `chat`, `decide`.', 'Kiểm thử trên trình duyệt ngày 10/12/2026 (khai nguyên liệu, ca làm, ngày nghỉ, hỏi đáp, bỏ qua đề xuất).'],
    ['N9', '`GeminiClientTests` (thành công, thử lại, không thử lại khi lỗi khóa, hết lần thử lại, phản hồi hỏng, hạn mức, thiếu khóa); `CriticTests` (số khớp định dạng Việt, số sai, phần trăm, số trong câu hỏi và ngày, không công cụ thì mọi số sai, trích dẫn sai, đánh số đầu dòng, redact); `AgentTests` (đa tác tử dùng công cụ và đúng số, phản biện sửa số sai, phản biện lược bỏ, không phản biện giữ số sai, chuyên gia không dùng công cụ người khác, lựa chọn hỏng rơi về từ khóa, LLM hỏng rơi về quy tắc, công cụ tuân thủ tham số); `RouteTests` (503 khi không khóa, cần JWT, chat llm, kiểm đầu vào, extract chỉ đọc review của quán mình, lỗi nhà cung cấp thành 502)', 'Kiểm thử tự động dùng `FakeClient`, không gọi mạng. Đo với Gemini thật bằng `eval/run_llm_eval.py` (400 đánh giá, 36 câu hỏi), kết quả ở mục 14.9 và 14.10.'],
    ['Ngang (hạn mức, độ bền)', '`InsightsTests` (từ chối khi ẩn danh, quyền theo vai trò, kết quả có cấu trúc và có giới hạn, hạn mức dùng chung chặn trước lời gọi trả phí, lược đồ sai không trả như hợp lệ, không gọi LLM khi không có đánh giá, đầu vào có giới hạn, từ chối khi đầy tải, tách sống và sẵn sàng, lỗi không lộ bí mật); `SharedQuotaTests` (hạn mức người dùng và quán dùng chung nguyên tử giữa hai bản sao)', '—'],
  ], [1.4, 7.0, 4.0], { size: 18 }));
  o.push(P('Kết luận từ ' + tref('b-t-tv3') + ' cần được đọc thẳng thắn: phần có kiểm thử tự động dày nhất là LLM (N9) và cách ly dữ liệu. Các hàm phân tích thuần (newsvendor, CUSUM, gợi ý nhập, khuyến mãi, tiền công theo giờ) đã có kiểm thử đơn vị; mô hình dự báo (N1), phần ước lượng nhu cầu bỏ lỡ (N7) và ước lượng độ co giãn thì mới chỉ có kịch bản đo ngoài mẫu trên dữ liệu mô phỏng. Hai nhóm kiểm chứng này khác tính chất: kiểm thử đơn vị bảo vệ khỏi hồi quy khi sửa mã, còn kịch bản đo cho biết chất lượng ước lượng; chưa nhóm nào thay được nhóm kia.'));
  o.push(P('**Tổng kết chương.** Về kiến trúc, Advisor là một mô-đun Python trong dịch vụ AI sẵn có, đọc chéo cơ sở dữ liệu của các dịch vụ khác và ghi kết quả vào lược đồ riêng; phần nhập liệu nghiệp vụ (nguyên liệu, kho, giờ, ca) nằm ở dịch vụ nhà hàng và nhận sự kiện đơn hàng qua Kafka. Về dữ liệu, có 7 bảng của Advisor trong `eatzy_ai_db` (3 bảng kết quả, 4 bảng hành vi), 8 bảng vận hành mới và 9 cột mới của `dishes`. Về API, 17 điểm cuối Advisor, 4 điểm cuối cũ và 20 điểm cuối vận hành. Những điểm chưa hoàn tất, theo đúng hiện trạng mã, là: tiến trình lập lịch và nghe Kafka phía AI, hạn mức theo người dùng cho các điểm cuối Advisor, giao diện cho bảng độ co giãn giá, và kiểm thử đơn vị cho mô hình dự báo và phần giờ mở cửa.'));
  return o;
}

function ch10b() {
  return [...kienTruc(), ...duLieu(), ...api(), ...giaoDien(), ...truyVet()];
}
module.exports = { ch10b, kienTruc, duLieu, api, giaoDien, truyVet };
