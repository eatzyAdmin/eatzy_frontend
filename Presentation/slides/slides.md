---
theme: default
title: "Eatzy Advisor: hệ hỗ trợ ra quyết định cho chủ cửa hàng"
lang: vi
colorSchema: light
aspectRatio: 16/9
canvasWidth: 980
transition: fade
comark: true
duration: 20min
timer: countdown
fonts:
  sans: Be Vietnam Pro
  mono: JetBrains Mono
  weights: '400,600,800'
layout: cover
---

<span class="chip">Đồ án 2 · Khoa Công nghệ Phần mềm · UIT</span>

<h1 style="text-wrap:balance">Eatzy Advisor: cố vấn AI cho chủ cửa hàng ăn uống</h1>

<p class="subtitle">Dự báo nhu cầu · quản lý nguyên liệu · phân tích đánh giá · giá và thực đơn</p>
<p class="muted small">Nguyễn Hoàng Hiến (23520461) · Dương Đình Hiếu (23520474) · GVHD: ThS. Đặng Việt Dũng</p>

<div class="g4" style="margin-top:1.2rem">
  <div class="stat"><b>8</b><span>nhóm chức năng cho chủ quán</span></div>
  <div class="stat"><b>15 · 96</b><span>quán · món (mô phỏng)</span></div>
  <div class="stat"><b>64.448</b><span>đơn trong 99 ngày</span></div>
  <div class="stat"><b>5.881</b><span>đánh giá có lời</span></div>
</div>

<!--
**00:00–01:30 · Mở đầu và vấn đề**

- Chào thầy cô và các bạn. Em trình bày Eatzy Advisor, phần mở rộng của hệ thống giao đồ ăn Eatzy mà nhóm đã làm ở Đồ án 1.
- Vấn đề: trang quản trị của nền tảng chỉ cho chủ quán biết điều đã xảy ra (doanh thu, số đơn, số sao). Mỗi ngày họ vẫn phải tự quyết: nấu bao nhiêu phần, nhập gì, giảm giá món nào, khách đang chê điều gì. Quyết định sai thì tốn tiền thật: nấu thừa phải đổ, nấu thiếu mất đơn.
- Đề tài biến dữ liệu nền tảng đã có thành đề xuất cụ thể, có bằng chứng, và chủ quán là người quyết định cuối cùng. Bốn con số ở dưới là quy mô dữ liệu: dữ liệu là mô phỏng, em sẽ nói rõ ở slide 4.
-->

---

<p class="buoi-3-stage">Hệ thống</p>

# Advisor gắn vào kiến trúc vi dịch vụ của Eatzy

<div class="g2" style="grid-template-columns:1.25fr 1fr;margin-top:0.4rem">
  <div>
    <img class="fig" src="/fig-arch.png" style="width:100%" />
    <p class="cap">Dữ liệu vận hành ở dịch vụ Java; bộ phân tích ở dịch vụ Python riêng (cổng 8089).</p>
  </div>
  <div class="sm">
    <div class="box" style="margin-bottom:0.6rem">
      <b>Dịch vụ Java (Spring Boot)</b>
      <ul>
        <li><b>Nhà hàng:</b> nguyên liệu, định mức, tồn, giờ mở cửa, ca làm</li>
        <li><b>Đơn hàng:</b> mốc thời gian của đơn (nhận, xong, lấy)</li>
        <li><b>Tương tác:</b> đánh giá, phản hồi của chủ quán</li>
        <li><b>Thanh toán:</b> voucher theo khung giờ</li>
      </ul>
    </div>
    <div class="box focus">
      <b>Dịch vụ AI (FastAPI)</b>
      <ul>
        <li>Tự xác thực JWT, mã quán lấy từ tài khoản đăng nhập</li>
        <li>Sự kiện đơn và tồn món đi qua Kafka theo mẫu outbox</li>
        <li>Chỉ ghi vào lược đồ riêng <code>eatzy_ai_db</code></li>
      </ul>
    </div>
  </div>
</div>

