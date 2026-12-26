# Những thay đổi ở chương 1–6 và phần nền của chương 15

Tệp này ghi lại từng chỗ đã sửa trong báo cáo: trước đây viết gì, bây giờ viết gì, và căn cứ nằm ở đâu trong mã nguồn. Đường dẫn không ghi rõ kho thì thuộc `eatzy_microservices`; tên tệp Java viết gọn, tìm theo tên là ra.

Từ bản này, chương 1–6 không còn lấy từ tệp Word của Đồ án 1 nữa. Nội dung nằm trong `content/n1.js` đến `content/n6.js`, phần nền của chương 15 nằm trong `content/n15.js`, sơ đồ nằm trong `diagrams/n-*.mmd` và `diagrams/uc-specs.js`. Muốn sửa thì sửa các tệp đó rồi dựng lại.

## 1. Bảng đối chiếu nội dung

| Chỗ sửa | Bản cũ viết | Bản mới viết | Căn cứ |
|---|---|---|---|
| Cơ sở dữ liệu (ch. 1, 3, 4) | PostgreSQL, mỗi dịch vụ một cơ sở dữ liệu | MariaDB 10.11, tám cơ sở dữ liệu, quản lý phiên bản bằng Flyway | `docker-compose.yml`, các tệp `db/migration/V*.sql` |
| Phiên bản công nghệ (ch. 1, 5) | Spring Boot 3.x, Java/Kotlin; Next.js 14, React 18 | Spring Boot 4.0.9, Spring Cloud 2025.1.4, Java 17; Next.js 15.5, React 19 | `build.gradle.kts`; `eatzy_frontend/apps/customer/package.json` |
| Trí tuệ nhân tạo (ch. 1, 2, 3, 6) | Đã có pipeline RAG hoàn chỉnh với ChromaDB, chạy đồng bộ ngầm từ PostgreSQL | RAG là phương án thiết kế ban đầu, chưa hiện thực. Phần có thật là API tổng hợp đánh giá bằng Gemini: tối đa 50 đánh giá, lưu tạm 300 giây, thời hạn 25 giây, giới hạn tần suất theo người và theo quán | `eatzy-ai-service/main.py` (điểm cuối ở dòng 194, thời hạn ở dòng 200); không có ChromaDB hay LangChain trong mã |
| Xác thực (ch. 1, 2, 3) | API Gateway giải mã và kiểm tra JWT | Gateway định tuyến, xử lý CORS và chặn đường dẫn có đoạn `internal`; từng dịch vụ tự kiểm JWT | `eatzy-api-gateway/…/SecurityConfig.java:37`; `SecurityConfiguration.java` của từng dịch vụ |
| Giao dịch phân tán (3.3) | Saga kiểu choreography, chỉ mô tả bằng lời | Saga điều phối tập trung, lưu bền trong cơ sở dữ liệu, có khóa chống trùng, outbox, thử lại với thời gian chờ tăng dần tới 256 giây, và trạng thái `REQUIRES_REVIEW` khi không tự giải quyết được | `OrderSagaService.java` (quanh dòng 394–421) |
| Trạng thái đơn (3.4) | Không có bảng chuyển trạng thái | Vẽ và liệt kê đúng các trạng thái và phép chuyển trong mã | `OrderStatus.java`, `OrderStateMachine.java` |
| Mẫu Strategy cho thanh toán (3.4) | `PaymentStrategyFactory` xử lý mọi thanh toán | Các lớp này còn trong mã, nhưng luồng hiện nay, kể cả phản hồi từ VNPay, đi qua `PaymentParticipantService` | `PaymentController.java:39`, `PaymentParticipantService.java:314` |
| Tài xế không trả lời trong 30 giây (2.4, 5) | Đơn tự chuyển cho tài xế khác | Máy chủ tự nhận đơn thay cho tài xế đã được gán | `OrderCleanupService.java:101` (`autoAcceptUnrespondedOrders`) |
| Tự hủy đơn (ch. 2) | Không ghi | Quá 15 phút chưa trả VNPay, 15 phút quán chưa nhận, 30 phút chưa có tài xế | `OrderCleanupService.java:28-35` |
| Tìm tài xế (1.6, 2.4) | Quét Redis GEO rồi gán | Bán kính lấy từ cấu hình, chọn tối đa 10 ứng viên có vị trí mới trong 60 giây, so quãng đường thật bằng Mapbox cho tối đa 5 người, bỏ người vừa từ chối trong 24 giờ | `OrderService.java:302` và các lớp gán tài xế |
| Hệ số cung cầu của phí giao (1.6) | Đếm đơn và tài xế trong 5 km quanh quán | Đếm chung toàn hệ thống; tối đa 2,0; tổng hệ số tối đa 2,5 | `DynamicPricingService.java:28-36, 178-179` |
| Điểm hành vi (1.6) | Không nêu mức trừ | Đánh giá 1 sao trừ 50, 2 sao trừ 10, chỉ trừ vào điểm riêng của quán | `UserScoringService.java:90-94` |
| Hoa hồng (ch. 2, 6, 15) | Quản trị viên đổi được, có hiệu lực | Tiền chia theo mức 20% của quán và 15% của tài xế. Trang cấu hình lưu khóa `*_COMMISSION_RATE`, còn dịch vụ thanh toán đọc `*_COMMISSION_PERCENT`, nên sửa trên trang chưa có tác dụng | `PaymentService.java:184-186`; `database/eatzy-demo-seed.sql:6024-6025` |
| Nạp và rút ví (ch. 2, 5) | Đã có | Điểm cuối đang khóa | `WalletTransactionController.java:29, 39` (`denyAll()`) |
| VNPay (ch. 1, 2, 6, 15) | Thanh toán đa kênh đã hoàn thiện | Đã tích hợp trong mã, chưa nghiệm thu với nhà cung cấp | `README.md`, `TIEN_DO_HOAN_THIEN.md` |
| Kịch bản kiểm thử 3 (6.3) | Mở trang `/reports/insights` | Trang này không tồn tại; viết lại theo API tổng hợp đánh giá | Tìm trong `eatzy_frontend/apps/restaurant/src` không thấy |
| **Kết quả đo tải (6.4)** | Đo với 500 người dùng ảo trong 15 phút, có độ trễ, tỷ lệ lỗi và lưu lượng "đạt chuẩn" | Bỏ các con số. Chỉ mô tả kịch bản k6 đã chuẩn bị và ngưỡng dự kiến, nói rõ chưa có kết quả được nghiệm thu | `performance/config.mjs`; `README.md:27` ghi "chưa có kết quả nghiệm thu" |
| **Bộ ngắt mạch (6.4)** | Resilience4j tại Gateway đã mở mạch trong thử nghiệm 200 yêu cầu RAG | Mã không dùng Resilience4j. Thay bằng các cơ chế có thật: thời hạn chờ, thử lại, outbox, hàng đợi sự kiện lỗi, giá trị mặc định | Tìm `resilience4j` trong toàn kho không thấy |
| Số liệu thị trường (1.1) | Trình bày như số đã xảy ra | Ghi rõ là dự báo của Euromonitor và Kantar | Tài liệu [4], [5] |
| Kết luận và hướng phát triển (ch. 15) | Nói chưa có Saga, chưa có giám sát | Saga, Prometheus, Grafana và cảnh báo đã có. Còn thiếu: Zipkin chưa bật, chưa gom nhật ký, chưa có Kubernetes | `OrderSagaService.java`; `monitoring/`; `docker-compose.yml:539` |

