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

<p class="subtitle">Dự báo nhu cầu · quản lý nguyên liệu · phân tích đánh giá · giá và thực đơn · hỏi đáp</p>
<p class="muted small">Nguyễn Hoàng Hiến (23520461) · Dương Đình Hiếu (23520474) · GVHD: ThS. Đặng Việt Dũng</p>

<div class="g4" style="margin-top:1.2rem">
  <div class="stat"><b>8</b><span>nhóm chức năng cho chủ quán</span></div>
  <div class="stat"><b>15 · 96</b><span>quán · món (mô phỏng)</span></div>
  <div class="stat"><b>64.800</b><span>đơn trong 99 ngày</span></div>
  <div class="stat"><b>5.812</b><span>đánh giá có lời</span></div>
</div>

<!--
**00:00–01:30 · Mở đầu và vấn đề**

- Chào thầy cô và các bạn. Eatzy Advisor là phần mở rộng của hệ thống giao đồ ăn Eatzy nhóm đã làm ở Đồ án 1.
- Trang quản trị chỉ cho biết điều đã xảy ra. Mỗi ngày chủ quán vẫn phải tự quyết: nấu bao nhiêu phần, nhập gì, giảm giá món nào, khách đang chê điều gì.
- Đề tài biến dữ liệu có sẵn thành đề xuất cụ thể, có bằng chứng; chủ quán quyết định cuối cùng.
- Bốn con số là quy mô dữ liệu; dữ liệu là mô phỏng, nói rõ ở slide 4.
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
        <li>Dự báo, kho, đánh giá, giá, thực đơn, hỏi đáp</li>
        <li>Tự xác thực JWT, mã quán lấy từ tài khoản đăng nhập</li>
        <li>Sự kiện đơn và tồn món đi qua Kafka theo mẫu outbox</li>
        <li>Nơi duy nhất gọi Gemini; thiếu khóa vẫn chạy bằng quy tắc</li>
      </ul>
    </div>
  </div>
</div>

<div class="takeaway" style="margin-top:0.7rem">Nguyên tắc: <b>con số do mã tính</b>, mô hình ngôn ngữ chỉ diễn đạt; mỗi quán chỉ thấy dữ liệu của mình; <b>không đề xuất nào tự chạy</b> khi chủ quán chưa đồng ý.</div>

<!--
**01:30–04:00 · Hệ thống**

- Advisor gắn vào kiến trúc vi dịch vụ đã có: ứng dụng chủ quán gọi cổng API, cổng API chuyển sang dịch vụ AI (ô xanh lá), nơi duy nhất gọi Gemini.
- Bốn dịch vụ Java được bổ sung: nhà hàng (nguyên liệu, định mức, tồn, giờ mở cửa, ca làm), đơn hàng (mốc thời gian), tương tác (phản hồi), thanh toán (voucher theo khung giờ).
- Outbox: sự kiện ghi cùng giao dịch với dữ liệu rồi mới đẩy lên Kafka, nên không mất sự kiện.
- Mã quán lấy từ tài khoản đăng nhập, không do người gọi gửi lên.
- Ba nguyên tắc: số do mã tính; cách ly giữa các quán; con người quyết định.
-->

---

<p class="buoi-3-stage">Nghiệp vụ và tính năng mới</p>

# Từ câu hỏi hằng ngày của chủ quán đến tám chức năng

<div class="tbl" style="--cols: 1.6fr 1.5fr 1.4fr; margin-top:0.3rem">
  <div><span>Chủ quán hỏi</span><span>Chức năng</span><span>Cách làm</span></div>
  <div><span>Mai nấu bao nhiêu phần?</span><span>Dự báo và số phần chuẩn bị</span><span>LightGBM + newsvendor</span></div>
  <div><span>Mai nhập gì, chốt trước mấy giờ?</span><span>Kho nguyên liệu, gợi ý nhập</span><span>Định mức + order-up-to</span></div>
  <div><span>Có thất thoát không?</span><span>Đối chiếu kiểm kê</span><span>CUSUM trên từng kỳ kiểm kê</span></div>
  <div><span>Khách đang chê gì, từ khi nào?</span><span>Phân tích đánh giá, nháp trả lời</span><span>13 mã vấn đề + kiểm định z</span></div>
  <div><span>Giảm giá món nào?</span><span>Độ co giãn giá, khuyến mãi</span><span>Hồi quy log–log, HC1</span></div>
  <div><span>Giữ hay bỏ món nào?</span><span>Ma trận thực đơn, combo</span><span>Kasavana–Smith, lift ≥ 1,2</span></div>
  <div><span>Mở hay nghỉ giờ nào?</span><span>Phân tích giờ mở cửa</span><span>Lãi gộp theo giờ so với chi phí ca</span></div>
  <div class="focus"><span>Tóm lại hôm nay?</span><span>Bản tin và hỏi đáp</span><span>Gemini + phản biện bằng mã</span></div>