<div class="takeaway" style="margin-top:0.7rem">Nguyên tắc: <b>con số do mã tính</b>, văn bản chỉ diễn giải; mỗi quán chỉ thấy dữ liệu của mình; <b>không đề xuất nào tự chạy</b> khi chủ quán chưa đồng ý.</div>

<!--
**01:30–04:00 · Hệ thống**

- Advisor không phải hệ thống mới mà gắn vào kiến trúc vi dịch vụ đã có. Bên trái là sơ đồ: ứng dụng chủ quán gọi cổng API, cổng API chuyển sang dịch vụ AI; dịch vụ AI đọc dữ liệu từ các dịch vụ khác.
- Bốn dịch vụ Java được bổ sung dữ liệu: nhà hàng thêm nguyên liệu, định mức, giờ mở cửa, ca làm; đơn hàng thêm các mốc thời gian để đo thời gian chế biến; tương tác thêm phản hồi của chủ quán; thanh toán thêm khung giờ áp dụng của voucher.
- Điểm kỹ thuật cần nhấn: khi đơn đổi trạng thái hoặc tồn món thay đổi, sự kiện được ghi vào bảng outbox cùng giao dịch rồi mới đẩy lên Kafka, nên không mất sự kiện.
- Dịch vụ AI tự kiểm tra JWT. Mã quán không do người gọi gửi lên mà lấy từ chủ sở hữu của tài khoản, nên chủ quán này không thể xem quán khác.
- Ba nguyên tắc ở khung dưới: số liệu do mã tính; cách ly giữa các quán; con người quyết định.
- Sau khi gộp nhánh main, các thay đổi (Flyway, outbox, bảo mật) đã được đối chiếu; kiểm thử Java của thanh toán, đơn hàng và nhà hàng đều đạt (121, 740 và 203 kiểm thử).
-->

---

<p class="buoi-3-stage">Nghiệp vụ và tính năng mới</p>

# Từ câu hỏi hằng ngày của chủ quán đến tám chức năng

<div class="tbl" style="--cols: 1.6fr 1.5fr 1.4fr; margin-top:0.3rem">
  <div><span>Chủ quán hỏi</span><span>Chức năng</span><span>Cách làm</span></div>
  <div><span>Mai nấu bao nhiêu phần?</span><span>Dự báo và số phần chuẩn bị</span><span>LightGBM + newsvendor</span></div>
  <div><span>Mai nhập gì, chốt trước mấy giờ?</span><span>Kho nguyên liệu, gợi ý nhập</span><span>Định mức + order-up-to</span></div>
  <div><span>Có thất thoát không?</span><span>Đối chiếu kiểm kê</span><span>So với mức nền của chính nguyên liệu</span></div>
  <div><span>Khách đang chê gì, từ khi nào?</span><span>Phân tích đánh giá, nháp trả lời</span><span>13 mã vấn đề + kiểm định z</span></div>
  <div><span>Giảm giá món nào?</span><span>Độ co giãn giá, khuyến mãi</span><span>Hồi quy log–log, HC1</span></div>
  <div><span>Giữ hay bỏ món nào?</span><span>Ma trận thực đơn, combo</span><span>Kasavana–Smith, lift ≥ 1,2</span></div>
  <div><span>Mở hay nghỉ giờ nào?</span><span>Phân tích giờ mở cửa</span><span>Doanh thu theo giờ so với ca làm</span></div>
  <div class="focus"><span>Tóm lại hôm nay?</span><span>Bản tin và hỏi đáp</span><span>Mẫu câu có số liệu và nguồn</span></div>
</div>

<div class="g3" style="margin-top:0.7rem">
  <img class="fig" src="/crop-inventory.png" style="width:100%" />
  <img class="fig" src="/crop-recipe.png" style="width:100%" />
  <img class="fig" src="/ui-advisor.png" style="width:100%;height:7.2rem;object-fit:cover;object-position:top" />
</div>
<p class="cap" style="text-align:center">Tính năng mới trên ứng dụng chủ quán: kho nguyên liệu · định mức theo món · trang Cố vấn AI</p>