Hai dòng in đậm cần người dùng để ý nhất, vì bản Đồ án 1 đã trình bày chúng như kết quả đo thật. Mục 6.4 của bản mới có câu nói rõ điều này.

## 2. Nội dung bổ sung

- Yêu cầu chức năng ở chương 2 có thêm cột "Mức hiện thực", để phân biệt phần đã có, phần có một phần và phần mới là thiết kế.
- Tám use case dùng chung một mẫu bảng đặc tả, mỗi use case có sơ đồ hoạt động và sơ đồ tuần tự. Use case 2.4.6 đổi thành "Theo dõi thu nhập và lịch sử chuyến", 2.4.7 thành "Tổng hợp đánh giá bằng mô hình ngôn ngữ", và thêm 2.4.8 về duyệt hồ sơ tài xế.
- Chương 4 có bảng mô tả cột cho các bảng dữ liệu, sinh từ tệp Flyway bằng `db-schema.js`. Khi dựng, chương trình báo lỗi nếu mô tả thiếu cột so với lược đồ.
- Chương 15 có thêm bảng hạn chế của hệ thống nền.

## 3. Phần Advisor (chỉ những chỗ được giao)

- FR-29 (xu hướng khu vực): bản cũ ghi hàm chưa được nối vào điểm cuối nào. Thực tế `GET /menu` đã trả trường `area_trends` (`advisor/routes.py:84-85`), nhưng giao diện và bản tin chưa hiện. Mức hiện thực vẫn là "một phần", nên bảng đếm yêu cầu không đổi.
- Mục 8.2, 8.3, 8.4, 8.7 và chương 14: thêm câu trích dẫn cho các tài liệu mới. Phần mô hình ngôn ngữ và tác tử nằm ở mục 8.7, không phải 8.6.
- Bảng 8.1: hai dòng về nền tảng giao đồ ăn và phần mềm quản lý kho được viết lại, có nhắc trợ lý AI của Grab, Sapo và iPOS. Cột "còn thiếu" chỉ nói "nhóm chưa tìm thấy công bố về…".
- Mục 7.1: bỏ câu nói chung rằng nền tảng không hỗ trợ quán vận hành.
- Thêm 13 tài liệu tham khảo ở cuối danh sách. Thông tin thư mục và con số do phiên chính kiểm và cung cấp; tôi không tự kiểm lại.