</div>

<div class="g3" style="margin-top:0.7rem">
  <img class="fig" src="/crop-inventory.png" style="width:100%" />
  <img class="fig" src="/crop-recipe.png" style="width:100%" />
  <img class="fig" src="/ui-advisor.png" style="width:100%;height:7.2rem;object-fit:cover;object-position:top" />
</div>
<p class="cap" style="text-align:center">Tính năng mới trên ứng dụng chủ quán: kho nguyên liệu · định mức theo món · trang Cố vấn AI</p>

<!--
**04:00–06:30 · Nghiệp vụ và tính năng mới**

- Bảng đi từ câu hỏi thật của chủ quán đến chức năng và phương pháp; mỗi chức năng trả lời một quyết định tốn tiền.
- Ba ảnh chụp từ hệ thống đang chạy: kho nguyên liệu; định mức theo món (tự tính giá vốn một phần và số phần còn làm được); trang Cố vấn AI.
- Đơn giao xong thì kho tự trừ theo định mức; chủ quán nhập hàng, kiểm kê, hủy đồ hỏng.
- Mỗi đề xuất có “Đã áp dụng” và “Bỏ qua”; quyết định được lưu cùng số liệu lúc đó để đo hiệu quả về sau.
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
        <li>sự cố cài sẵn: S1 đổ sốt, S3 nhạt, S14 mặn, S9 thất thoát đùi gà, ức gà</li>
      </ul>
    </div>
  </div>
</div>

<div class="takeaway warn" style="margin-top:0.7rem"><b>Giới hạn:</b> mô hình chỉ tìm lại được quy luật đã cài. Kết quả chứng minh hệ thống <b>chạy đúng và phát hiện được điều đã biết trước</b>, không chứng minh độ chính xác ngoài đời.</div>

<!--
**06:30–09:00 · Dữ liệu**

- Thật: thời tiết, ngày lễ. Mô phỏng: quán, món, giá, khách, đơn, tồn, kho và cả văn bản đánh giá (ghép từ mẫu câu).
- Cường độ đơn = quy mô × thứ × giờ × lịch × thời tiết × uy tín × khuyến mãi × xu hướng; số đơn từ nhị thức âm; chọn món theo logit; phần khách không mua được ghi vào bảng ẩn.
- Đáp án ẩn cho biết chắc độ co giãn thật, nhu cầu bị mất, sự cố nào cài từ ngày nào. Advisor không đọc, chỉ script chấm điểm đọc.
- Quy mô: 15 quán, 96 món, 2.000 khách, 64.800 đơn, 5.812 đánh giá có lời, từ 01/09 đến 08/12/2026.
- Nhấn mạnh khung giới hạn ở cuối slide.
-->

---

<p class="buoi-3-stage">AI (1/2): vận hành</p>

# Dự báo, số phần chuẩn bị và nguyên liệu

<img class="fig" src="/fig-fc.png" style="width:100%;height:10.6rem;object-fit:cover;object-position:bottom;margin-top:0.3rem" />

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
    <p>Nhu cầu = số phần × định mức × (1+hao hụt). Mức cần có = tiêu hao/ngày × (giao + dự phòng + 1). Hao hụt: <b>CUSUM</b> cộng dồn độ lệch qua các kỳ kiểm kê.</p>
  </div>
</div>

<div class="g4" style="margin-top:0.6rem">
  <div class="stat"><b>−7%</b><span>sai số so với nhu cầu thật nhờ bù cầu bị che</span></div>
  <div class="stat"><b>0,311</b><span>WAPE mô hình (TB 7 ngày: 0,326); khoảng 80% phủ 87%</span></div>
  <div class="stat"><b>−2,6%</b><span>sai số khi thêm thời tiết (CH1): có ích, nhưng ít</span></div>
  <div class="stat"><b>6 ngày</b><span>CUSUM bắt thất thoát đùi gà (luật cũ: 13)</span></div>