<!--
**04:00–07:00 · Nghiệp vụ và tính năng mới**

- Bảng đi từ câu hỏi thật của chủ quán đến chức năng và phương pháp. Em không đi hết từng dòng, chỉ nhấn: mỗi chức năng trả lời một quyết định tốn tiền cụ thể.
- Phần mới làm ở phía vận hành, cần có để AI có dữ liệu: chủ quán khai báo định mức nguyên liệu cho từng món; khi đơn giao xong, hệ thống tự trừ kho theo định mức; chủ quán nhập hàng, kiểm kê, hủy đồ hỏng. Ba ảnh ở dưới chụp từ hệ thống chạy trên máy: kho nguyên liệu, màn hình định mức (có tính giá nguyên liệu một phần và số phần còn làm được) và trang Cố vấn AI.
- Mỗi đề xuất có hai nút “Đã áp dụng” và “Bỏ qua”; quyết định được lưu để bản tin sau không nhắc lại điều đã bỏ qua và để đo hiệu quả.
- Lưu ý trung thực: bản tin và hỏi đáp hiện dùng mẫu câu và từ khóa, chưa dùng mô hình ngôn ngữ lớn.
-->

---

<p class="buoi-3-stage">Dữ liệu</p>

# Dữ liệu mô phỏng có “đáp án ẩn”, vì chưa có người dùng thật

<div class="g2" style="grid-template-columns:1.3fr 1fr;margin-top:0.4rem">
  <div>
    <img class="fig" src="/fig-sim.png" style="width:100%" />
    <p class="cap">Dữ liệu hệ thống (AI được đọc) tách khỏi đáp án ẩn (chỉ script chấm điểm đọc).</p>
  </div>
  <div class="sm">
    <div class="box" style="margin-bottom:0.55rem">
      <span class="tag ok">THẬT</span> thời tiết theo giờ (Open-Meteo), ngày lễ<br/>
      <span class="tag">MÔ PHỎNG</span> quán, món, giá, khách, tài xế, đơn, tồn, kho<br/>
      <span class="tag no">MÔ PHỎNG</span> văn bản đánh giá (ghép từ mẫu câu)
    </div>
    <div class="box">
      <b>Đáp án ẩn cho phép đo điều dữ liệu thật không cho đo:</b>
      <ul>
        <li>độ co giãn giá thật của từng món</li>
        <li>nhu cầu bị mất vì hết hàng</li>
        <li>sự cố cài sẵn: S1 đổ sốt, S3 nhạt, S14 mặn, S9 hao hụt đùi gà</li>
      </ul>
    </div>
  </div>
</div>

<div class="takeaway warn" style="margin-top:0.7rem"><b>Giới hạn:</b> mô hình chỉ tìm lại được quy luật đã cài. Kết quả chứng minh hệ thống <b>chạy đúng và phát hiện được điều đã biết trước</b>, không chứng minh độ chính xác ngoài đời. Cùng một khu vực (Thủ Đức) nên thời tiết gần như giống nhau giữa các quán.</div>

<!--
**07:00–09:30 · Dữ liệu**

- Nền tảng chưa có người dùng thật nên dữ liệu kinh doanh được sinh bằng bộ mô phỏng. Em nêu rõ ngay: thời tiết và ngày lễ là dữ liệu thật; quán, món, đơn, đánh giá là mô phỏng; văn bản đánh giá ghép từ mẫu câu chứ không phải người thật viết.
- Cách mô phỏng: cường độ đơn của mỗi quán ở mỗi giờ là tích của quy mô quán, thứ trong tuần, đường cong theo giờ, lịch, thời tiết, uy tín, khuyến mãi và xu hướng; số đơn lấy từ phân phối nhị thức âm để có độ phân tán như thật. Mỗi đơn chọn món theo mô hình logit, món hết hàng bị loại và phần cầu bị mất được ghi vào bảng ẩn.
- Giá trị của đáp án ẩn: ta biết chắc độ co giãn thật, biết nhu cầu bị mất, biết sự cố nào cài từ ngày nào, nên chấm điểm được hệ thống một cách khách quan.
- Quy mô: 15 quán, 96 món, 2.000 khách, 60 tài xế, 64.448 đơn, 5.881 đánh giá có lời, từ 01/09 đến 08/12/2026.
- Nhấn mạnh khung giới hạn ở cuối slide: đây là điều nhóm muốn thầy cô nhớ khi đọc các con số ở slide sau.
-->