## 4. Điều chưa kiểm chứng được

- Tôi chỉ đọc mã, không chạy hệ thống. Các mô tả luồng dựa trên mã và ảnh chụp màn hình có sẵn.
- Số phương thức kiểm thử ở chương 6 là đếm trong mã, không phải kết quả chạy lại.
- Trong ví dụ đối chiếu tiền ở chương 6, tổng 53.000đ, tài xế 15.300đ, quán 28.000đ và nền tảng 9.700đ lấy từ `TIEN_DO_HOAN_THIEN.md:21`. Cách tách 35.000đ tiền món và 18.000đ phí giao là suy ra từ tỷ lệ 80% và 85%, không đọc trực tiếp từ nhật ký.
- Chương 5 vẫn dùng ảnh chụp màn hình của Đồ án 1. Tôi viết lại mô tả theo ảnh, chưa chụp lại giao diện hiện tại.

## 5. Bảng số cũ → số mới (cho slide và lời thoại)

So bản 375 trang (commit 8be8541) với bản mới, bằng cách đọc chú thích trong hai tệp Word:

- **Mục 7.1 đến 15.3:** số mục và tên mục không đổi.
- **Hình ở chương 7–15:** không đổi số nào.
- **Bảng ở chương 7–14:** không đổi số nào. Riêng Bảng 14.3 đổi tên, do phiên chính cập nhật kết quả CH2 (từ 14 ngày thành 42 ngày).
- **Bảng 15.1 "Công việc tiếp theo cho Advisor" → Bảng 15.2.** Bảng 15.1 nay là "Hạn chế còn tồn tại của hệ thống nền".
- **Tài liệu [1] đến [34]:** không đổi.
- **Số trang đã đổi**, vì chương 1–6 dài ngắn khác trước. Nếu slide ghi số trang thì phải xem lại theo mục lục mới.

Tài liệu mới (số trong báo cáo; trong `content/` viết số nhỏ hơn 10 đơn vị):