</div>

<div class="takeaway warn" style="margin-top:0.55rem"><b>CH2, không như mong đợi:</b> newsvendor bán thêm được 2,3% số phần nhưng lãi <b>thấp hơn 1,2%</b> so với “TB 7 ngày × 1,1”, vì hàng thừa tốn hơn phần lãi thêm.</div>

<!--
**09:00–12:30 · AI vận hành**

- Luồng: đơn đã giao → bù nhu cầu bị che → 17 đặc trưng → LightGBM Poisson mỗi quán → nhị thức âm P10–P50–P90 → newsvendor.
- Bù cầu bị che: món hết lúc 18 giờ thì số bán thấp hơn nhu cầu; bù phần giờ còn lại, tối đa ×3. Sai số so với nhu cầu thật giảm 7%, riêng ngày hết hàng giảm 30%.
- Dự báo: WAPE 0,311 so với 0,326, tốt hơn 5%. Khoảng 80% phủ 87%: hơi rộng.
- Newsvendor: bán thêm 2,3% số phần nhưng lãi thấp hơn 1,2%; trên giao diện chỉ là gợi ý để so sánh.
- CH1, thời tiết: sai số giảm 2,6%, KTC 95% từ 0,5 đến 4,9%, 8/15 quán tốt lên. Có ích, nhưng ít.
- Nguyên liệu: phần × định mức; CUSUM bắt thất thoát đùi gà sau 6 ngày so với 13 ngày; ức gà tăng quá ít nên bị bỏ sót.
-->

---

<p class="buoi-3-stage">AI (2/2): khách hàng và mô hình ngôn ngữ lớn</p>

# Mô hình diễn đạt, mã nguồn kiểm tra từng con số

<img class="fig" src="/fig-agents.png" style="width:100%;margin-top:0.2rem" />

<div class="g3" style="margin-top:0.55rem">
  <div class="box sm">
    <b>Đánh giá → hành động</b>
    <p>13 mã vấn đề. Báo khi tỷ lệ 14 ngày gần nhất vượt hẳn 56 ngày trước (<b>z ≥ 2,5</b>, từ 4 lượt). Có cảnh báo thì kèm việc nên làm và nháp trả lời.</p>
  </div>
  <div class="box sm">
    <b>CH3 · Trích xuất bằng LLM</b>
    <p>Gemini phải chép nguyên văn đoạn làm bằng chứng; mã nguồn kiểm tra đoạn đó có thật. Lỗi thì quay về từ điển.</p>
  </div>
  <div class="box sm focus">
    <b>CH4 · Phản biện bằng mã</b>
    <p>Mỗi con số phải khớp kết quả công cụ. Sai: viết lại, tối đa 2 vòng; vẫn sai: lược câu và ghi rõ là đã lược.</p>
  </div>
</div>

<div class="g4" style="margin-top:0.55rem">
  <div class="stat"><b>4 – 9 ngày</b><span>phát hiện sự cố; nhầm 2/150 lượt quét</span></div>
  <div class="stat"><b>0,987</b><span>F1 của LLM (từ điển: 0,947), cận trên*</span></div>
  <div class="stat"><b>32/33</b><span>số liệu chính nêu đúng (CH4): một hay nhiều tác tử như nhau</span></div>
  <div class="stat"><b>93%</b><span>con số bị cố ý sửa sai mà phản biện bắt được</span></div>
</div>
<p class="cap">* 400 đánh giá sinh từ mẫu câu, nhãn chấm do một mô hình khác (Claude) gán, không phải người.</p>

<!--
**12:30–17:00 · AI khách hàng và mô hình ngôn ngữ lớn**