---

<p class="buoi-3-stage">AI (1/2): vận hành</p>

# Dự báo, số phần chuẩn bị và nguyên liệu

<img class="fig" src="/fig-fc.png" style="width:100%;margin-top:0.3rem" />

<div class="g3" style="margin-top:0.6rem">
  <div class="box sm">
    <b>1 · Bù nhu cầu bị che</b>
    <p>Món hết sớm thì số bán thấp hơn nhu cầu. Bù theo doanh số theo giờ, tối đa ×3, để mô hình không học vòng lặp “bán ít → nấu ít → hết sớm”.</p>
  </div>
  <div class="box sm focus">
    <b>2 · Dự báo + newsvendor</b>
    <p>Mỗi quán một LightGBM (Poisson), phân phối nhị thức âm cho P10–P50–P90. Số phần = phân vị <b>τ = cᵤ/(cᵤ+cₒ)</b>; lãi cao thì nấu hơn mức giữa.</p>
  </div>
  <div class="box sm">
    <b>3 · Nguyên liệu</b>
    <p>Nhu cầu = số phần × định mức × (1+hao hụt). Mức cần có = tiêu hao/ngày × (giao + dự phòng + 1), làm tròn gói. Hao hụt: so kiểm kê với mức nền của chính nguyên liệu.</p>
  </div>
</div>

<div class="g4" style="margin-top:0.6rem">
  <div class="stat"><b>0,354</b><span>WAPE mô hình (mốc TB 7 ngày: 0,358)</span></div>
  <div class="stat"><b>81,6%</b><span>độ phủ khoảng P10–P90 (mục tiêu 80%)</span></div>
  <div class="stat"><b>+0,16%</b><span>lãi so với “TB 7 ngày × 1,1”</span></div>
  <div class="stat"><b>0,3323 / 0,3327</b><span>WAPE có / không thời tiết</span></div>
</div>

<!--
**09:30–13:00 · AI vận hành: dự báo, chuẩn bị, nguyên liệu**

- Luồng trên cùng đi từ trái sang phải: đơn đã giao, bù nhu cầu bị che, đặc trưng (thứ, lễ, mưa, giá, trung bình 7 ngày), LightGBM Poisson mỗi quán một mô hình, phân phối nhị thức âm cho khoảng dự báo, rồi newsvendor.
- Bước 1: nếu món hết hàng lúc 18 giờ thì số bán không phản ánh nhu cầu cả ngày. Em bù phần giờ còn lại theo tỷ trọng doanh số theo giờ, giới hạn ba lần.
- Bước 2: newsvendor. Thiếu một phần mất lãi gộp cᵤ; thừa một phần mất phần vốn không thu hồi cₒ. Số phần tối ưu là phân vị τ của phân phối dự báo. Ví dụ món giá 45.000 đ vốn 35%: τ = 0,65 nên nấu cao hơn dự báo giữa.
- Bước 3: nguyên liệu. Từ số phần chuẩn bị nhân định mức ra nhu cầu từng nguyên liệu, tính lượng cần nhập theo thời gian giao, số ngày dự phòng, quy cách gói và mức đặt tối thiểu. Hao hụt: giữa hai lần kiểm kê, so tồn đếm được với tồn lý thuyết; chỉ cảnh báo khi hai kỳ gần nhất cao hơn hẳn mức nền riêng của nguyên liệu đó.
- Bốn con số: mô hình chỉ tốt hơn mốc nhẹ (0,354 so với 0,358) nhưng khoảng dự báo hiệu chuẩn tốt (81,6% so với 80%). Newsvendor lãi hơn 0,16%: đúng chiều nhưng rất nhỏ, chưa có ý nghĩa thống kê.
- Câu hỏi nghiên cứu 1, thời tiết có giúp dự báo không: kết quả trung thực là không đo được cải thiện (0,3323 so với 0,3327); trong ngày mưa còn hơi kém. Nguyên nhân có thể là mọi quán cùng khu vực nên khó tách thời tiết khỏi thứ trong tuần, và 14 ngày kiểm tra có ít ngày mưa lớn. Nhóm vẫn giữ thời tiết để giải thích biến động nhưng không tuyên bố nó nâng độ chính xác.
-->