| Số | Tài liệu | Trích ở |
|---|---|---|
| [35] | Momentum Works, “Food Delivery Platforms in Southeast Asia 6.0,” 01/2026; số liệu Việt Nam dẫn theo The Investor, 29/01/… | Mục 7.1 |
| [36] | iPOS.vn và Nestlé Professional, “Báo cáo thị trường Kinh doanh Ẩm thực tại Việt Nam năm 2025,” thông cáo báo chí, 08/04/… | Mục 7.1 |
| [37] | United Nations Environment Programme, Food Waste Index Report 2024, UNEP, 2024. | Mục 7.1 |
| [38] | M. Luca, “Reviews, Reputation, and Revenue: The Case of Yelp.com,” Harvard Business School Working Paper 12-016, 2011 (s… | Mục 7.1 |
| [39] | M. Rodrigues, V. Miguéis, S. Freitas and T. Machado, “Machine learning models for short-term demand forecasting in food … | Mục 8.2.2 |
| [40] | D. Liu, W. Wang and Y. Zhao, “Effect of weather on online food ordering,” Kybernetes, vol. 51, no. 1, pp. 165–209, 2022. | Mục 8.2.2 |
| [41] | S. Makridakis, E. Spiliotis and V. Assimakopoulos, “M5 accuracy competition: Results, findings, and conclusions,” Intern… | Mục 8.2.2 |
| [42] | J. Huber, S. Müller, M. Fleischmann and H. Stuckenschmidt, “A data-driven newsvendor problem: From data to decision,” Eu… | Mục 8.3.1 |
| [43] | D. V. Thin, V. D. Nguyen, K. V. Nguyen and N. L.-T. Nguyen, “A transformation method for aspect-based sentiment analysis… | Mục 8.4 |
| [44] | J. Huang et al., “Large Language Models Cannot Self-Correct Reasoning Yet,” International Conference on Learning Represe… | Mục 8.7 |
| [45] | M. Cemri et al., “Why Do Multi-Agent LLM Systems Fail?,” arXiv:2503.13657, 2025. | Mục 8.7 |
| [46] | L. Zheng et al., “Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena,” NeurIPS 2023 Datasets and Benchmarks Track, a… | Chương 14 |
| [47] | Grab, “Grab deploys agentic AI to empower merchants and driver partners,” 08/04/2025 | Bảng 8.1 |

Hình và bảng ở chương 1–6 được đánh số lại từ đầu, vì số lượng hình thay đổi:

| Hình cũ | Nay là |
|---|---|
| 1.1 | Hình 1.1 |
| 2.1–2.5 (use case) | Hình 2.1–2.8, mỗi tác nhân nhiều chức năng được tách làm hai |
| 2.6 (thực ra là bảng đặc tả) | Bảng 2.5 |
| 2.7–2.20 (hoạt động, tuần tự) | Hình 2.9–2.27 |
| 3.1–3.5 | Hình 3.1–3.13 |
| 4.1 và các "Bảng" 4.9, 4.17, 4.26, 4.38 (thực ra là hình) | Hình 4.1–4.11 |
| 5.1, 5.53 | Hình 5.1, 5.53 |
| 6.1 | Hình 6.1 và 6.2 |

## 6. Ảnh trong `figs/` được dựng lại với cùng tên tệp

Nếu slide dùng các ảnh này thì màu đã chuyển sang xám, nội dung giữ nguyên: `a-uc-tongquat`, `a-uc-nhom1`, `a-uc-nhom1b`, `a-uc-nhom2`, `a-uc-nhom3`, `a-uc-nhom4`, mười ảnh `a-seq-*`, `h-seq-bantin`, `h-seq-trukho`.

Các ảnh chương 7–14 này không thuộc yêu cầu vẽ lại nên vẫn giữ bố cục cũ. Cỡ chữ in của các sơ đồ tuần tự `a-seq-*` và `h-seq-*` đo được từ 4,7 đến 7,4 pt, nhỏ hơn mức 8 pt đang áp dụng cho chương 1–6.