- Đánh giá: 13 mã vấn đề, kiểm định hai tỷ lệ 14 so với 56 ngày. Ba sự cố cài sẵn bị phát hiện sau 9, 6 và 4 ngày; 2 trên 150 lượt quét báo nhầm.
- CH3: F1 0,987 so với 0,947. Từ điển hay nhầm vì tên món. Nói rõ: nhãn do mô hình khác gán, văn bản từ mẫu câu, nên là cận trên.
- CH4: điều phối chọn 1–3 chuyên gia; mỗi chuyên gia chỉ dùng công cụ của mình; người viết gộp; phản biện là mã Python, không phải mô hình.
- Kết quả CH4 trên 36 câu hỏi: một tác tử và đa tác tử cùng nêu đủ 32/33 số liệu chính, nhưng đa tác tử tốn 2,1 lần token và chậm 2,8 lần. Vì vậy nút “Hỏi AI” mặc định dùng một tác tử, đa tác tử thành nút “Phân tích sâu”.
- Phản biện: cố ý sửa sai từng con số trong câu trả lời thật, bắt được 93%; số nhỏ dưới 100 bắt được 88%.
- (có thể lược) Độ co giãn giá: chỉ 4/96 món đủ tin cậy; các món khác ghi rõ “chưa đủ dữ liệu”.
-->

---

<p class="buoi-3-stage">Kết quả và hướng tiếp theo</p>

# Cái gì có ích, cái gì chưa

<div class="g2" style="grid-template-columns:1.55fr 1fr;margin-top:0.3rem">
  <div class="tbl" style="--cols: 1.25fr 1.3fr 1.35fr">
    <div><span>Nội dung</span><span>Kết quả đo</span><span>Kết luận</span></div>
    <div class="focus"><span>Bù cầu bị che</span><span>Sai số giảm 7%</span><span>Có ích rõ</span></div>
    <div class="focus"><span>Sự cố qua đánh giá</span><span>Trễ 4–9 ngày; nhầm 1,3%</span><span>Có ích rõ</span></div>
    <div class="focus"><span>Hao hụt (CUSUM)</span><span>6 ngày so với 13</span><span>Có ích; vẫn sót mức tăng nhỏ</span></div>
    <div class="focus"><span>LLM trích xuất (CH3)</span><span>F1 0,987 so với 0,947</span><span>Có ích; cần đo lại với nhãn người</span></div>
    <div><span>Thời tiết (CH1)</span><span>Sai số giảm 2,6%</span><span>Có, nhưng ít</span></div>
    <div><span>Đa tác tử (CH4)</span><span>Đúng như nhau; token ×2,1</span><span>Mặc định một tác tử có phản biện</span></div>
    <div><span>Độ co giãn giá</span><span>4/96 món tin cậy</span><span>Chỉ đề xuất khi tin cậy</span></div>
    <div><span>Newsvendor (CH2)</span><span>Lãi thấp hơn 1,2%</span><span>Chưa có lợi, chỉ để so sánh</span></div>
  </div>
  <div class="sm">
    <div class="box" style="margin-bottom:0.55rem">
      <b>Hạn chế</b>
      <ul>
        <li>Dữ liệu mô phỏng, một khu vực, khoảng 100 ngày</li>
        <li>Nhãn chấm CH3 do mô hình gán</li>
        <li>Mỗi loại sự cố chỉ có vài kịch bản</li>
      </ul>
    </div>
    <div class="box focus">
      <b>Tiếp theo</b>
      <ul>
        <li>Thử với 1–2 quán thật</li>
        <li>Người gán nhãn một mẫu đánh giá thật</li>
        <li>Hiệu chuẩn lại khoảng dự báo để newsvendor không thừa hàng</li>
        <li>Dự báo theo khung giờ</li>
      </ul>
    </div>
  </div>
</div>

<div class="takeaway" style="margin-top:0.6rem"><b>Kết luận:</b> Advisor chạy trọn vẹn từ dữ liệu đến đề xuất trên hệ thống Eatzy. <b>Mã tính số, mô hình diễn đạt, con người quyết định.</b></div>

<!--
**17:00–20:00 · Kết quả, hạn chế, hướng tiếp theo**

- Có ích rõ: bù cầu bị che, phát hiện sự cố qua đánh giá, CUSUM, LLM trích xuất.
- Có ích ít hoặc có điều kiện: dự báo, thời tiết, đa tác tử, độ co giãn giá.
- Không có lợi trên dữ liệu này: newsvendor; lịch bóng đá trong dự báo theo ngày.
- Hạn chế: dữ liệu mô phỏng; nhãn do mô hình gán; ít kịch bản; chưa có chủ quán thật dùng thử.
- Tiếp theo: thử với 1–2 quán thật là việc quan trọng nhất.
- Kết: để mã nguồn tính số, để mô hình diễn đạt, để con người quyết định. Cảm ơn, mời đặt câu hỏi.
-->