---

<p class="buoi-3-stage">AI (2/2): khách hàng, giá, thực đơn</p>

# Từ ý kiến của khách đến hành động chủ quán duyệt

<img class="fig" src="/fig-rev.png" style="width:100%;margin-top:0.3rem" />

<div class="g2" style="margin-top:0.6rem">
  <div class="box sm">
    <b>Đánh giá → hành động</b>
    <ul>
      <li>13 mã vấn đề (sốt đổ, nhạt, mặn, trễ, nguội, thiếu món…) bằng từ điển bỏ dấu + quy tắc phủ định</li>
      <li>Cảnh báo khi tỷ lệ 14 ngày gần nhất cao hơn 56 ngày trước: <b>z ≥ 2,5</b>, ≥ 4 lượt</li>
      <li>Sổ tay: nguyên nhân thường gặp, hành động, câu hỏi kiểm tra; nháp trả lời không hứa bồi thường</li>
    </ul>
  </div>
  <div class="box sm">
    <b>Giá và thực đơn</b>
    <ul>
      <li>Độ co giãn log–log, sai số HC1; chỉ món có ước lượng <b>tin cậy</b> mới được đề xuất giảm giá (5–25%, biên còn ≥ 15%)</li>
      <li>Ma trận Star / Plowhorse / Puzzle / Dog; combo theo lift ≥ 1,2</li>
      <li>Giờ mở cửa: doanh thu theo giờ so với ca làm</li>
    </ul>
  </div>
</div>

<div class="g4" style="margin-top:0.6rem">
  <div class="stat"><b>3 – 6 ngày</b><span>độ trễ phát hiện S1, S3, S14</span></div>
  <div class="stat"><b>3/150</b><span>cảnh báo nhầm (2%)</span></div>
  <div class="stat"><b>0,952</b><span>F1 trích xuất (cận trên)</span></div>
  <div class="stat"><b>8/96</b><span>món có độ co giãn tin cậy</span></div>
</div>

<!--
**13:00–16:30 · AI khách hàng, giá, thực đơn**

- Luồng ở trên: văn bản đánh giá được bỏ dấu và chuẩn hóa; từ điển 13 mã vấn đề; so tỷ lệ bị chê trong 14 ngày gần nhất với 56 ngày trước bằng kiểm định hai tỷ lệ; có cảnh báo thì tra sổ tay hành động; chủ quán duyệt nháp trả lời rồi mới gửi.
- Điểm thiết kế: nháp trả lời ghép từ mẫu theo giọng của quán và có bước kiểm tra tự động, không hứa bồi thường, không nêu số tiền.
- Kết quả đo trên ba sự cố cài sẵn: phát hiện sau 5 ngày (đổ sốt), 6 ngày (nhạt), 3 ngày (mặn); 3 trên 150 lần xét là báo nhầm. F1 trích xuất 0,952 là cận trên vì văn bản do mẫu sinh ra; em chưa đo được trên văn bản người viết thật.
- Giá: 96 món chỉ 8 món có độ co giãn tin cậy, với 8 món đó sai số 0,325 so với giá trị thật. Các món còn lại hệ thống nói rõ “chưa đủ dữ liệu” thay vì đề xuất bừa; đây là lựa chọn thiết kế có chủ ý.
- Thực đơn: ma trận Kasavana–Smith xếp món theo bán chạy và lãi gộp, kèm gợi ý hành động từng nhóm; combo theo lift.
-->

---

<p class="buoi-3-stage">Kết quả và hướng tiếp theo</p>

# Đã đo được gì, chưa làm gì

<div class="g2" style="margin-top:0.3rem">
  <div class="tbl" style="--cols: 1.2fr 1.1fr 1.3fr">
    <div><span>Nội dung</span><span>Kết quả</span><span>Độ tin cậy</span></div>
    <div><span>Dự báo (MT1)</span><span>WAPE 0,354; phủ 81,6%</span><span>Hơn mốc nhẹ; khoảng hiệu chuẩn tốt</span></div>
    <div><span>Thời tiết (CH1)</span><span>Không cải thiện</span><span>Do mô phỏng cùng khu vực</span></div>
    <div><span>Newsvendor (CH2)</span><span>Lãi +0,16%</span><span>Nhỏ, chưa có ý nghĩa</span></div>
    <div><span>Sự cố đánh giá</span><span>Trễ 3–6 ngày</span><span>Tốt; sự cố do mô phỏng cài</span></div>
    <div><span>Hao hụt</span><span>Bắt 1/1 ở mốc cuối</span><span>Chậm, cần cải thiện</span></div>
    <div class="focus"><span>LLM, đa tác tử (CH3, CH4)</span><span>Chưa làm</span><span>Cần khóa API</span></div>
  </div>
  <div>
    <img class="fig" src="/fig-delay.png" style="width:100%" />
    <p class="cap">Độ trễ phát hiện ba sự cố chất lượng (ngày).</p>
    <div class="box sm" style="margin-top:0.5rem">
      <b>Tiếp theo</b>
      <ul>
        <li>Gemini trích xuất khía cạnh, so F1 với 400 đánh giá có nhãn người</li>
        <li>Hỏi đáp tự do có bước kiểm tra con số; thử hệ đa tác tử</li>
        <li>Mở rộng kịch bản mô phỏng; thử với 1–2 quán thật</li>
      </ul>
    </div>
  </div>
</div>

<div class="takeaway" style="margin-top:0.6rem"><b>Kết luận:</b> Advisor chạy trọn vẹn từ dữ liệu đến đề xuất trên hệ thống thật, có số đo cho từng chức năng và báo cáo cả kết quả không có lợi. Phần còn lại (mô hình ngôn ngữ lớn, đa tác tử, dữ liệu thật) đã được xác định rõ điều kiện cần.</div>

<!--
**16:30–20:00 · Kết quả, hạn chế, hướng tiếp theo**

- Bảng tổng hợp kết quả, kèm độ tin cậy của từng kết luận. Em đọc theo cột cuối: mỗi kết quả tốt đều có điều kiện, và mỗi kết quả không có lợi đều được báo cáo.
- Bốn câu hỏi nghiên cứu: câu 1 (thời tiết) đã đo, không cải thiện đo được; câu 2 (newsvendor) đã đo, lãi tăng 0,16%; câu 3 (mô hình ngôn ngữ lớn trích xuất khía cạnh) và câu 4 (hệ đa tác tử có tác tử phản biện) chưa làm.
- Hạn chế chính: dữ liệu mô phỏng một khu vực và khoảng 100 ngày; văn bản đánh giá sinh từ mẫu; chỉ ba kịch bản đo độ trễ và một kịch bản hao hụt; chưa có người dùng thật để đo tỷ lệ đề xuất được áp dụng; chưa có kiểm thử giao diện tự động.
- Hướng tiếp theo: dùng Gemini trích xuất khía cạnh và so F1 với bộ 400 đánh giá có nhãn người; hỏi đáp tự do có bước đối chiếu con số; thử hệ đa tác tử; mở rộng kịch bản mô phỏng; và quan trọng nhất là thử với một đến hai quán thật.
- Kết luận: điểm cốt lõi của đề tài không phải mô hình phức tạp mà là đúng bài toán, đúng dữ liệu và trung thực về mức độ tin cậy. Em xin cảm ơn thầy cô, mời thầy cô đặt câu hỏi.
-->
