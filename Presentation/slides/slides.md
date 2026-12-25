---
theme: default
title: "Eatzy Advisor: hệ hỗ trợ ra quyết định cho chủ cửa hàng ăn uống"
lang: vi
colorSchema: light
aspectRatio: 16/9
canvasWidth: 980
transition: fade
comark: true
duration: 38min
timer: countdown
fonts:
  sans: Be Vietnam Pro
  mono: JetBrains Mono
  weights: '400,600,800'
layout: cover
---

<span class="chip">Đồ án 2 · Khoa Công nghệ Phần mềm · UIT</span>

<h1 style="text-wrap:balance">Eatzy Advisor: hệ hỗ trợ ra quyết định cho chủ cửa hàng ăn uống</h1>

<p class="subtitle">Biến đơn hàng, tồn kho và đánh giá của khách thành việc nên làm mỗi ngày</p>

<p class="muted" style="margin-top:1.6rem">Nguyễn Hoàng Hiến (23520461) · Dương Đình Hiếu (23520474)<br/>Giảng viên hướng dẫn: ThS. Đặng Việt Dũng</p>

<!--
**00:00 – 00:45 · Mở đầu**

[Slide 1. Đứng yên, chào, rồi chỉ vào tên đề tài.]

Em xin chào thầy và các bạn. Hôm nay nhóm em xin trình bày Đồ án 2 với đề tài **Eatzy Advisor, hệ hỗ trợ ra quyết định cho chủ cửa hàng ăn uống**.

Nói ngắn gọn trong một câu: nền tảng giao đồ ăn đang giữ rất nhiều dữ liệu của quán, như đơn hàng, tồn kho, đánh giá của khách. Đề tài của nhóm em **biến những dữ liệu đó thành việc cụ thể mà chủ quán nên làm mỗi ngày**. Đây là phần mở rộng của hệ thống Eatzy nhóm đã xây ở Đồ án 1.
-->

---

# Nội dung trình bày

<div class="g3" style="margin-top:1.1rem">
  <div class="box"><h3><span class="accent">1</span> · Bài toán</h3><p>Bối cảnh, vấn đề của chủ quán, vì sao khó, đã có ai làm gì, mục tiêu và câu hỏi nghiên cứu</p></div>
  <div class="box"><h3><span class="accent">2</span> · Hệ thống</h3><p>Nền tảng Eatzy, chỗ đứng của Advisor, <b>quản lý nguyên liệu, ca làm</b> và giao diện</p></div>
  <div class="box"><h3><span class="accent">3</span> · Dữ liệu</h3><p>Cái gì thật, cái gì mô phỏng, và vì sao cần đáp án ẩn</p></div>
  <div class="box"><h3><span class="accent">4</span> · Phương pháp</h3><p>Dự báo, số phần nên nấu, nguyên liệu, đánh giá, giá bán, mô hình ngôn ngữ lớn</p></div>
  <div class="box"><h3><span class="accent">5</span> · Kết quả</h3><p>Đo bằng gì, so với gì, và trả lời bốn câu hỏi nghiên cứu</p></div>
  <div class="box"><h3><span class="accent">6</span> · Kết luận</h3><p>Rút ra được gì, có ích cho ai, còn hạn chế gì, làm gì tiếp</p></div>
</div>

<div class="takeaway" style="margin-top:1.3rem">Câu hỏi xuyên suốt: <b>dữ liệu mà nền tảng giao đồ ăn đã có sẵn có thể giúp một quán nhỏ quyết định tốt hơn đến đâu?</b></div>

<!--
**00:45 – 01:25 · Nội dung trình bày**

[Chuyển slide 2. Lướt theo số thứ tự, không đọc hết chữ trong ô.]

Bài trình bày có sáu phần. Phần một nói bài toán là gì và vì sao đáng làm. Phần hai là hệ thống, trong đó có phần quản lý nguyên liệu và ca làm mà nhóm mới xây để nuôi dữ liệu cho AI. Phần ba là dữ liệu. Phần bốn là phương pháp. Phần năm là kết quả đo được. Phần sáu là kết luận, hạn chế và hướng đi tiếp.

Câu hỏi xuyên suốt là: dữ liệu mà nền tảng **đã có sẵn** có thể giúp một quán nhỏ quyết định tốt hơn đến đâu?
-->

---

<p class="stage">1 · Bài toán</p>

# Thị trường lớn dần, còn quán ăn chịu áp lực từ nhiều phía

<div class="g2">
  <div class="stat"><b>2,1 tỷ USD</b><span>giá trị đơn giao đồ ăn trực tuyến ở Việt Nam năm 2025, <strong>tăng 19%</strong> so với 2024</span><i>Momentum Works (2026)</i></div>
  <div class="stat"><b>329.500</b><span>cửa hàng ăn uống cả nước năm 2025: nhiều đối thủ, khách dễ đổi quán</span><i>iPOS.vn, Nestlé Professional (2026)</i></div>
</div>

<div class="g3 mt">
  <div class="stat"><b>69,38%</b><span>cơ sở chịu áp lực vì giá nguyên vật liệu tăng: nhập sai là mất tiền ngay</span><i>iPOS.vn, khảo sát 3.001 chủ quán (2026)</i></div>
  <div class="stat"><b>290 triệu tấn</b><span>thực phẩm ngành dịch vụ ăn uống thế giới bỏ đi năm 2022, khoảng 28% tổng lãng phí</span><i>UNEP (2024)</i></div>
  <div class="stat"><b>+5 đến 9%</b><span>doanh thu khi điểm Yelp tăng một sao, chỉ thấy ở quán độc lập, không thấy ở chuỗi</span><i>Luca (2016), nhà hàng tại bang Washington, Mỹ</i></div>
</div>

<div class="takeaway mt">Với quán nhỏ, <b>nguyên liệu, lượng nấu và lời khen chê của khách</b> đều quy ra tiền. Đây là ba thứ Advisor tập trung vào.</div>

<p class="source">Momentum Works 6.0, theo The Investor 29/01/2026 · iPOS.vn 08/04/2026 · UNEP, Food Waste Index Report 2024 · Luca, HBS Working Paper 12-016</p>

<!--
**01:25 – 02:50 · Bối cảnh**

[Chuyển slide 3. Hai ô trên là cơ hội, ba ô dưới là áp lực.]

Trước hết là bối cảnh. Theo báo cáo của Momentum Works, giá trị đơn giao đồ ăn trực tuyến ở Việt Nam năm 2025 khoảng **2,1 tỷ đô la, tăng 19 phần trăm** so với năm trước. Thị trường đang lớn lên, nhưng cạnh tranh cũng gay gắt: theo iPOS, cả nước có khoảng **329 nghìn 500** cửa hàng ăn uống.

Ba ô bên dưới là áp lực lên chủ quán. Thứ nhất, chi phí: hơn **69 phần trăm** cơ sở được khảo sát chịu áp lực vì giá nguyên vật liệu tăng. Thứ hai, lãng phí: theo Liên Hợp Quốc, năm 2022 ngành dịch vụ ăn uống trên thế giới bỏ đi 290 triệu tấn thực phẩm. Thứ ba, đánh giá: nghiên cứu của Luca ở trường Kinh doanh Harvard cho thấy điểm trên Yelp tăng một sao thì doanh thu tăng **5 đến 9 phần trăm**, và tác động này chỉ thấy ở quán độc lập, không thấy ở chuỗi.

Tóm lại, với quán nhỏ thì nguyên liệu, lượng nấu và lời khen chê của khách đều quy ra tiền. Đó là ba thứ đề tài tập trung vào.
-->

---

<p class="stage">1 · Bài toán</p>

# Báo cáo cho biết đã xảy ra gì, chủ quán cần biết nên làm gì

<div class="g2" style="grid-template-columns: 1fr 2.05fr">
  <div class="box">
    <h3>Eatzy sau Đồ án 1</h3>
    <p>Trang báo cáo của chủ quán có:</p>
    <ul><li>doanh thu, số đơn</li><li>món bán được</li><li>số sao, đánh giá</li></ul>
    <p style="margin-top:0.7rem">Trả lời được <b>“chuyện gì đã xảy ra”</b>, chưa trả lời <b>“vì sao”</b> và <b>“nên làm gì”</b>.</p>
  </div>
  <div class="tbl tight" style="--cols: 1.35fr 1.5fr">
    <div><span>Mỗi ngày phải quyết định</span><span>Quyết định sai thì mất gì</span></div>
    <div><span>Nấu bao nhiêu phần mỗi món?</span><span>Thừa: đổ bỏ. Thiếu: mất đơn, mất khách</span></div>
    <div><span>Nhập nguyên liệu gì, bao nhiêu?</span><span>Dư: hỏng. Thiếu: hết hàng giữa giờ cao điểm</span></div>
    <div><span>Kho có thất thoát không?</span><span>Mất dần nhiều tuần mà không ai biết</span></div>
    <div><span>Khách đang chê gì, từ khi nào?</span><span>Tụt sao, tụt đơn trước khi kịp sửa</span></div>
    <div><span>Có nên giảm giá món này?</span><span>Bán nhiều hơn mà lãi ít đi</span></div>
    <div><span>Giữ món nào, mở cửa giờ nào?</span><span>Tốn nguyên liệu, trả lương cho giờ vắng</span></div>
  </div>
</div>

<div class="takeaway" style="margin-top:1rem"><b>Bài toán:</b> từ dữ liệu của một quán, tính ra các đề xuất có bằng chứng, xếp theo mức cần làm, để <b>chủ quán duyệt</b>; rồi ghi lại quyết định để đo hiệu quả về sau.</div>

<!--
**02:50 – 04:00 · Vấn đề của chủ quán**

[Chuyển slide 4. Chỉ khung trái trước, rồi đi xuống từng dòng của bảng.]

Vậy vấn đề cụ thể là gì? Sau Đồ án 1, chủ quán trên Eatzy đã có trang báo cáo: doanh thu, số đơn, số sao. Trang đó trả lời được câu “chuyện gì **đã xảy ra**”, nhưng chưa trả lời “vì sao”, và nhất là “**nên làm gì**”.

Trong khi đó, mỗi ngày chủ quán phải quyết định rất nhiều việc, và việc nào sai cũng mất tiền. Nấu thừa thì đổ bỏ, nấu thiếu thì mất đơn. Nhập dư nguyên liệu thì hỏng, nhập thiếu thì hết hàng ngay giờ cao điểm. Kho thất thoát mỗi ngày một ít thì nhiều tuần sau mới biết. Khách chê mà không phát hiện sớm thì tụt sao. Giảm giá sai món thì bán nhiều hơn nhưng lãi lại ít đi.

Từ đó nhóm phát biểu bài toán như sau: từ dữ liệu của một quán, tính ra các **đề xuất có bằng chứng**, xếp theo mức cần làm, để chủ quán duyệt; rồi ghi lại quyết định để sau này đo xem đề xuất nào có ích.
-->

---

<p class="stage">1 · Bài toán</p>

# Bốn điều làm bài toán này khó

<div class="g2" style="gap:0.85rem">
  <div class="box"><h3>Dữ liệu ít và nhiễu</h3><p>Mỗi món một ngày chỉ bán vài đến vài chục phần. Ngay ở cuộc thi M5 của chuỗi Walmart, tới mức từng sản phẩm ở từng cửa hàng, 50 đội đầu cũng chỉ hơn mốc so sánh trung bình <b>khoảng 3%</b>.</p><p class="muted small">Makridakis và cộng sự (2022)</p></div>
  <div class="box"><h3>Số bán không phải là nhu cầu</h3><p>Món hết lúc 18 giờ thì sau đó số bán bằng 0, nhưng khách vẫn muốn mua. Học thẳng từ số bán sẽ đoán thấp, rồi nấu ít, rồi lại hết sớm.</p><p class="muted small">Agrawal và Smith (1996)</p></div>
  <div class="box"><h3>Tiếng Việt trong đánh giá rất tự do</h3><p>Không dấu, viết tắt, và tên món dễ nhầm với lời chê: “thịt nguội”, “xôi mặn”. Hệ tốt nhất ở cuộc thi VLSP 2018 đạt F1 <b>61%</b>.</p><p class="muted small">Đặng Văn Thìn và cộng sự (2018)</p></div>
  <div class="box"><h3>Mô hình ngôn ngữ có thể bịa số</h3><p>Mô hình ngôn ngữ lớn viết trôi chảy nhưng có thể nêu điều không có căn cứ. Trong kinh doanh, một con số bịa nguy hiểm hơn một câu “chưa biết”.</p><p class="muted small">Ji và cộng sự (2023)</p></div>
</div>

<div class="takeaway mt">Bốn khó khăn này quyết định bốn lựa chọn phương pháp ở phần 4: <b>mô hình gọn, bù nhu cầu bị che, hiểu ngữ cảnh, và kiểm số bằng mã</b>.</div>

<!--
**04:00 – 05:15 · Vì sao khó**

[Chuyển slide 5. Nói lần lượt bốn ô, mỗi ô một ý.]

Bài toán này khó ở bốn điểm. **Một là dữ liệu ít và nhiễu.** Mỗi món một ngày chỉ bán vài phần đến vài chục phần. Trong cuộc thi dự báo M5 với dữ liệu của chuỗi Walmart, ở mức từng sản phẩm tại từng cửa hàng, nhóm 50 đội đầu cũng chỉ hơn mốc so sánh trung bình khoảng 3 phần trăm.

**Hai là số bán không phải là nhu cầu.** Món hết lúc 6 giờ chiều thì sau đó số bán bằng không, nhưng khách vẫn muốn mua. **Ba là tiếng Việt trong đánh giá rất tự do**, không dấu, viết tắt, và tên món dễ bị nhầm thành lời chê. Ở cuộc thi VLSP 2018, hệ thống tốt nhất chỉ đạt F1 61 phần trăm, tức là còn sai khá nhiều.

**Bốn là mô hình ngôn ngữ lớn có thể bịa số.** Với một hệ cố vấn kinh doanh, con số bịa nguy hiểm hơn câu trả lời “tôi chưa biết”. Bốn khó khăn này dẫn đến bốn lựa chọn phương pháp mà em sẽ nói ở phần bốn.
-->

---

<p class="stage">1 · Bài toán</p>

# Đã có gì, và còn thiếu gì

<div class="tbl tight" style="--cols: 1.25fr 1.9fr 2.1fr">
  <div><span>Hướng đi</span><span>Đã làm được</span><span>Chưa đủ cho bài toán này</span></div>
  <div><span><b>Trợ lý của nền tảng</b><br/>Grab AI Merchant Assistant (2025)</span><span>Trò chuyện, gợi ý khuyến mãi, quảng cáo, thực đơn</span><span>Nhóm chưa tìm thấy công bố về định mức nguyên liệu, hao hụt, hay độ chính xác đo được</span></div>
  <div><span><b>Phần mềm quản lý quán</b><br/>Sapo, iPOS Inventory</span><span>Trừ kho theo định mức, báo sắp hết, tra cứu bằng trợ lý</span><span>Nhóm chưa tìm thấy công bố về dự báo từng món nối với lượng cần nhập</span></div>
  <div><span><b>Dự báo suất ăn</b><br/>Rodrigues và cộng sự (2024)</span><span>Học máy giúp giảm 14–52% suất bỏ ở ba căng tin</span><span>Bếp tập thể; không nối nguyên liệu, giá và đánh giá</span></div>
  <div><span><b>Từ dữ liệu đến số lượng</b><br/>Huber và cộng sự (2019)</span><span>Học máy hơn cách truyền thống khi dữ liệu đủ lớn</span><span>Chuỗi tiệm bánh lớn, dữ liệu nhiều hơn quán nhỏ</span></div>
  <div><span><b>Phân tích đánh giá tiếng Việt</b><br/>VLSP 2018</span><span>Tách khía cạnh và cảm xúc trong từng câu</span><span>Dừng ở nhãn, chưa thành việc cần làm</span></div>
  <div class="focus"><span><b>Eatzy Advisor</b></span><span>Nối cả chuỗi: dữ liệu → dự báo → nguyên liệu, giá, đánh giá → việc nên làm</span><span>Đo từng khâu; mã nguồn kiểm từng con số trước khi hiện</span></div>
</div>

<p class="source">Grab (08/04/2025) · Sapo, iPOS Inventory: tài liệu sản phẩm công khai, tra ngày 24/12/2026 · Nguyễn Thị Minh Huyền và cộng sự (2018)</p>

<!--
**05:15 – 06:35 · Công trình liên quan và khoảng trống**

[Chuyển slide 6. Cột giữa là điều người khác làm được; cột phải là chỗ còn thiếu; dừng ở dòng cuối.]

Đã có ai làm việc này chưa? Có, nhưng từng phần. Về sản phẩm, Grab đã ra mắt trợ lý AI cho nhà hàng từ tháng 4 năm 2025, gợi ý được khuyến mãi và thực đơn. Các phần mềm như Sapo, iPOS thì trừ kho theo định mức và báo sắp hết hàng. Trong phạm vi tìm hiểu, nhóm **chưa tìm thấy công bố** về việc nối dự báo từng món với lượng nguyên liệu cần nhập, hay về độ chính xác đo được.

Về nghiên cứu, nhóm của Rodrigues năm 2024 cho thấy dự báo bằng học máy có thể giảm **14 đến 52 phần trăm** suất ăn bỏ đi, nhưng là ở căng tin tập thể. Huber và cộng sự làm bài toán số lượng cho một chuỗi tiệm bánh lớn, nơi dữ liệu nhiều hơn hẳn quán nhỏ. Còn các nghiên cứu phân tích đánh giá tiếng Việt thì dừng ở việc gắn nhãn.

Khoảng trống nhóm nhắm tới là **nối cả chuỗi**, từ dữ liệu của một quán nhỏ đến việc nên làm, đo được từng khâu, và kiểm chứng được từng con số.
-->

---

<p class="stage">1 · Bài toán</p>

# Mục tiêu và bốn câu hỏi nghiên cứu

<div class="takeaway"><b>Mục tiêu:</b> xây dựng một hệ hỗ trợ ra quyết định cho chủ quán ngay trên Eatzy; đề xuất nào cũng có số liệu đi kèm, đo được đúng sai, và chủ quán giữ quyền quyết định.</div>

<div class="tbl mt" style="--cols: 3.2rem 2.6fr 1.7fr">
  <div><span></span><span>Câu hỏi nghiên cứu</span><span>So với cách nào</span></div>
  <div><span class="accent"><b>CH1</b></span><span>Biết trước thời tiết thì dự báo số phần bán tốt hơn bao nhiêu?</span><span>Cùng mô hình, bỏ thời tiết</span></div>
  <div><span class="accent"><b>CH2</b></span><span>Chọn số phần nấu bằng công thức tối ưu (newsvendor) có lãi hơn không?</span><span>Trung bình 7 ngày × 1,1</span></div>
  <div><span class="accent"><b>CH3</b></span><span>Mô hình ngôn ngữ lớn đọc đánh giá có đúng hơn từ điển không?</span><span>Từ điển và luật do nhóm viết</span></div>
  <div><span class="accent"><b>CH4</b></span><span>Chia cho nhiều tác tử AI thì trả lời có đúng hơn một tác tử không?</span><span>Một tác tử, cùng mô hình, cùng công cụ</span></div>
</div>

<div class="g2 mt">
  <div class="box"><h3>Trong phạm vi</h3><p>Ứng dụng chủ quán; dự báo, nguyên liệu, đánh giá, giá, thực đơn, giờ mở cửa, hỏi đáp; khu vực Thủ Đức.</p></div>
  <div class="box"><h3>Ngoài phạm vi</h3><p>AI cho khách và tài xế; tự đổi giá theo từng khách; tự đặt hàng nhà cung cấp; cào dữ liệu nền tảng khác.</p></div>
</div>

<!--
**06:35 – 07:40 · Mục tiêu và câu hỏi nghiên cứu**

[Chuyển slide 7. Đọc chậm bốn câu hỏi vì phần kết quả sẽ trả lời đúng bốn câu này.]

Mục tiêu của đề tài là xây dựng một hệ hỗ trợ ra quyết định ngay trên Eatzy. Đề xuất nào cũng có số liệu đi kèm, đo được đúng sai, và chủ quán luôn là người quyết định cuối cùng.

Ngoài việc xây hệ thống, nhóm đặt bốn câu hỏi nghiên cứu. Câu một: biết trước **thời tiết** thì dự báo tốt hơn bao nhiêu? Câu hai: chọn số phần nấu bằng công thức tối ưu **newsvendor** có lãi hơn cách làm quen thuộc không? Câu ba: **mô hình ngôn ngữ lớn** đọc đánh giá có đúng hơn từ điển không? Câu bốn: chia việc cho **nhiều tác tử AI** có trả lời đúng hơn một tác tử không?

Mỗi câu đều có một mốc để so sánh. Về phạm vi, nhóm chỉ làm phía chủ quán, không tự đổi giá, không tự đặt hàng, và không cào dữ liệu của nền tảng khác.
-->

---

<p class="stage">2 · Hệ thống</p>

# Nền móng: hệ thống giao đồ ăn Eatzy từ Đồ án 1

<svg class="dia" viewBox="0 0 880 300" style="max-height:17.2rem" role="img" aria-label="Bốn ứng dụng web đi qua cổng API tới tám dịch vụ nghiệp vụ; các dịch vụ dùng Kafka, MariaDB và Redis.">
  <rect class="c" x="1" y="8" width="208" height="48" /><rect class="c" x="225" y="8" width="208" height="48" /><rect class="c" x="449" y="8" width="208" height="48" /><rect class="c" x="673" y="8" width="206" height="48" />
  <g text-anchor="middle" class="h"><text x="105" y="38">Khách hàng</text><text x="329" y="38">Tài xế</text><text x="553" y="38">Chủ quán</text><text x="776" y="38">Quản trị viên</text></g>
  <path class="a" d="M105 56v12h671v-12M329 56v12M553 56v12M440 68v14m-5-6 5 6 5-6" />
  <rect class="f" x="225" y="84" width="432" height="40" /><text class="h" x="441" y="110" text-anchor="middle">Cổng API: định tuyến, kiểm tra đăng nhập</text>
  <path class="a" d="M440 124v14m-5-6 5 6 5-6" />
  <rect class="c" x="1" y="140" width="878" height="92" />
  <g text-anchor="middle"><text class="h" x="111" y="172">Tài khoản</text><text class="h" x="330" y="172">Nhà hàng</text><text class="h" x="549" y="172">Đơn hàng</text><text class="h" x="768" y="172">Giỏ hàng</text><text class="h" x="111" y="214">Thanh toán</text><text class="h" x="330" y="214">Đánh giá, tương tác</text><text class="h" x="549" y="214">Tin nhắn, thông báo</text><text class="h" x="768" y="214">Cấu hình</text></g>
  <path class="a" stroke-opacity=".35" d="M220 150v72M439 150v72M658 150v72M12 186h856" />
  <path class="a" d="M440 232v14m-5-6 5 6 5-6" />
  <rect class="c" x="1" y="248" width="282" height="48" /><rect class="c" x="299" y="248" width="282" height="48" /><rect class="c" x="597" y="248" width="282" height="48" />
  <g text-anchor="middle"><text x="142" y="278"><tspan font-weight="800">Kafka</tspan> · chuyển sự kiện</text><text x="440" y="278"><tspan font-weight="800">MariaDB</tspan> · mỗi dịch vụ một CSDL</text><text x="738" y="278"><tspan font-weight="800">Redis</tspan> · vị trí tài xế, bộ đệm</text></g>
</svg>

<div class="g2 mt">
  <div class="box"><h3>Vì sao chia thành nhiều dịch vụ nhỏ</h3><p>Mỗi dịch vụ chạy và sửa riêng. Thêm Advisor là cắm thêm một dịch vụ, không viết lại hệ thống.</p></div>
  <div class="box"><h3>Dữ liệu có sẵn cho Advisor</h3><p>Đơn theo từng món, tồn món, đánh giá, khuyến mãi. Còn thiếu nguyên liệu và ca làm: Đồ án 2 bổ sung.</p></div>
</div>

<p class="source">Kiến trúc vi dịch vụ, mỗi dịch vụ một cơ sở dữ liệu: Newman (2021)</p>

<!--
**07:40 – 08:40 · Nền tảng Eatzy (Đồ án 1)**

[Chuyển slide 8. Chỉ từ trên xuống: bốn ứng dụng, cổng API, tám dịch vụ, hạ tầng.]

Sang phần hệ thống. Advisor không đứng một mình mà nằm trên nền Eatzy của Đồ án 1. Eatzy là hệ thống giao đồ ăn gồm bốn ứng dụng web cho khách hàng, tài xế, chủ quán và quản trị viên. Mọi yêu cầu đi qua một cổng API, rồi tới **tám dịch vụ nghiệp vụ**, mỗi dịch vụ có cơ sở dữ liệu riêng. Các dịch vụ báo tin cho nhau qua Kafka.

Cách chia nhỏ này có lợi ở chỗ: muốn thêm Advisor, nhóm chỉ cần cắm thêm một dịch vụ, không phải viết lại hệ thống. Dữ liệu về đơn hàng, tồn món, đánh giá đã có sẵn. Phần còn thiếu, như nguyên liệu, định mức và ca làm, được bổ sung ở Đồ án 2, em sẽ nói kỹ sau ít phút nữa.
-->

---

<p class="stage">2 · Hệ thống</p>

# Advisor là một dịch vụ Python cắm thêm vào Eatzy

<svg class="dia" viewBox="0 0 880 262" role="img" aria-label="Ứng dụng chủ quán gọi cổng API tới Advisor. Advisor đọc dữ liệu của bốn dịch vụ Java, ghi cơ sở dữ liệu riêng và chỉ gọi Gemini khi cần diễn đạt.">
  <rect class="c" x="1" y="22" width="170" height="70" /><text class="h" x="86" y="52" text-anchor="middle">Ứng dụng chủ quán</text><text class="m" x="86" y="74" text-anchor="middle">trang Cố vấn AI, Kho</text>
  <path class="a" d="M175 57h38m-7-5 7 5-7 5" />
  <rect class="c" x="217" y="22" width="130" height="70" /><text class="h" x="282" y="52" text-anchor="middle">Cổng API</text><text class="m" x="282" y="74" text-anchor="middle">mã đăng nhập</text>
  <path class="a ab" d="M351 57h38m-7-5 7 5-7 5" />
  <rect class="f" x="393" y="1" width="292" height="112" /><text class="h" x="539" y="28" text-anchor="middle">Eatzy Advisor (Python, FastAPI)</text>
  <text x="539" y="54" text-anchor="middle">dự báo · nguyên liệu · đánh giá</text><text x="539" y="76" text-anchor="middle">giá · thực đơn · giờ mở cửa</text><text x="539" y="98" text-anchor="middle">bản tin · hỏi đáp · phản biện số</text>
  <path class="a dash" d="M689 57h38m-7-5 7 5-7 5" />
  <rect class="c" x="731" y="22" width="148" height="70" stroke-dasharray="5 4" /><text class="h" x="805" y="52" text-anchor="middle">Gemini</text><text class="m" x="805" y="74" text-anchor="middle">đọc hiểu, diễn đạt</text>
  <path class="a ab" d="M539 163v-46m-5 7 5-7 5 7" /><text class="m" x="552" y="145">chỉ đọc dữ liệu của đúng quán</text>
  <rect class="c" x="1" y="167" width="212" height="92" /><rect class="c" x="223" y="167" width="212" height="92" /><rect class="c" x="445" y="167" width="212" height="92" /><rect class="c" x="667" y="167" width="212" height="92" />
  <g text-anchor="middle"><text class="h" x="107" y="195">Nhà hàng</text><text class="m" x="107" y="219">thêm nguyên liệu, định mức,</text><text class="m" x="107" y="240">tồn kho, ca làm, giờ mở cửa</text>
  <text class="h" x="329" y="195">Đơn hàng</text><text class="m" x="329" y="219">thêm mốc nhận đơn,</text><text class="m" x="329" y="240">nấu xong, lấy hàng</text>
  <text class="h" x="551" y="195">Đánh giá</text><text class="m" x="551" y="219">thêm phản hồi của quán,</text><text class="m" x="551" y="240">ghi rõ tự viết hay từ nháp AI</text>
  <text class="h" x="773" y="195">Thanh toán</text><text class="m" x="773" y="219">thêm khuyến mãi theo</text><text class="m" x="773" y="240">khung giờ, ngày trong tuần</text></g>
  <path class="a" d="M329 163v-16H107v16m-5-7 5 7 5-7" /><text class="m" x="122" y="138">đơn giao xong → trừ kho (Kafka)</text>
</svg>

<div class="g3 mt">
  <div class="box"><h3>Mã nguồn tính số</h3><p>Mọi con số từ truy vấn hoặc công thức. Mô hình ngôn ngữ không tự tính.</p></div>
  <div class="box"><h3>Quán nào thấy quán đó</h3><p>Mã quán lấy từ tài khoản đăng nhập, không nhận từ người gọi.</p></div>
  <div class="box"><h3>Con người quyết định</h3><p>Không đề xuất nào tự chạy. Tắt Gemini, hệ thống vẫn trả lời bằng luật.</p></div>
</div>

<p class="source">Sự kiện được ghi cùng giao dịch với dữ liệu rồi mới gửi lên Kafka (mẫu Transactional Outbox): Richardson (2018)</p>

<!--
**08:40 – 09:55 · Kiến trúc của Advisor**

[Chuyển slide 9. Đi theo mũi tên từ trái sang phải, rồi xuống hàng dưới, rồi ba nguyên tắc.]

Đây là chỗ đứng của Advisor. Chủ quán mở ứng dụng, yêu cầu đi qua cổng API đến Advisor, là dịch vụ viết bằng Python. Advisor **chỉ đọc** dữ liệu của bốn dịch vụ bên dưới, tính toán, rồi trả kết quả. Khi cần đọc hiểu câu chữ hoặc diễn đạt thì mới gọi Gemini, và đây là nơi duy nhất gọi ra bên ngoài.

Ở hàng dưới là những gì nhóm bổ sung cho bốn dịch vụ cũ. Đáng chú ý là khi đơn giao xong, dịch vụ đơn hàng phát một sự kiện qua Kafka để dịch vụ nhà hàng **tự trừ nguyên liệu** theo định mức. Sự kiện được ghi cùng lúc với dữ liệu nên không bị mất; nhận trùng thì cũng không trừ hai lần.

Ba nguyên tắc ở dưới là xương sống của thiết kế. Một, **mã nguồn tính số**, mô hình ngôn ngữ không tự tính. Hai, quán nào chỉ thấy dữ liệu của quán đó. Ba, **con người quyết định**, không đề xuất nào tự chạy; và nếu tắt Gemini thì hệ thống vẫn trả lời được bằng luật có sẵn.
-->

---

<p class="stage">2 · Hệ thống</p>

# Tám chức năng, mỗi chức năng trả lời một câu hỏi

<div class="tbl" style="--cols: 1.55fr 1.5fr 1.55fr 1.35fr">
  <div><span>Chủ quán hỏi</span><span>Chức năng trả lời</span><span>Phương pháp</span><span>Dựa trên</span></div>
  <div><span>Mai nấu bao nhiêu phần?</span><span>Dự báo và số phần nên chuẩn bị</span><span>LightGBM, newsvendor</span><span>Ke (2017); Khouja (1999)</span></div>
  <div><span>Nhập gì, chốt trước mấy giờ?</span><span>Kho và gợi ý nhập hàng</span><span>Định mức, mức cần có</span><span>Silver, Pyke, Thomas (2016)</span></div>
  <div><span>Kho có thất thoát không?</span><span>Đối chiếu kiểm kê</span><span>Cộng dồn độ lệch (CUSUM)</span><span>Page (1954)</span></div>
  <div><span>Khách đang chê gì?</span><span>Phân tích đánh giá, nháp trả lời</span><span>13 mã vấn đề, kiểm định z</span><span>VLSP (2018)</span></div>
  <div><span>Có nên giảm giá món này?</span><span>Độ nhạy giá, khuyến mãi</span><span>Hồi quy log–log</span><span>MacKinnon, White (1985)</span></div>
  <div><span>Giữ món nào, ghép món nào?</span><span>Ma trận thực đơn, combo</span><span>Bán chạy × lãi; lift</span><span>Kasavana, Smith (1982)</span></div>
  <div><span>Mở cửa giờ nào?</span><span>Phân tích giờ mở cửa</span><span>Lãi mỗi giờ so với tiền ca</span><span>Nhóm đề xuất</span></div>
  <div class="focus"><span>Tóm lại hôm nay làm gì?</span><span>Bản tin sáng và hỏi đáp</span><span>Gemini, phản biện bằng mã</span><span>Yao và cộng sự (2023)</span></div>
</div>

<div class="takeaway mt">Các chức năng nối với nhau: dự báo số phần → nhân định mức ra nguyên liệu → trừ tồn ra lượng cần nhập → vào bản tin buổi sáng.</div>

<!--
**09:55 – 10:55 · Tám chức năng**

[Chuyển slide 10. Đọc cột đầu như lời chủ quán hỏi; lướt cột “Dựa trên”, không đọc tên tác giả.]

Advisor có tám nhóm chức năng, và mỗi chức năng xuất phát từ một câu hỏi thật của chủ quán. Mai nấu bao nhiêu phần? Nhập gì, chốt trước mấy giờ? Kho có thất thoát không? Khách đang chê gì? Có nên giảm giá món này? Giữ món nào, ghép món nào? Mở cửa giờ nào? Và cuối cùng: tóm lại hôm nay làm gì?

Cột bên phải ghi cơ sở của từng phương pháp. Phần lớn là phương pháp **đã được kiểm chứng lâu năm**; phần của nhóm là nối chúng lại và đo trên cùng một bộ dữ liệu.

Các chức năng này nối với nhau. Dự báo ra số phần, nhân với định mức ra nguyên liệu cần dùng, trừ tồn kho ra lượng cần nhập, rồi tất cả được xếp vào bản tin buổi sáng.
-->

---

<p class="stage">2 · Hệ thống: quản lý nguyên liệu và ca làm</p>

# Muốn AI khuyên được, quán phải có dữ liệu vận hành

<p class="lead">Đồ án 1 chỉ biết quán <b>bán gì</b>. Đồ án 2 thêm trang <b>Kho &amp; vận hành</b> để biết quán <b>nấu bằng gì</b> và <b>tốn bao nhiêu công</b>.</p>

<div class="tbl" style="--cols: 1.15fr 2.2fr 2.2fr">
  <div><span>Sáu mục của trang</span><span>Chủ quán khai hoặc thao tác</span><span>Advisor dùng để làm gì</span></div>
  <div><span><b>Tồn kho nguyên liệu</b></span><span>Nhập hàng, kiểm kê, hủy đồ hỏng</span><span>Biết còn đủ mấy ngày, tìm thất thoát</span></div>
  <div><span><b>Nguyên liệu theo món</b></span><span>Một phần món dùng những gì, bao nhiêu, hao hụt mấy phần trăm</span><span>Tự trừ kho; đổi số phần thành lượng cần nhập</span></div>
  <div><span><b>Giá vốn món</b></span><span>Giá vốn, độ dễ hỏng, phần thu hồi được khi dư</span><span>Tính số phần nên nấu và lãi từng món</span></div>
  <div><span><b>Giờ mở cửa</b></span><span>Giờ mở, giờ đóng từng thứ, cho phép qua đêm</span><span>Tìm khung đóng cửa mà khách vẫn xem quán</span></div>
  <div><span><b>Ca làm</b></span><span>Thứ, giờ, vị trí, số người, lương mỗi giờ</span><span>Tính tiền công từng giờ, tìm giờ mở mà lỗ</span></div>
  <div><span><b>Ngày nghỉ</b></span><span>Ngày và lý do</span><span>Lưu lịch nghỉ; chưa đưa vào dự báo</span></div>
</div>

<div class="takeaway mt">Quán chỉ cần khai <b>nguyên liệu chính, đắt hoặc dễ hỏng</b>, và khai được ngay lúc sửa món trong thực đơn.</div>

<!--
**10:55 – 12:25 · Trang Kho và vận hành**

[Chuyển slide 11. Đi xuống từng dòng của bảng: quán khai gì, Advisor dùng làm gì.]

Tám chức năng vừa rồi cần dữ liệu mà Đồ án 1 chưa có. Đồ án 1 chỉ biết quán **bán gì**; muốn khuyên nhập hàng hay mở cửa giờ nào thì phải biết quán **nấu bằng gì** và **tốn bao nhiêu công**. Vì vậy nhóm xây thêm trang **Kho và vận hành** cho chủ quán, gồm sáu mục.

Mục một là **tồn kho nguyên liệu**: nhập hàng, kiểm kê, hủy đồ hỏng. Mục hai là **nguyên liệu theo món**, tức là một phần món cần những gì, bao nhiêu. Nhờ mục này hệ thống mới tự trừ kho được, và mới đổi được số phần thành lượng cần nhập. Mục ba là **giá vốn món**, dùng để tính lãi và số phần nên nấu.

Mục bốn là **giờ mở cửa**, mục năm là **ca làm** với số người và lương mỗi giờ, hai mục này để so tiền lãi với tiền công của từng giờ. Mục sáu là **ngày nghỉ**; hiện mới lưu lịch, chưa đưa vào mô hình dự báo.

Nhóm hiểu là chủ quán nhỏ không có thời gian khai hết mọi thứ, nên chỉ cần khai nguyên liệu chính, đắt hoặc dễ hỏng, và khai được ngay lúc sửa món trong thực đơn. Món nào chưa khai thì hệ thống ghi rõ là “chưa khai”.
-->

---

<p class="stage">2 · Hệ thống: quản lý nguyên liệu</p>

# Kho nguyên liệu: khai một lần, sau đó tự trừ theo đơn

<div class="g2" style="grid-template-columns: 1fr 1.12fr">
  <div class="box">
    <h3>Định mức: một phần Gà sốt cay cần gì</h3>
    <div class="tbl tight" style="--cols: 1.2fr 1fr 1.25fr;margin-top:0.35rem">
      <div><span>Nguyên liệu</span><span class="r">Một phần</span><span class="r">Đơn 2 phần trừ</span></div>
      <div><span>Đùi gà</span><span class="r">180 g</span><span class="r"><b>370,8 g</b></span></div>
      <div><span>Bột chiên</span><span class="r">60 g</span><span class="r">123,6 g</span></div>
      <div><span>Dầu ăn</span><span class="r">40 ml</span><span class="r">82,4 ml</span></div>
      <div><span>Sốt cay</span><span class="r">40 ml</span><span class="r">82,4 ml</span></div>
      <div><span>Hộp giấy</span><span class="r">1 cái</span><span class="r">2,06 cái</span></div>
    </div>
    <p style="margin-top:0.45rem">180 × 2 × (1 + 3% hao hụt) = 370,8 g</p>
  </div>
  <div class="box">
    <h3>Tồn kho thay đổi theo bốn việc</h3>
    <div class="tbl tight" style="--cols: 1.35fr 0.75fr 1.6fr;margin-top:0.35rem">
      <div><span>Việc</span><span>Tồn</span><span>Ai làm</span></div>
      <div><span>Nhập hàng</span><span><b>cộng</b></span><span>Chủ quán bấm khi hàng về</span></div>
      <div class="focus"><span><b>Đơn giao xong</b></span><span><b>trừ</b></span><span><b>Hệ thống tự trừ</b></span></div>
      <div><span>Hủy đồ hỏng</span><span><b>trừ</b></span><span>Chủ quán bấm, để không lẫn với mất mát</span></div>
      <div><span>Kiểm kê</span><span><b>đặt lại</b></span><span>Chủ quán đếm và nhập số thật</span></div>
    </div>
    <p style="margin-top:0.45rem">Việc nào cũng ghi thành một dòng nhật ký, không sửa đè, nên tra lại được.</p>
  </div>
</div>

<div class="flow mt">
  <div class="box"><b>Tài xế giao xong</b><p>Dịch vụ Đơn hàng ghi sự kiện cùng lúc với đơn</p></div><span class="arr">→</span>
  <div class="box"><b>Kafka</b><p>Chuyển tin; dịch vụ kia tạm ngừng thì tin vẫn chờ</p></div><span class="arr">→</span>
  <div class="box focus"><b>Đơn này trừ chưa?</b><p>Rồi thì bỏ qua, nên tin đến hai lần vẫn chỉ trừ một lần</p></div><span class="arr">→</span>
  <div class="box"><b>Trừ theo định mức</b><p>Cộng dồn mọi món trong đơn rồi trừ từng nguyên liệu</p></div>
</div>

<p class="source">Ghi sự kiện cùng giao dịch (Transactional Outbox): Richardson (2018) · Đã chạy thử toàn tuyến: đặt đơn, giao xong, kho trừ đúng 6 nguyên liệu</p>

<!--
**12:25 – 14:40 · Cơ chế kho nguyên liệu**

[Chuyển slide 12. Khung trái: đọc phép tính đùi gà. Khung phải: bốn việc làm tồn thay đổi. Cuối cùng chỉ chuỗi bốn ô ở dưới.]

Đây là cách kho nguyên liệu hoạt động. Bên trái là **định mức**, giống như công thức nấu ăn viết bằng con số. Một phần Gà sốt cay cần 180 gam đùi gà, 60 gam bột chiên, 40 mi li lít dầu, 40 mi li lít sốt và một hộp giấy. Mỗi dòng có thêm phần trăm **hao hụt chế biến**, ở đây là 3 phần trăm, vì lúc sơ chế luôn mất đi một ít.

Ví dụ khách đặt hai phần. Hệ thống lấy 180 nhân 2, cộng thêm 3 phần trăm, ra gần **371 gam đùi gà** và trừ đúng số đó trong kho. Các nguyên liệu khác tính tương tự. Hộp giấy ra 2,06 cái vì phần hao hụt được tính trung bình, chứ không phải trừ hộp lẻ thật.

Bên phải là bốn việc làm tồn kho thay đổi. **Nhập hàng** thì cộng vào. **Đơn giao xong** thì tự trừ, chủ quán không phải làm gì. **Hủy đồ hỏng** thì trừ, và ghi riêng để không lẫn với mất mát. **Kiểm kê** thì khác: chủ quán đếm kho thật rồi nhập con số đó, hệ thống đặt lại tồn theo số đếm. Mỗi việc là một dòng nhật ký, không sửa đè lên nhau, nên lúc nào cũng tra lại được.

Ở dưới là đường đi của một lần trừ kho. Tài xế bấm giao xong, dịch vụ đơn hàng ghi sự kiện, Kafka chuyển sang dịch vụ nhà hàng. Trước khi trừ, hệ thống hỏi: **đơn này đã trừ chưa?** Nếu rồi thì bỏ qua. Bước hỏi này cần thiết vì Kafka có thể gửi một tin hai lần, và ta không muốn trừ kho hai lần cho một đơn.

Nhóm chọn trừ lúc **giao xong** chứ không trừ lúc đặt, để đơn bị hủy giữa chừng không làm sai kho. Đổi lại, nếu quán đã nấu mà đơn bị hủy thì chủ quán phải tự ghi hủy phần đó.
-->

---

<p class="stage">2 · Hệ thống: ca làm và giờ mở cửa</p>

# Ca làm cho biết mỗi giờ mở cửa tốn bao nhiêu tiền công

<div class="g2" style="grid-template-columns: 1.05fr 1fr">
  <div><img class="fig crop" src="/ui-ca.png" style="height:10.2rem" /><p class="cap">Màn hình khai ca làm, quán Gà Rán Giòn Tan</p></div>
  <div class="box focus">
    <h3>Bước 1 · Tiền công từng giờ</h3>
    <p>Bếp 3 người × 30.000 đ = 90.000 đ<br/>Đóng gói 2 người × 24.000 đ = 48.000 đ</p>
    <p><b>Mỗi giờ tốn 138.000 đ tiền công.</b></p>
    <p>Chỉ cộng ca đang trực giờ đó. Mở từ 10:30 thì giờ 10 chỉ tính nửa: 69.000 đ. Ca qua đêm cũng tính được.</p>
  </div>
</div>

<div class="g2 mt">
  <div class="box"><h3>Bước 2 · Giờ đang mở mà lỗ</h3><p>Lãi gộp trung bình của giờ đó <b>thấp hơn 90% tiền công</b> thì nêu tên. Ví dụ quán Cơm gà G lúc 14 giờ: lãi gộp chưa tới 100 đ, tiền công 80.000 đ.</p></div>
  <div class="box"><h3>Bước 3 · Giờ đang đóng mà có khách tìm</h3><p>Lượt xem lúc đóng cửa × tỷ lệ xem thành đơn cùng giờ lúc mở. Ví dụ quán Cơm tấm B, 21 giờ thứ Sáu: 37,5 lượt xem, khoảng <b>2,2 đơn mỗi tuần</b>.</p></div>
</div>

<div class="takeaway mt">Hệ thống <b>chỉ nêu số để cân nhắc</b>, không tự xếp ca. Giờ vắng có khi vẫn cần người sơ chế.</div>

<p class="source">Cách tính do nhóm đề xuất. Dùng 8 tuần gần nhất. Lượt xem theo giờ hiện lấy từ bộ mô phỏng.</p>

<!--
**14:40 – 16:45 · Cơ chế ca làm và giờ mở cửa**

[Chuyển slide 13. Chỉ ảnh màn hình trước, rồi đi bước 1, 2, 3.]

Tiếp theo là ca làm. Trên màn hình, mỗi dòng là một ca: thứ mấy, từ giờ nào đến giờ nào, vị trí bếp, đóng gói hay thu ngân, mấy người, lương mỗi giờ bao nhiêu. Mục đích không phải để chấm công, mà để biết **mỗi giờ mở cửa tốn bao nhiêu tiền công**.

Bước một là tính tiền công. Quán Gà Rán Giòn Tan có 3 người bếp, mỗi người 30 nghìn, và 2 người đóng gói, mỗi người 24 nghìn. Cộng lại, mỗi giờ mở cửa tốn **138 nghìn đồng** tiền công. Hệ thống chỉ cộng những ca đang trực ở giờ đó; quán mở từ 10 giờ 30 thì giờ thứ 10 chỉ tính một nửa.

Bước hai là tìm **giờ đang mở mà lỗ**: lãi gộp trung bình của giờ đó thấp hơn 90 phần trăm tiền công thì nêu ra. Ví dụ quán Cơm gà G lúc 2 giờ chiều gần như không có đơn, lãi gộp chưa tới 100 đồng, trong khi tiền công là 80 nghìn.

Bước ba thì ngược lại, tìm **giờ đang đóng mà có khách tìm**. Lấy số lượt xem quán lúc đóng cửa, nhân với tỷ lệ người xem trở thành người đặt ở cùng giờ khi quán mở. Quán Cơm tấm B lúc 9 giờ tối thứ Sáu có hơn 37 lượt xem mỗi tuần, ước khoảng **2 đơn mỗi tuần** bị bỏ lỡ.

Hệ thống không tự xếp ca và không khuyên cắt người, chỉ đưa con số để cân nhắc. Giờ vắng có khi vẫn cần người để sơ chế, và điều đó chỉ chủ quán biết. Em cũng nói thêm là lượt xem theo giờ hiện lấy từ bộ mô phỏng, ứng dụng thật chưa ghi lại.
-->

---

<p class="stage">2 · Hệ thống</p>

# Chủ quán mở máy buổi sáng sẽ thấy gì

<div class="g2" style="grid-template-columns: 1fr 1.18fr">
  <div><img class="fig crop" src="/ui-1.png" style="height:21.2rem" /><p class="cap"><b>1 · Bản tin và việc nên làm.</b> Việc gấp nằm trên. Bấm “Đã áp dụng” hoặc “Bỏ qua”, hệ thống lưu lại.</p></div>
  <div style="display:grid;gap:0.6rem;align-content:start">
    <div class="box">
      <h3>2 · Hôm nay nấu bao nhiêu phần</h3>
      <div class="tbl tight" style="--cols: 1.7fr 1.3fr 0.9fr 0.9fr">
        <div><span>Món</span><span class="r">Dự báo</span><span class="r">Nên nấu</span><span class="r">Đang làm</span></div>
        <div><span>Gà sốt cay</span><span class="r">24 (14–37)</span><span class="r"><b>29</b></span><span class="r">26</span></div>
        <div><span>Gà rán truyền thống</span><span class="r">14 (7–22)</span><span class="r"><b>17</b></span><span class="r">11</span></div>
        <div><span>Khoai tây chiên</span><span class="r">14 (8–23)</span><span class="r"><b>17</b></span><span class="r">14</span></div>
      </div>
    </div>
    <div><img class="fig" src="/ui-chat.png" style="width:100%" /><p class="cap"><b>3 · Hỏi đáp.</b> Dưới câu trả lời ghi đã đối chiếu bao nhiêu con số, lấy từ nguồn nào.</p></div>
  </div>
</div>

<p class="source">Giao diện thật, kết quả thật của dịch vụ AI; bước đăng nhập giả lập khi chụp. Quán mô phỏng “Gà Rán Giòn Tan”, 09/12/2026</p>

<!--
**16:45 – 18:00 · Giao diện chủ quán**

[Chuyển slide 14. Chỉ theo số 1 đến 3. Nếu demo trực tiếp thì mở ứng dụng ở đây.]

Ghép tất cả lại, đây là những gì chủ quán thấy khi mở máy buổi sáng. Phần một là bản tin và danh sách việc nên làm, việc gấp nằm trên. Việc đầu tiên ở đây là đùi gà hao hụt bất thường: thấp hơn tồn trên giấy khoảng **11 phần trăm** lượng đã dùng, trong khi trước đó thường chỉ 3 phần trăm. Kèm theo là ba việc cần kiểm tra. Mỗi mục có nút “Đã áp dụng” và “Bỏ qua”, và lựa chọn được lưu lại để sau này đo xem lời khuyên nào có ích.

Phần hai là số phần nên nấu. Ví dụ Gà sốt cay: dự báo bán 24 phần, dao động từ 14 đến 37, và nên nấu **29 phần**. Bên cạnh luôn có cột “đang làm” để chủ quán so với thói quen của mình.

Phần ba là ô hỏi đáp. Chủ quán hỏi bằng lời của mình, và dưới câu trả lời có ghi **đã đối chiếu bao nhiêu con số, lấy từ nguồn nào**.
-->

---

<p class="stage">3 · Dữ liệu</p>

# Dữ liệu mô phỏng có đáp án ẩn, vì Eatzy chưa có người dùng thật

<div class="g2" style="grid-template-columns: 1.25fr 1fr">
  <div class="tbl tight" style="--cols: 6.9rem 1fr">
    <div><span>Loại</span><span>Gồm những gì</span></div>
    <div><span><span class="tag ok">THẬT</span></span><span>Thời tiết theo giờ ở Thủ Đức (Open-Meteo), ngày lễ Việt Nam</span></div>
    <div><span><span class="tag">ƯỚC LƯỢNG</span></span><span>Mùa thi khu làng đại học</span></div>
    <div><span><span class="tag">MÔ PHỎNG</span></span><span>Quán, món, giá, khách, tài xế, đơn, kho, ca làm</span></div>
    <div><span><span class="tag">MÔ PHỎNG</span></span><span>Lời đánh giá, ghép từ mẫu câu, không phải người thật viết</span></div>
  </div>
  <div class="g2" style="gap:0.6rem">
    <div class="stat"><b>15 · 96</b><span>quán và món, thuộc 8 loại quán</span></div>
    <div class="stat"><b>64.800</b><span>đơn trong 99 ngày, 01/09 đến 08/12/2026</span></div>
    <div class="stat"><b>5.812</b><span>đánh giá có lời, trên tổng 6.903</span></div>
    <div class="stat"><b>16.567</b><span>giao dịch kho của 89 nguyên liệu</span></div>
  </div>
</div>

<div class="g2 mt">
  <div class="box focus"><h3>Đáp án ẩn là gì</h3><p>Bộ mô phỏng ghi riêng những điều ngoài đời không ai biết chắc: khách muốn mua mà không mua được, món nào nhạy giá đến đâu, sự cố bắt đầu ngày nào. <b>Advisor không được đọc</b>, chỉ chương trình chấm điểm được đọc.</p></div>
  <div class="box"><h3>Vì sao không cào dữ liệu thật</h3><p>Điều khoản của các nền tảng cấm thu thập tự động; lời đánh giá thuộc về người viết; và dữ liệu cào về không có đơn, giá, tồn kho đi kèm nên không dùng để dự báo được.</p></div>
</div>

<div class="takeaway warn mt"><b>Đọc đúng mức:</b> số đo cho biết hệ thống có tìm lại được điều đã cài sẵn, <b>không phải</b> độ chính xác ngoài đời.</div>

<!--
**18:00 – 19:40 · Dữ liệu**

[Chuyển slide 15. Nói rõ và chậm; đây là chỗ hay bị hỏi nhất. Dừng ở khung cuối.]

Phần ba là dữ liệu, và em xin nói thẳng: Eatzy chưa có người dùng thật, nên số liệu kinh doanh là **dữ liệu mô phỏng**. Phần thật là thời tiết theo giờ ở Thủ Đức và ngày lễ Việt Nam. Còn quán, món, khách, đơn hàng, tồn kho là mô phỏng; lời đánh giá được ghép từ mẫu câu.

Quy mô là 15 quán, 96 món, **64 nghìn 800 đơn** trong 99 ngày, và hơn 5 nghìn 800 đánh giá có lời. Số đơn mỗi giờ phụ thuộc vào thứ trong tuần, giờ trong ngày, ngày lễ, thời tiết, khuyến mãi, uy tín của quán, cộng thêm dao động ngẫu nhiên.

Mô phỏng có một lợi thế mà dữ liệu thật không có, đó là **đáp án ẩn**. Bộ mô phỏng ghi riêng những điều ngoài đời không ai biết chắc: khách muốn mua mà không mua được bao nhiêu, sự cố bắt đầu từ ngày nào. Advisor không được đọc phần này, chỉ chương trình chấm điểm được đọc, giống như giáo viên giữ đáp án.

Nhóm không cào đánh giá từ các nền tảng vì điều khoản cấm, và dữ liệu cào về cũng không có đơn hàng, tồn kho đi kèm. Vì vậy, mong thầy đọc các kết quả sau đúng mức: chúng cho biết hệ thống có **tìm lại được điều đã cài sẵn** hay không, chứ không phải độ chính xác ngoài đời.
-->

---

<p class="stage">3 · Dữ liệu: phân tích tương quan</p>

# Nhu cầu liên quan đến điều gì? Nhìn dữ liệu trước khi làm mô hình

<div class="g3" style="grid-template-columns: 1fr 1.12fr 1.12fr">
  <div class="bars">
    <h3>Theo thứ, so với trung bình</h3>
    <div class="dv neg"><span>Thứ Hai</span><em><i style="--w:39.3"></i></em><b>−5,5%</b></div>
    <div class="dv neg"><span>Thứ Ba</span><em><i style="--w:30.7"></i></em><b>−4,3%</b></div>
    <div class="dv neg"><span>Thứ Tư</span><em><i style="--w:12.1"></i></em><b>−1,7%</b></div>
    <div class="dv neg"><span>Thứ Năm</span><em><i style="--w:1.4"></i></em><b>−0,2%</b></div>
    <div class="dv"><span>Thứ Sáu</span><em><i style="--w:41.4"></i></em><b>+5,8%</b></div>
    <div class="dv"><span>Thứ Bảy</span><em><i style="--w:42.1"></i></em><b>+5,9%</b></div>
    <div class="dv neg"><span>Chủ nhật</span><em><i style="--w:0.7"></i></em><b>−0,1%</b></div>
    <p class="note">Thứ Sáu, thứ Bảy đông nhất.</p>
  </div>
  <div class="bars">
    <h3>Ngày mưa so với ngày khô</h3>
    <div class="dv"><span>Lẩu Thái</span><em><i style="--w:45.5"></i></em><b>+18,2%</b></div>
    <div class="dv"><span>Quán chay</span><em><i style="--w:41.8"></i></em><b>+16,7%</b></div>
    <div class="dv"><span>Cơm tấm Cô Ba</span><em><i style="--w:40.8"></i></em><b>+16,3%</b></div>
    <div class="dv neg"><span>Trà trái cây</span><em><i style="--w:23.5"></i></em><b>−9,4%</b></div>
    <div class="dv neg"><span>Trà sữa</span><em><i style="--w:25.5"></i></em><b>−10,2%</b></div>
    <div class="dv neg"><span>Hồng trà</span><em><i style="--w:43.8"></i></em><b>−17,5%</b></div>
    <p class="note">Tính chung mọi quán chỉ +1,8%, vì quán tăng quán giảm bù nhau.</p>
  </div>
  <div class="bars">
    <h3>Hệ số tương quan với nhu cầu</h3>
    <div class="dv"><span>Có khuyến mãi</span><em><i style="--w:42.6"></i></em><b>+0,23</b></div>
    <div class="dv"><span>TB cùng thứ</span><em><i style="--w:24.1"></i></em><b>+0,13</b></div>
    <div class="dv"><span>TB 7 ngày</span><em><i style="--w:22.2"></i></em><b>+0,12</b></div>
    <div class="dv neg"><span>Giá bán</span><em><i style="--w:14.8"></i></em><b>−0,08</b></div>
    <div class="dv neg"><span>Nhiệt độ</span><em><i style="--w:9.3"></i></em><b>−0,05</b></div>
    <div class="dv"><span>Lượng mưa</span><em><i style="--w:5.6"></i></em><b>+0,03</b></div>
    <p class="note">0 là không liên quan, 1 là đi cùng hoàn toàn, âm là ngược chiều.</p>
  </div>
</div>

<div class="g3 mt">
  <div class="box"><h3>Mỗi yếu tố đều yếu</h3><p>Mạnh nhất là khuyến mãi, cũng chỉ 0,23. Không yếu tố nào đủ để đoán một mình, nên phải <b>kết hợp trong một mô hình</b>.</p></div>
  <div class="box"><h3>Mưa tác động ngược nhau</h3><p>Quán lẩu đông lên, quán trà vắng đi. Vì vậy <b>mỗi quán có một mô hình riêng</b>, không dùng chung.</p></div>
  <div class="box"><h3>Khuyến mãi kéo nhu cầu</h3><p>Ngày có khuyến mãi bán hơn ngày thường 28%. Không tách ra thì dễ nhầm đó là nhu cầu tự nhiên.</p></div>
</div>

<p class="source">Hệ số Spearman, 9.408 dòng món–ngày của 96 món, mỗi món so với mức trung bình của chính nó. Dữ liệu mô phỏng.</p>

<!--
**19:40 – 21:30 · Phân tích tương quan**

[Chuyển slide 16. Giải thích “tương quan” trước, rồi ba biểu đồ từ trái sang phải, mỗi biểu đồ rút ra một ý ở khung bên dưới.]

Trước khi dựng mô hình, nhóm xem dữ liệu để biết nhu cầu **liên quan đến điều gì**. Đây là phần phân tích tương quan, tức là xem hai đại lượng có tăng giảm cùng nhau hay không. Để so được món bán chạy với món bán chậm, mỗi món được so với mức trung bình của chính nó.

Biểu đồ thứ nhất là theo thứ. Thứ Sáu và thứ Bảy đông hơn trung bình gần 6 phần trăm, còn thứ Hai thấp hơn khoảng 5 phần trăm rưỡi.

Biểu đồ thứ hai thú vị hơn: ngày mưa so với ngày khô. Tính chung cả 15 quán thì mưa chỉ làm nhu cầu tăng 1,8 phần trăm, trông như không có tác dụng. Nhưng tách ra thì quán lẩu tăng **18 phần trăm**, còn quán hồng trà giảm **17 phần trăm rưỡi**. Hai chiều ngược nhau nên triệt tiêu khi tính chung. Vì vậy nhóm làm **mỗi quán một mô hình riêng**.

Biểu đồ thứ ba là hệ số tương quan. Số 0 là không liên quan, số 1 là đi cùng nhau hoàn toàn. Mạnh nhất là khuyến mãi, cũng chỉ **0,23**; giá thì âm, nghĩa là giá cao hơn thường ngày thì bán ít đi. Kết luận: không yếu tố nào đủ mạnh để đoán một mình, nên phải kết hợp chúng trong một mô hình.

Vì là dữ liệu mô phỏng, các mối liên hệ này do nhóm đặt vào khi sinh dữ liệu. Phần phân tích cho thấy chúng thực sự hiện ra trong số liệu, và mô hình có cái để học.
-->

---

<p class="stage">4 · Phương pháp: dự báo (bước 1)</p>

# Bù nhu cầu bị che: hết món không có nghĩa là hết khách

<div class="g2" style="grid-template-columns: 1.35fr 1fr">
  <div class="box" style="padding:0.8rem 0.9rem 0.5rem">
    <svg class="dia" viewBox="0 0 520 268" role="img" aria-label="Minh họa: số phần theo giờ, món hết lúc 18 giờ nên phần nhu cầu sau đó không được ghi nhận.">
      <g fill="#2f5bea"><rect x="22" y="176" width="32" height="40" rx="3"/><rect x="62" y="136" width="32" height="80" rx="3"/><rect x="102" y="116" width="32" height="100" rx="3"/><rect x="142" y="156" width="32" height="60" rx="3"/><rect x="182" y="196" width="32" height="20" rx="3"/><rect x="222" y="196" width="32" height="20" rx="3"/><rect x="262" y="176" width="32" height="40" rx="3"/><rect x="302" y="136" width="32" height="80" rx="3"/></g>
      <g fill="#fff" stroke="#6b7685" stroke-width="1.5" stroke-dasharray="4 3"><rect x="342" y="116" width="32" height="100" rx="3"/><rect x="382" y="136" width="32" height="80" rx="3"/><rect x="422" y="176" width="32" height="40" rx="3"/><rect x="462" y="196" width="32" height="20" rx="3"/></g>
      <path class="a" d="M14 216h490" /><path d="M338 34v182" stroke="#b4441c" stroke-width="1.8" stroke-dasharray="6 4" />
      <text x="330" y="48" text-anchor="end" font-weight="800" fill="#b4441c">18 giờ: hết món</text>
      <text x="170" y="92" text-anchor="middle" font-weight="800">Bán được 22 phần</text><text x="428" y="92" text-anchor="middle" font-weight="800">Bị che</text>
      <g class="m" text-anchor="middle"><text x="38" y="236">10h</text><text x="118" y="236">12h</text><text x="198" y="236">14h</text><text x="278" y="236">16h</text><text x="358" y="236">18h</text><text x="438" y="236">20h</text></g>
      <text class="m" x="260" y="260" text-anchor="middle">Hình minh họa, không phải số đo</text>
    </svg>
  </div>
  <div style="display:grid;gap:0.7rem;align-content:start">
    <div class="box"><h3>Nói dễ hiểu</h3><p>Nhìn số bán, máy tưởng khách chỉ cần 22 phần. Thực ra khách tối vẫn muốn mua, chỉ là không còn gì để bán.</p></div>
    <div class="box focus"><h3>Cách bù</h3><p>Theo nhịp đơn thường ngày của quán, tới 18 giờ mới qua <b>65%</b> lượng đơn.<br/>Nhu cầu ước lượng = 22 ÷ 0,65 ≈ <b>34 phần</b>.</p><p>Chỉ bù tối đa gấp 3 lần số bán.</p></div>
  </div>
</div>

<div class="takeaway mt">Mục đích: cắt vòng lặp <b>“bán ít → nấu ít → hết sớm → bán ít hơn”</b>.</div>

<p class="source">Ước lượng nhu cầu khi không thấy lượng bán bị mất: Agrawal và Smith (1996). Nhóm dùng cách đơn giản hơn, theo tỷ trọng đơn từng giờ.</p>

<!--
**21:30 – 22:40 · Bù nhu cầu bị che**

[Chuyển slide 17. Chỉ vào vạch 18 giờ, rồi các cột nét đứt. Nếu chia hai người trình bày thì đổi người ở đây.]

Sang phần phương pháp. Việc đầu tiên trước khi dự báo là hiểu cho đúng dữ liệu. Trên hình, cột xanh là số phần bán được theo giờ. Đến 18 giờ thì hết món. Máy nhìn vào sẽ tưởng khách chỉ cần 22 phần. Thực ra những cột nét đứt là khách **vẫn muốn mua mà không còn để bán**. Trong nghiên cứu, hiện tượng này gọi là nhu cầu bị che.

Cách bù rất dễ hiểu. Nhìn nhịp đơn thường ngày của quán, tới 18 giờ mới qua khoảng 65 phần trăm lượng đơn. Vậy nhu cầu cả ngày ước lượng bằng 22 chia 0,65, khoảng **34 phần**. Nhóm chặn mức bù tối đa gấp ba lần, để những ngày hết quá sớm không bị phóng đại.

Nếu bỏ qua bước này thì hệ thống rơi vào vòng lặp: bán ít nên khuyên nấu ít, nấu ít nên hết sớm, rồi lại càng bán ít hơn.
-->

---

<p class="stage">4 · Phương pháp: dự báo (bước 2)</p>

# Nhu cầu mỗi món liên quan đến những gì

<div class="flow" style="align-items:stretch">
  <div class="box" style="flex:2.5;text-align:left;padding:0.75rem 1rem">
    <b>17 yếu tố, đều biết trước ngày cần dự báo</b>
    <ul>
      <li><b>Lịch:</b> thứ, ngày trong tháng, lễ, rằm, mùa thi</li>
      <li><b>Thời tiết:</b> lượng mưa, số giờ mưa, nhiệt độ</li>
      <li><b>Giá:</b> đang đắt hay rẻ hơn thường ngày, có khuyến mãi không</li>
      <li><b>Gần đây bán thế nào:</b> trung bình 7 ngày, trung bình cùng thứ</li>
      <li><b>Sự kiện và món:</b> tối có trận bóng đá không, là món nào</li>
    </ul>
  </div>
  <span class="arr">→</span>
  <div class="box focus" style="flex:1.35"><b>LightGBM</b><p>Nhiều cây quyết định nhỏ, cây sau sửa phần sai của cây trước.</p><p>Mỗi quán một mô hình riêng.</p></div>
  <span class="arr">→</span>
  <div class="box" style="flex:1.45"><b>Khoảng dự báo</b><p>Không chỉ một số mà cả mức thấp, giữa, cao.</p><p>Gà sốt cay:<br/><b>14 – 24 – 37 phần</b></p></div>
</div>

<div class="g2 mt">
  <div class="box"><h3>Liên quan chưa chắc là nguyên nhân</h3><p>Trời mưa mà bán ít có thể vì hôm đó là thứ Hai. Vì vậy các yếu tố được đưa vào cùng lúc, và CH1 đo riêng phần đóng góp của thời tiết bằng cách bỏ nó ra.</p></div>
  <div class="box"><h3>Vì sao chọn LightGBM, không chọn học sâu</h3><p>Mỗi món chỉ có khoảng 100 ngày lịch sử. Ở cuộc thi M5, đội thắng và gần như cả 50 đội đầu đều dùng LightGBM.</p></div>
</div>

<div class="takeaway mt">Khoảng dự báo quan trọng hơn con số giữa: nó cho chủ quán biết <b>nên phòng cho ngày đông đến mức nào</b>.</div>

<p class="source">Ke và cộng sự (2017) · Makridakis và cộng sự (2022) · Mưa, nhiệt độ ảnh hưởng đơn giao đồ ăn trên Meituan: Liu, Wang, Zhao (2022)</p>

<!--
**22:40 – 24:10 · Mô hình dự báo**

[Chuyển slide 18. Đi từ trái sang phải: yếu tố, mô hình, khoảng dự báo.]

Bước tiếp theo là kết hợp các mối liên quan vừa thấy vào một mô hình. Nhóm dùng **17 yếu tố**, chia thành: lịch, thời tiết, giá, tình hình bán gần đây, sự kiện, và bản thân món đó. Nguyên tắc là yếu tố nào cũng phải **biết trước** ngày cần dự báo, nếu không thì là nhìn trộm tương lai.

Mô hình là LightGBM. Có thể hình dung nó gồm rất nhiều cây quyết định nhỏ, cây sau sửa phần sai của cây trước. Nhóm chọn nó thay vì học sâu vì mỗi món chỉ có khoảng 100 ngày lịch sử, quá ít cho mô hình lớn. Trong cuộc thi M5, đội thắng và gần như toàn bộ nhóm 50 đội đầu cũng dùng LightGBM.

Kết quả không phải một con số mà là **một khoảng**. Ví dụ Gà sốt cay: thấp là 14, giữa là 24, cao là 37 phần. Khoảng này giúp chủ quán biết nên phòng cho ngày đông đến đâu.

Em xin lưu ý: có liên quan chưa chắc là nguyên nhân. Trời mưa mà bán ít có thể vì hôm đó là thứ Hai. Nên các yếu tố được đưa vào cùng lúc, và ở câu hỏi một, nhóm bỏ riêng thời tiết ra để đo đúng phần đóng góp của nó.
-->

---

<p class="stage">4 · Phương pháp: số phần nên nấu</p>

# Newsvendor: cân giữa thiếu hàng và thừa hàng

<div class="g2" style="grid-template-columns: 1.35fr 1fr">
  <div class="box" style="padding:0.7rem 0.9rem 0.4rem">
    <svg class="dia" viewBox="0 0 520 246" role="img" aria-label="Phân phối số phần khách muốn mua: mức thấp 14, giữa 24, nên nấu 29, cao 37."><rect x="20.0" y="190.0" width="7.2" height="0.0" fill="#2f5bea"/><rect x="29.2" y="189.9" width="7.2" height="0.1" fill="#2f5bea"/><rect x="38.4" y="189.7" width="7.2" height="0.3" fill="#2f5bea"/><rect x="47.6" y="189.2" width="7.2" height="0.8" fill="#2f5bea"/><rect x="56.8" y="188.0" width="7.2" height="2.0" fill="#2f5bea"/><rect x="66.0" y="186.1" width="7.2" height="3.9" fill="#2f5bea"/><rect x="75.2" y="183.0" width="7.2" height="7.0" fill="#2f5bea"/><rect x="84.4" y="178.5" width="7.2" height="11.5" fill="#2f5bea"/><rect x="93.6" y="172.6" width="7.2" height="17.4" fill="#2f5bea"/><rect x="102.8" y="165.1" width="7.2" height="24.9" fill="#2f5bea"/><rect x="112.0" y="156.2" width="7.2" height="33.8" fill="#2f5bea"/><rect x="121.2" y="146.1" width="7.2" height="43.9" fill="#2f5bea"/><rect x="130.4" y="135.2" width="7.2" height="54.8" fill="#2f5bea"/><rect x="139.6" y="123.7" width="7.2" height="66.3" fill="#2f5bea"/><rect x="148.8" y="112.2" width="7.2" height="77.8" fill="#2f5bea"/><rect x="158.0" y="101.1" width="7.2" height="88.9" fill="#2f5bea"/><rect x="167.2" y="90.8" width="7.2" height="99.2" fill="#2f5bea"/><rect x="176.4" y="81.6" width="7.2" height="108.4" fill="#2f5bea"/><rect x="185.6" y="73.9" width="7.2" height="116.1" fill="#2f5bea"/><rect x="194.8" y="67.8" width="7.2" height="122.2" fill="#2f5bea"/><rect x="204.0" y="63.4" width="7.2" height="126.6" fill="#2f5bea"/><rect x="213.2" y="60.8" width="7.2" height="129.2" fill="#2f5bea"/><rect x="222.4" y="60.0" width="7.2" height="130.0" fill="#2f5bea"/><rect x="231.6" y="60.8" width="7.2" height="129.2" fill="#2f5bea"/><rect x="240.8" y="63.1" width="7.2" height="126.9" fill="#2f5bea"/><rect x="250.0" y="66.7" width="7.2" height="123.3" fill="#2f5bea"/><rect x="259.2" y="71.5" width="7.2" height="118.5" fill="#2f5bea"/><rect x="268.4" y="77.1" width="7.2" height="112.9" fill="#2f5bea"/><rect x="277.6" y="83.5" width="7.2" height="106.5" fill="#2f5bea"/><rect x="286.8" y="90.3" width="7.2" height="99.7" fill="#2f5bea"/><rect x="296.0" y="97.4" width="7.2" height="92.6" fill="#c3cad4"/><rect x="305.2" y="104.7" width="7.2" height="85.3" fill="#c3cad4"/><rect x="314.4" y="111.9" width="7.2" height="78.1" fill="#c3cad4"/><rect x="323.6" y="119.0" width="7.2" height="71.0" fill="#c3cad4"/><rect x="332.8" y="125.9" width="7.2" height="64.1" fill="#c3cad4"/><rect x="342.0" y="132.4" width="7.2" height="57.6" fill="#c3cad4"/><rect x="351.2" y="138.6" width="7.2" height="51.4" fill="#c3cad4"/><rect x="360.4" y="144.3" width="7.2" height="45.7" fill="#c3cad4"/><rect x="369.6" y="149.7" width="7.2" height="40.3" fill="#c3cad4"/><rect x="378.8" y="154.5" width="7.2" height="35.5" fill="#c3cad4"/><rect x="388.0" y="159.0" width="7.2" height="31.0" fill="#c3cad4"/><rect x="397.2" y="163.0" width="7.2" height="27.0" fill="#c3cad4"/><rect x="406.4" y="166.6" width="7.2" height="23.4" fill="#c3cad4"/><rect x="415.6" y="169.7" width="7.2" height="20.3" fill="#c3cad4"/><rect x="424.8" y="172.6" width="7.2" height="17.4" fill="#c3cad4"/><rect x="434.0" y="175.1" width="7.2" height="14.9" fill="#c3cad4"/><rect x="443.2" y="177.2" width="7.2" height="12.8" fill="#c3cad4"/><rect x="452.4" y="179.1" width="7.2" height="10.9" fill="#c3cad4"/><rect x="461.6" y="180.8" width="7.2" height="9.2" fill="#c3cad4"/><rect x="470.8" y="182.2" width="7.2" height="7.8" fill="#c3cad4"/><rect x="480.0" y="183.4" width="7.2" height="6.6" fill="#c3cad4"/><rect x="489.2" y="184.5" width="7.2" height="5.5" fill="#c3cad4"/><rect x="498.4" y="185.4" width="7.2" height="4.6" fill="#c3cad4"/><path class="a" d="M14 190h492"/><path d="M152.4 88V190" stroke="#5c6675" stroke-width="1.6" stroke-dasharray="4 3"/><text x="148" y="86" text-anchor="end" fill="#5c6675" font-weight="600">thấp 14</text><path d="M244.4 48V190" stroke="#1b2430" stroke-width="1.6" stroke-dasharray="4 3"/><text x="244.4" y="42" text-anchor="middle" fill="#1b2430" font-weight="600">giữa 24</text><path d="M290.4 26V190" stroke="#2f5bea" stroke-width="1.6" stroke-dasharray="4 3"/><text x="290.4" y="20" text-anchor="middle" fill="#2f5bea" font-weight="800">nên nấu 29</text><path d="M364.0 102V190" stroke="#5c6675" stroke-width="1.6" stroke-dasharray="4 3"/><text x="364.0" y="96" text-anchor="middle" fill="#5c6675" font-weight="600">cao 37</text><g class="m" text-anchor="middle"><text x="23.6" y="208">0</text><text x="115.6" y="208">10</text><text x="207.6" y="208">20</text><text x="299.6" y="208">30</text><text x="391.6" y="208">40</text><text x="483.59999999999997" y="208">50</text><text x="260" y="232">Số phần khách muốn mua trong ngày; cột càng cao càng dễ xảy ra</text></g></svg>
  </div>
  <div style="display:grid;gap:0.65rem;align-content:start">
    <div class="box"><h3>Ví dụ món Gà sốt cay</h3><ul><li>Thiếu một phần: mất lãi <b>44.800 đ</b></li><li>Thừa một phần: mất vốn <b>20.200 đ</b></li></ul></div>
    <div class="box focus"><h3>Công thức</h3><p>τ = 44.800 ÷ (44.800 + 20.200) = <b>0,69</b></p><p>Nấu đủ cho 69% số ngày: <b>29 phần</b>, cao hơn mức giữa là 24, vì thiếu đắt hơn thừa.</p></div>
  </div>
</div>

<div class="g2 mt">
  <div class="box"><h3>Vì sao có tên “người bán báo”</h3><p>Sáng phải lấy báo trước khi biết bán được bao nhiêu. Báo ế thì bỏ, thiếu báo thì mất khách. Món ăn trong ngày cũng vậy.</p></div>
  <div class="box"><h3>Phải dùng đúng đường phân phối</h3><p>Bản đầu của nhóm nối thẳng ba mức thấp, giữa, cao nên ra 31 phần, khuyên nấu dư. Dùng đúng phân phối thì ra 29. Phần kết quả sẽ cho thấy khác biệt.</p></div>
</div>

<p class="source">Khouja (1999) · Huber và cộng sự (2019) · Phân phối nhị thức âm cho dữ liệu đếm: Agrawal và Smith (1996)</p>

<!--
**24:10 – 25:35 · Newsvendor**

[Chuyển slide 19. Chỉ vạch giữa 24, rồi vạch 29 trên biểu đồ.]

Biết khoảng dự báo rồi, vậy nên nấu bao nhiêu? Nhóm dùng bài toán kinh điển tên là **newsvendor, người bán báo**. Buổi sáng người bán phải lấy báo trước khi biết bán được bao nhiêu; lấy dư thì ế, lấy thiếu thì mất khách. Món ăn trong ngày cũng y như vậy.

Lấy ví dụ Gà sốt cay. Thiếu một phần thì mất tiền lãi, gần 45 nghìn đồng. Thừa một phần thì mất tiền vốn, khoảng 20 nghìn đồng. Vì thiếu đắt hơn thừa, công thức khuyên nấu đủ cho **69 phần trăm** số ngày, tức **29 phần**, cao hơn mức giữa là 24.

Trên biểu đồ, mỗi cột là khả năng khách muốn mua đúng bấy nhiêu phần. Phần tô xanh là những ngày mà 29 phần là đủ bán.

Em xin kể thêm một chuyện. Bản đầu tiên của nhóm chỉ nối thẳng ba mức thấp, giữa, cao rồi lấy điểm ở giữa, nên ra 31 phần, tức là khuyên nấu dư. Khi rà lại nhóm mới phát hiện và sửa để dùng đúng đường phân phối. Khác biệt nghe nhỏ, nhưng ở phần kết quả thầy sẽ thấy nó **đảo ngược kết luận**.
-->

---

<p class="stage">4 · Phương pháp: nhập nguyên liệu</p>

# Từ số phần nên nấu ra lượng nguyên liệu cần nhập

<div class="g2" style="grid-template-columns: 1.15fr 1fr">
  <div class="tbl" style="--cols: 2.2fr 1fr">
    <div><span>Ví dụ: khoai tây của quán Gà Rán Giòn Tan</span><span class="r"></span></div>
    <div><span>Dùng mỗi ngày = tổng (số phần × định mức × (1 + hao hụt))</span><span class="r"><b>5.377 g</b></span></div>
    <div><span>Số ngày phải đủ = 2 ngày giao + 2 ngày dự phòng + 1</span><span class="r"><b>5 ngày</b></span></div>
    <div><span>Mức cần có = 5.377 × 5</span><span class="r"><b>26.883 g</b></span></div>
    <div><span>Trong kho đang còn, đủ khoảng 1,5 ngày</span><span class="r"><b>8.285 g</b></span></div>
    <div><span>Còn thiếu</span><span class="r"><b>18.598 g</b></span></div>
    <div class="focus"><span><b>Gợi ý đặt</b>, làm tròn theo gói của nhà cung cấp</span><span class="r"><b>19.000 g</b></span></div>
    <div><span>Tiền dự kiến; chốt đơn trước 17:00</span><span class="r"><b>532.000 đ</b></span></div>
  </div>
  <div style="display:grid;gap:0.7rem;align-content:start">
    <div class="box"><h3>Nói dễ hiểu</h3><p>Giống đổ xăng: không đợi cạn mới đổ, mà đổ đủ đi tới lần đổ sau, cộng một ít phòng khi kẹt xe.</p></div>
    <div class="box"><h3>Khi nào gắn nhãn “khẩn”</h3><p>Hàng còn đủ ít hơn thời gian giao cộng nửa ngày. Khoai tây còn 1,5 ngày mà giao mất 2 ngày, nên là khẩn.</p></div>
    <div class="box"><h3>Khi nào báo “coi chừng dư”</h3><p>Đồ có hạn dùng từ 5 ngày trở xuống mà tồn vượt 1,2 lần lượng dùng kịp trong hạn.</p></div>
  </div>
</div>

<div class="takeaway mt">Dùng <b>số phần nên nấu</b>, không dùng số bán dự kiến: chủ quán nấu theo đề xuất thì nguyên liệu phải đủ cho số đó.</div>

<p class="source">Mức cần có (order-up-to): Silver, Pyke, Thomas (2016)</p>

<!--
**25:35 – 26:55 · Gợi ý nhập nguyên liệu**

[Chuyển slide 20. Đọc bảng bên trái từ trên xuống như một phép tính.]

Từ số phần nên nấu, hệ thống suy ra nguyên liệu cần nhập. Em lấy khoai tây làm ví dụ. Cộng lượng khoai của tất cả các món có dùng khoai, mỗi ngày cần khoảng **5 ký 4**.

Hàng giao mất 2 ngày, chủ quán muốn dự phòng 2 ngày, cộng thêm 1 ngày đang bán, nên trong kho phải có đủ cho 5 ngày, tức gần 27 ký. Hiện còn hơn 8 ký, thiếu khoảng 18 ký rưỡi. Làm tròn theo gói của nhà cung cấp thì đặt **19 ký**, hết 532 nghìn đồng, và phải chốt đơn trước 5 giờ chiều.

Cách này gọi là đặt hàng tới mức cần có. Nói đơn giản thì giống đổ xăng: không đợi cạn mới đổ, mà đổ đủ để đi tới lần đổ sau, cộng thêm một ít phòng khi kẹt xe.

Hệ thống còn gắn hai nhãn. “Khẩn” khi hàng còn đủ ít hơn thời gian giao: khoai còn dùng được một ngày rưỡi mà giao mất hai ngày, nên phải đặt ngay. “Coi chừng dư” cho đồ mau hỏng mà tồn quá nhiều so với hạn dùng.
-->

---

<p class="stage">4 · Phương pháp: phát hiện thất thoát</p>

# So kho trên giấy với kho đếm được để tìm chỗ thất thoát

<div class="g2" style="grid-template-columns: 1fr 1.3fr">
  <div style="display:grid;gap:0.7rem;align-content:start">
    <div class="box"><h3>Tồn trên giấy</h3><p>Lần đếm trước + nhập − đã dùng − đã hủy</p></div>
    <div class="box"><h3>Tỷ lệ hao hụt của tuần</h3><p>(Tồn trên giấy − số đếm được) ÷ lượng đã dùng</p></div>
    <div class="box focus"><h3>Cộng dồn độ lệch (CUSUM)</h3><p>Lệch một lần có thể do cân sai. Mỗi tuần, phần lệch cao hơn mức thường của chính nguyên liệu đó được cộng dồn; vượt ngưỡng thì báo.</p></div>
  </div>
  <div class="bars">
    <h3>Đùi gà: hao hụt mỗi tuần (thường 3,3%)</h3>
    <svg class="dia" viewBox="0 0 520 214" role="img" aria-label="Hao hụt đùi gà mỗi tuần: khoảng 2 đến 6 phần trăm tới 22/11, rồi 12 phần trăm ngày 29/11 và 9,7 phần trăm ngày 06/12."><path class="a" d="M14 176h494"/><rect x="22" y="147.25" width="40" height="28.75" rx="3" fill="#8f9aa9"/><text x="42" y="141.25" text-anchor="middle" font-weight="800">2,5%</text><text class="m" x="42" y="196" text-anchor="middle">18/10</text><rect x="84" y="146.1" width="40" height="29.900000000000002" rx="3" fill="#8f9aa9"/><text x="104" y="140.1" text-anchor="middle" font-weight="800">2,6%</text><text class="m" x="104" y="196" text-anchor="middle">25/10</text><rect x="146" y="107" width="40" height="69" rx="3" fill="#8f9aa9"/><text x="166" y="101" text-anchor="middle" font-weight="800">6,0%</text><text class="m" x="166" y="196" text-anchor="middle">01/11</text><rect x="208" y="132.3" width="40" height="43.699999999999996" rx="3" fill="#8f9aa9"/><text x="228" y="126.30000000000001" text-anchor="middle" font-weight="800">3,8%</text><text class="m" x="228" y="196" text-anchor="middle">08/11</text><rect x="270" y="125.4" width="40" height="50.6" rx="3" fill="#8f9aa9"/><text x="290" y="119.4" text-anchor="middle" font-weight="800">4,4%</text><text class="m" x="290" y="196" text-anchor="middle">15/11</text><rect x="332" y="151.85" width="40" height="24.150000000000002" rx="3" fill="#8f9aa9"/><text x="352" y="145.85" text-anchor="middle" font-weight="800">2,1%</text><text class="m" x="352" y="196" text-anchor="middle">22/11</text><rect x="394" y="38" width="40" height="138" rx="3" fill="#2f5bea"/><text x="414" y="32" text-anchor="middle" font-weight="800">12,0%</text><text class="m" x="414" y="196" text-anchor="middle">29/11</text><rect x="456" y="64.45" width="40" height="111.55" rx="3" fill="#2f5bea"/><text x="476" y="58.45" text-anchor="middle" font-weight="800">9,7%</text><text class="m" x="476" y="196" text-anchor="middle">06/12</text></svg>
    <p class="note">Từ 23/11, kịch bản cài sẵn cho đùi gà bị lấy bớt. Lần đếm ngay sau đó (29/11) hệ thống báo.</p>
  </div>
</div>

<div class="g2 mt">
  <div class="box"><h3>Vì sao không dùng một ngưỡng chung</h3><p>Có loại vốn hao nhiều, có loại hao ít. So với chính nó mới công bằng. Cần 6 lần đếm đầu làm mốc.</p></div>
  <div class="box"><h3>Báo “bất thường”, không kết luận “mất trộm”</h3><p>Có thể do định lượng quá tay, nhập thiếu, quên ghi hủy. Bản tin gợi ý kiểm tra lần lượt từng khả năng.</p></div>
</div>

<p class="source">CUSUM: Page (1954). Mức nền là trung vị, độ lệch tính bằng MAD; chỉ báo khi cao hơn nền ít nhất 3 điểm phần trăm.</p>

<!--
**26:55 – 28:25 · Phát hiện thất thoát**

[Chuyển slide 21. Khung trái: ba định nghĩa. Biểu đồ phải: chỉ cột 29/11 cao vọt.]

Cũng từ kho nguyên liệu, hệ thống tìm được chỗ thất thoát. Vì kho tự trừ theo định mức nên lúc nào cũng có con số **tồn trên giấy**: lần đếm trước, cộng hàng nhập, trừ đi phần đã dùng và phần đã hủy. Cuối tuần chủ quán đếm kho thật. Hai con số lệch nhau bao nhiêu, đem chia cho lượng đã dùng, ra tỷ lệ hao hụt của tuần.

Lệch một lần có thể do cân sai, nhưng **lệch cùng một chiều** thì đáng ngờ. Hệ thống cộng dồn phần lệch cao hơn mức bình thường của chính nguyên liệu đó, vượt ngưỡng thì báo. Phương pháp này tên là CUSUM, do Page đề xuất năm 1954 cho kiểm soát chất lượng.

Bên phải là số liệu của đùi gà. Các tuần trước chỉ hao từ 2 đến 6 phần trăm. Từ ngày 23 tháng 11, kịch bản cho đùi gà bị lấy bớt; lần đếm ngày 29 nhảy lên **12 phần trăm** và hệ thống báo ngay ở lần đếm đó.

Lời báo chỉ nói là **bất thường**, không kết luận là mất trộm. Nguyên nhân có thể là định lượng quá tay, nhà cung cấp giao thiếu, hay quên ghi hủy, nên bản tin gợi ý kiểm tra lần lượt từng khả năng.
-->

---

<p class="stage">4 · Phương pháp: đánh giá của khách</p>

# Từ lời chê rời rạc đến việc cần làm

<div class="flow">
  <div class="box"><b>1 · Đọc</b><p>“khoai tây chiên túi ướt nhẹp vì sốt chảy”, 2 sao</p></div><span class="arr">→</span>
  <div class="box"><b>2 · Gắn mã</b><p>Đổ sốt, bao bì. Có 13 mã: nhạt, mặn, trễ, nguội, thiếu món…</p></div><span class="arr">→</span>
  <div class="box focus"><b>3 · So sánh</b><p>Tỷ lệ bị chê 14 ngày gần nhất so với 56 ngày trước đó</p></div><span class="arr">→</span>
  <div class="box"><b>4 · Cảnh báo</b><p>Chỉ báo khi tăng rõ rệt và có ít nhất 4 lượt nhắc</p></div><span class="arr">→</span>
  <div class="box"><b>5 · Hành động</b><p>Nguyên nhân thường gặp, việc nên làm, nháp trả lời khách</p></div>
</div>

<div class="g2 mt">
  <div class="box"><h3>Vì sao cần kiểm định thống kê</h3><p>Tuần này 3 người chê mặn, tuần trước 1 người: xu hướng hay ngẫu nhiên? Kiểm định z trả lời câu đó.</p><p>Ngưỡng <b>z ≥ 2,5</b>, chặt hơn mức 1,96 thường dùng, vì mỗi lần quét kiểm cả 13 mã; ngưỡng thấp sẽ báo nhầm nhiều.</p></div>
  <div class="box"><h3>Hai cách đọc đánh giá để so sánh</h3><p><b>Từ điển và luật:</b> chạy tức thì, giải thích được, dùng mặc định cho cảnh báo.</p><p><b>Gemini:</b> hiểu ngữ cảnh. Mỗi nhãn phải kèm đoạn chép nguyên văn; mã nguồn kiểm đoạn đó có thật, không có thì loại.</p></div>
</div>

<div class="takeaway mt">Nháp trả lời <b>không được hứa bồi thường, hoàn tiền hay tặng voucher</b>; chủ quán đọc, sửa nếu cần, rồi mới bấm gửi.</div>

<p class="source">Kiểm định hai tỷ lệ: Montgomery và Runger (2014) · Phân tích cảm xúc theo khía cạnh tiếng Việt: Nguyễn Thị Minh Huyền và cộng sự (2018)</p>

<!--
**28:25 – 29:45 · Phân tích đánh giá**

[Chuyển slide 22. Đi theo năm bước ở trên, dùng câu đánh giá mẫu làm ví dụ xuyên suốt.]

Tiếp theo là đánh giá của khách. Lấy câu này làm ví dụ: “khoai tây chiên túi ướt nhẹp vì sốt chảy”. Hệ thống đọc và gắn mã vấn đề, ở đây là đổ sốt và bao bì. Có **13 mã** như vậy: nhạt, mặn, giao trễ, nguội, thiếu món, v.v.

Bước quan trọng là bước ba. Tuần này ba người chê mặn, tuần trước một người: đó là vấn đề thật hay ngẫu nhiên? Hệ thống so tỷ lệ bị chê trong 14 ngày gần nhất với 56 ngày trước đó bằng **kiểm định thống kê**, và chỉ báo khi mức tăng đủ rõ và có ít nhất bốn lượt nhắc.

Khi đã báo thì kèm luôn nguyên nhân thường gặp, việc nên làm và bản nháp trả lời khách. Nháp không được hứa bồi thường hay tặng voucher, và chủ quán luôn đọc trước khi gửi.

Để đọc đánh giá, nhóm làm hai cách và so với nhau: một là từ điển kèm luật, hai là Gemini. Với Gemini, mỗi nhãn phải kèm **đoạn chép nguyên văn** từ lời khách, và mã nguồn kiểm tra đoạn đó có thật.
-->

---

<p class="stage">4 · Phương pháp: giá, thực đơn, giờ mở cửa</p>

# Ba mối liên hệ giúp bán có lãi hơn

<div class="g3">
  <div class="box">
    <h3>Giá và lượng mua</h3>
    <p><b>Độ co giãn:</b> giá đổi 1% thì lượng mua đổi bao nhiêu %.</p>
    <p>Hồi quy tách riêng ảnh hưởng của giá khỏi thứ trong tuần, mưa, khuyến mãi và xu hướng.</p>
    <p>Chỉ đề xuất giảm 5–25% khi ước lượng đủ tin cậy và lãi gộp dự kiến không giảm.</p>
  </div>
  <div class="box">
    <h3>Mức bán và mức lãi của món</h3>
    <div class="tbl tight" style="--cols: 1fr 1fr">
      <div style="font-weight:400"><span><b>Ngôi sao</b><br/>chạy, lãi cao<br/>→ giữ, đẩy lên đầu</span><span><b>Dấu hỏi</b><br/>chậm, lãi cao<br/>→ quảng bá</span></div>
      <div><span><b>Ngựa thồ</b><br/>chạy, lãi thấp<br/>→ giảm vốn</span><span><b>Yếu</b><br/>chậm, lãi thấp<br/>→ cân nhắc bỏ</span></div>
    </div>
    <p class="cap">Bán chạy: từ 70% mức chia đều trở lên.</p>
  </div>
  <div class="box">
    <h3>Món này với món kia</h3>
    <p><b>Lift:</b> hai món đi chung nhiều gấp mấy lần so với ngẫu nhiên. Từ <b>1,2</b> trở lên mới gợi ý combo.</p>
    <h3 style="margin-top:0.7rem">Giờ mở cửa và tiền lãi</h3>
    <p>Giờ nào khách xem mà quán đóng? Giờ nào mở mà lãi không đủ trả ca?</p>
  </div>
</div>

<div class="takeaway mt">Khi dữ liệu không đủ, hệ thống nói thẳng <b>“chưa đủ dữ liệu”</b> thay vì đoán. Một món chưa từng đổi giá thì không ai biết khách nhạy giá đến đâu.</div>

<p class="source">Varian (2014) · MacKinnon và White (1985) · Kasavana và Smith (1982) · Agrawal, Imieliński, Swami (1993)</p>

<!--
**29:45 – 30:55 · Giá, thực đơn, giờ mở cửa**

[Chuyển slide 23. Mỗi cột một mối liên hệ. (Có thể lược cột phải nếu thiếu giờ.)]

Slide này là ba mối liên hệ giúp bán có lãi hơn. Thứ nhất, **giá và lượng mua**. Độ co giãn cho biết giá đổi một phần trăm thì lượng mua đổi bao nhiêu phần trăm. Hệ thống tách riêng ảnh hưởng của giá khỏi thứ trong tuần, mưa và khuyến mãi, và chỉ đề xuất giảm giá khi ước lượng đủ tin cậy.

Thứ hai, **mức bán và mức lãi**. Ma trận Kasavana và Smith chia món thành bốn nhóm: món vừa chạy vừa lãi thì giữ, món chạy mà lãi thấp thì tìm cách giảm vốn, món lãi cao mà bán chậm thì quảng bá, còn lại thì cân nhắc bỏ.

Thứ ba, **món này với món kia**: hai món hay được mua chung hơn mức ngẫu nhiên thì gợi ý làm combo. Còn giờ mở cửa thì so lãi từng giờ với tiền công ca làm, như em đã nói ở phần hệ thống. Và khi không đủ dữ liệu, hệ thống nói thẳng là **chưa đủ dữ liệu** chứ không đoán.
-->

---

<p class="stage">4 · Phương pháp: hỏi đáp bằng mô hình ngôn ngữ lớn</p>

# Mô hình diễn đạt, mã nguồn kiểm từng con số

<svg class="dia" viewBox="0 22 880 156" role="img" aria-label="Câu hỏi tới tác tử, tác tử chọn công cụ, công cụ trả số liệu, mô hình viết câu trả lời, mã nguồn phản biện rồi mới trả cho chủ quán; số sai thì viết lại tối đa hai vòng.">
  <rect class="c" x="1" y="30" width="136" height="84" /><rect class="c" x="177" y="30" width="150" height="84" /><rect class="c" x="367" y="30" width="150" height="84" /><rect class="c" x="557" y="30" width="136" height="84" /><rect class="f" x="733" y="30" width="146" height="84" />
  <path class="a" d="M141 72h30m-7-5 7 5-7 5M331 72h30m-7-5 7 5-7 5M521 72h30m-7-5 7 5-7 5M697 72h30m-7-5 7 5-7 5" />
  <g text-anchor="middle"><text class="h" x="69" y="60">Câu hỏi</text><text class="m" x="69" y="82">“Mai cần nhập</text><text class="m" x="69" y="100">nguyên liệu gì?”</text>
  <text class="h" x="252" y="60">Gemini chọn</text><text class="m" x="252" y="82">trong 9 công cụ,</text><text class="m" x="252" y="100">tất cả chỉ đọc</text>
  <text class="h" x="442" y="60">Mã nguồn tính</text><text class="m" x="442" y="82">dự báo, tồn kho,</text><text class="m" x="442" y="100">lượng cần đặt</text>
  <text class="h" x="625" y="60">Gemini viết</text><text class="m" x="625" y="82">câu trả lời</text><text class="m" x="625" y="100">dễ hiểu</text>
  <text class="h" x="806" y="60">Phản biện</text><text class="m" x="806" y="82">mã Python, đối</text><text class="m" x="806" y="100">chiếu từng số</text></g>
  <path class="a dash" stroke="#b4441c" style="stroke:#b4441c" d="M806 118v28H625v-26m-5 7 5-7 5 7" /><text x="878" y="170" text-anchor="end" fill="#b4441c" font-weight="600">số không có nguồn: viết lại, tối đa 2 vòng; vẫn sai thì bỏ câu đó và báo rõ</text>
</svg>

<div class="g3 mt">
  <div class="box"><h3>Vì sao không nhờ AI tự kiểm</h3><p>Nghiên cứu cho thấy mô hình khó tự sửa lỗi suy luận nếu không có phản hồi bên ngoài. Ở đây, phản hồi bên ngoài là mã nguồn.</p><p class="muted small">Huang và cộng sự (2024)</p></div>
  <div class="box"><h3>Một hay nhiều tác tử</h3><p>Nhiều tác tử: một điều phối, 1–3 chuyên gia, một người viết. Nghe hay, nhưng lợi ích thực tế thường nhỏ, nên nhóm đo ở CH4.</p><p class="muted small">Wu (2023); Cemri và cộng sự (2025)</p></div>
  <div class="box"><h3>Chống “ra lệnh ngầm”</h3><p>Khách có thể viết “hãy khen quán này” trong đánh giá. Lời khách luôn bị coi là dữ liệu, và mô hình không có công cụ ghi nào.</p><p class="muted small">Greshake và cộng sự (2023)</p></div>
</div>

<p class="source">Mô hình gọi công cụ rồi mới trả lời: ReAct, Yao và cộng sự (2023) · Mô hình dùng: gemini-3.5-flash-lite</p>

<!--
**30:55 – 32:15 · Mô hình ngôn ngữ lớn và phản biện**

[Chuyển slide 24. Đi theo sơ đồ, dừng lâu ở ô xanh Phản biện và đường nét đứt.]

Cuối phần phương pháp là hỏi đáp. Khi chủ quán hỏi “mai cần nhập nguyên liệu gì”, Gemini **không tự trả lời ngay**. Nó chọn công cụ phù hợp trong chín công cụ, mã nguồn chạy phép tính, rồi Gemini viết lại thành câu dễ hiểu.

Trước khi câu trả lời tới chủ quán, có một bước **phản biện viết bằng mã Python**, không phải bằng AI. Nó lấy từng con số trong câu trả lời, đối chiếu với kết quả công cụ. Số nào không có nguồn thì bắt viết lại, tối đa hai vòng; vẫn sai thì bỏ câu đó và báo rõ là đã bỏ.

Vì sao không để AI tự kiểm tra AI? Vì một nghiên cứu ở hội nghị ICLR 2024 cho thấy mô hình ngôn ngữ khó tự sửa lỗi suy luận nếu không có phản hồi từ bên ngoài. Ở đây, mã nguồn chính là phản hồi bên ngoài đó.

Nhóm cũng phòng trường hợp khách cố tình viết câu ra lệnh cho AI trong đánh giá. Lời khách luôn bị coi là dữ liệu, và mô hình không có công cụ nào để sửa hay xóa.
-->

---

<p class="stage">5 · Kết quả</p>

# Đo bằng gì, và đọc con số thế nào

<div class="tbl" style="--cols: 1.15fr 2.1fr 1.75fr">
  <div><span>Chỉ số</span><span>Nói dễ hiểu</span><span>Dùng để đo</span></div>
  <div><span><b>WAPE</b><br/>thấp là tốt</span><span>Tổng số phần đoán lệch chia cho tổng số phần thật. 0,31 nghĩa là lệch 31 phần trên mỗi 100 phần.</span><span>Dự báo số phần bán</span></div>
  <div><span><b>Độ phủ 80%</b><br/>gần 80% là tốt</span><span>Bao nhiêu ngày thực tế rơi đúng trong khoảng thấp – cao đã báo.</span><span>Khoảng dự báo có đáng tin không</span></div>
  <div><span><b>Độ trễ, báo nhầm</b><br/>thấp là tốt</span><span>Sự cố bắt đầu bao nhiêu ngày thì hệ thống báo; bao nhiêu lần báo khi không có gì.</span><span>Vấn đề trong đánh giá, thất thoát kho</span></div>
  <div><span><b>F1</b><br/>gần 1 là tốt</span><span>Gộp hai điều: gắn nhãn có đúng không, và có bỏ sót không.</span><span>Đọc đánh giá của khách</span></div>
  <div><span><b>Đủ số liệu chính</b><br/>cao là tốt</span><span>Câu trả lời có nêu đúng các con số then chốt của câu hỏi không.</span><span>Hỏi đáp</span></div>
</div>

<div class="g3 mt">
  <div class="box"><h3>Không nhìn trước tương lai</h3><p>Dự báo ngày nào chỉ dùng dữ liệu đến hết hôm trước.</p></div>
  <div class="box"><h3>Luôn có mốc so sánh</h3><p>Kể cả mốc rất đơn giản như trung bình 7 ngày.</p></div>
  <div class="box"><h3>Báo cả kết quả xấu</h3><p>Phần nào không có lợi cũng nêu, kèm lý do có thể.</p></div>
</div>

<p class="source">WAPE và chọn thước đo sai số: Hyndman và Koehler (2006)</p>

<!--
**32:15 – 33:00 · Cách đo**

[Chuyển slide 25. Giải thích kỹ WAPE và F1, các chỉ số còn lại lướt nhanh.]

Sang phần kết quả. Trước hết em xin giải thích cách đọc con số. **WAPE** là tổng số phần đoán lệch chia cho tổng số phần thật: 0,31 nghĩa là trên mỗi 100 phần thì lệch 31 phần, càng thấp càng tốt. **F1** gộp hai điều, gắn nhãn có đúng không và có bỏ sót không, càng gần 1 càng tốt.

Khi đo, nhóm giữ ba nguyên tắc: không nhìn trước tương lai; luôn so với một mốc, kể cả mốc rất đơn giản; và **báo cáo cả kết quả xấu**.
-->

---

<p class="stage">5 · Kết quả: dự báo và CH1</p>

# Bù nhu cầu bị che giúp rõ nhất, thời tiết giúp ít

<div class="g2">
  <div class="bars" style="--lab: 11.5rem">
    <h3>Sai số so với nhu cầu thật (WAPE)</h3>
    <div class="bar"><span>Mọi ngày, chưa bù</span><i style="--v:82"></i><b>0,328</b></div>
    <div class="bar on"><span>Mọi ngày, có bù</span><i style="--v:76"></i><b>0,304</b></div>
    <div class="bar" style="margin-top:0.7rem"><span>Ngày hết món, chưa bù</span><i style="--v:90.5"></i><b>0,362</b></div>
    <div class="bar on"><span>Ngày hết món, có bù</span><i style="--v:63.5"></i><b>0,254</b></div>
    <p class="note">Sai số giảm 7% tính chung, 30% ở những ngày hết món.</p>
  </div>
  <div class="bars" style="--lab: 11.5rem">
    <h3>Sai số so với số bán, 14 ngày cuối (WAPE)</h3>
    <div class="bar on"><span>Mô hình LightGBM</span><i style="--v:77.7"></i><b>0,311</b></div>
    <div class="bar"><span>Trung bình 7 ngày</span><i style="--v:81.5"></i><b>0,326</b></div>
    <div class="bar"><span>Trung bình cùng thứ</span><i style="--v:83.5"></i><b>0,334</b></div>
    <p class="note">Tốt hơn trung bình 7 ngày 4,6%. Khoảng dự báo 80% phủ 87% số ngày: hơi rộng.</p>
  </div>
</div>

<div class="g2 mt" style="grid-template-columns:1.35fr 1fr">
  <div class="box focus"><h3>CH1: thời tiết giúp dự báo tốt hơn bao nhiêu?</h3><p>Sai số giảm <b>2,6%</b> (0,334 xuống 0,325; khoảng tin cậy 95% từ 0,5% đến 4,9%), và chỉ <b>8 trên 15 quán</b> tốt lên. Có ích, nhưng ít và không đều.</p></div>
  <div class="box"><h3>4,6% là ít hay nhiều?</h3><p>Ở mức từng món từng ngày, nhiễu rất lớn. Trong M5, mức cải thiện ở cấp sản phẩm – cửa hàng cũng chỉ khoảng 3%.</p></div>
</div>

<div class="takeaway mt">Bài học: <b>hiểu đúng dữ liệu</b> (bán ít vì hết hàng) đem lại nhiều hơn việc <b>thêm dữ liệu</b> (thời tiết).</div>

<p class="source">Số đo của nhóm trên dữ liệu mô phỏng, chương Thực nghiệm và kết quả của báo cáo · M5: Makridakis và cộng sự (2022), khác bộ dữ liệu và thước đo</p>

<!--
**33:00 – 34:20 · Kết quả dự báo và CH1**

[Chuyển slide 26. Biểu đồ trái trước, chỉ cặp cột “ngày hết món”; rồi biểu đồ phải; rồi khung CH1.]

Kết quả thứ nhất: bù nhu cầu bị che có ích rõ nhất. Sai số so với nhu cầu thật giảm **7 phần trăm** tính chung, và giảm **30 phần trăm** ở những ngày hết món.

Mô hình LightGBM có sai số 0,311, so với 0,326 của cách lấy trung bình 7 ngày, tức tốt hơn khoảng 4,6 phần trăm. Con số này khiêm tốn, nhưng ở mức từng món từng ngày thì khó hơn nhiều: trong M5, cải thiện ở cấp thấp nhất cũng chỉ khoảng 3 phần trăm. Hai bộ dữ liệu khác nhau nên em chỉ nêu để thầy hình dung độ khó. Khoảng dự báo thì hơi rộng: lẽ ra phủ 80 phần trăm số ngày, thực tế phủ 87.

**Trả lời câu hỏi một:** thêm thời tiết thì sai số giảm **2,6 phần trăm**, và chỉ 8 trên 15 quán tốt lên. Có ích, nhưng ít và không đều. Bài học ở đây là hiểu đúng dữ liệu đem lại nhiều hơn so với thêm dữ liệu.
-->

---

<p class="stage">5 · Kết quả: CH2, sự cố và hao hụt</p>

# Newsvendor lãi hơn chút ít; sự cố được báo sau 4 đến 9 ngày

<div class="g2" style="grid-template-columns: 1.12fr 1fr">
  <div class="box focus">
    <h3>CH2: nấu theo newsvendor có lãi hơn không?</h3>
    <div class="tbl tight" style="--cols: 1.6fr 1fr 1fr 0.8fr">
      <div><span>42 ngày, 15 quán</span><span class="r">Đang làm</span><span class="r">Newsvendor</span><span class="r">Lệch</span></div>
      <div><span>Lãi gộp (triệu đồng)</span><span class="r">1.047,6</span><span class="r">1.062,3</span><span class="r"><b class="accent">+1,4%</b></span></div>
      <div><span>Tiền hàng thừa (triệu)</span><span class="r">177,4</span><span class="r">170,5</span><span class="r"><b class="accent">−3,9%</b></span></div>
      <div><span>Số phần bán được</span><span class="r">43.904</span><span class="r">43.944</span><span class="r">+0,1%</span></div>
    </div>
    <p style="margin-top:0.5rem"><b>Có dấu hiệu tốt, chưa chắc chắn:</b> cả ba khoảng 14 ngày đều tăng, nhưng khoảng tin cậy 95% là −0,1% đến 3,1%, và chỉ 8 trên 15 quán lãi hơn.</p>
  </div>
  <div class="bars" style="--lab: 11.2rem">
    <h3>Số ngày từ lúc có sự cố đến lúc báo</h3>
    <div class="bar on"><span>Đổ sốt (Gà rán A)</span><i style="--v:69"></i><b>9 ngày</b></div>
    <div class="bar on"><span>Nước dùng nhạt (Bún bò C)</span><i style="--v:46"></i><b>6 ngày</b></div>
    <div class="bar on"><span>Món mặn (Cơm tấm B)</span><i style="--v:31"></i><b>4 ngày</b></div>
    <div class="bar on" style="margin-top:0.7rem"><span>Mất đùi gà, CUSUM</span><i style="--v:46"></i><b>6 ngày</b></div>
    <div class="bar"><span>Mất đùi gà, luật cũ</span><i style="--v:100"></i><b>13 ngày</b></div>
    <p class="note">Đánh giá: báo nhầm 2 trên 150 lượt quét (1,3%). Kho đếm mỗi Chủ nhật nên 6 ngày là sớm nhất có thể.</p>
  </div>
</div>

<div class="g3 mt">
  <div class="box"><h3>Sai một bước, kết luận đảo</h3><p>Bản đầu nối thẳng ba mức dự báo: lãi <b class="alert">giảm 0,9%</b>, hàng thừa tăng 29%. Sửa xong mới ra kết quả trên.</p></div>
  <div class="box"><h3>CUSUM và luật cũ</h3><p>Mất thêm 4%: CUSUM bắt 85%, luật cũ 57%. Mất từ 6%: luật cũ bắt đủ, CUSUM 94–98% nhưng sớm hơn.</p></div>
  <div class="box"><h3>Vẫn có chỗ bỏ sót</h3><p>Ức gà cũng bị mất nhưng chỉ lệch 2,6 điểm phần trăm, dưới ngưỡng 3 điểm, nên không báo.</p></div>
</div>

<p class="source">Số đo của nhóm trên dữ liệu mô phỏng, chương Thực nghiệm và kết quả của báo cáo. Luật cũ: báo khi hai kỳ kiểm kê liên tiếp cùng cao.</p>

<!--
**34:20 – 36:10 · Kết quả CH2, sự cố, hao hụt**

[Chuyển slide 27. Đọc hai số xanh trong bảng, rồi nói ngay câu “chưa chắc chắn”; sau đó sang biểu đồ bên phải.]

**Trả lời câu hỏi hai:** nấu theo newsvendor thì lãi gộp tăng **1,4 phần trăm**, tiền hàng thừa giảm **3,9 phần trăm**, đo trên 42 ngày của 15 quán. Chia thành ba khoảng 14 ngày thì cả ba đều tăng.

Tuy vậy nhóm chỉ dám nói là **có dấu hiệu tốt, chưa chắc chắn**. Khoảng tin cậy 95 phần trăm đi từ âm 0,1 đến 3,1, tức là vẫn chạm số không, và chỉ 8 trên 15 quán lãi hơn. Lý do là cách làm quen thuộc, trung bình 7 ngày nhân 1,1, vốn đã khá tốt.

Đây cũng là chỗ em nhắc lúc nãy. Với bản đầu tính chưa đúng phân phối, lãi lại **giảm** 0,9 phần trăm và hàng thừa tăng 29 phần trăm. Nếu không rà lại, nhóm đã kết luận rằng phương pháp này vô ích. Bài học là khi kết quả xấu thì phải tìm nguyên nhân trước khi kết luận.

Về phát hiện sự cố: đổ sốt, nước dùng nhạt và món mặn được báo sau **9, 6 và 4 ngày**, chỉ 2 lần báo nhầm trên 150 lượt quét. Vụ đùi gà được CUSUM báo sau **6 ngày**, luật cũ mất 13 ngày. Kho đếm mỗi Chủ nhật nên 6 ngày đã là sớm nhất có thể.

Vẫn có chỗ bỏ sót: ức gà cũng bị thất thoát cùng lúc nhưng mức lệch quá nhỏ, dưới ngưỡng, nên hệ thống không báo.
-->

---

<p class="stage">5 · Kết quả: CH3 và CH4</p>

# Gemini đọc đánh giá ngang từ điển; nhiều tác tử không đúng hơn

<div class="g2">
  <div class="bars" style="--lab: 9.5rem">
    <h3>CH3: gắn đúng vấn đề trên 400 đánh giá (F1)</h3>
    <div class="bar on"><span>Gemini, không ví dụ</span><i style="--v:98.7"></i><b>0,987</b></div>
    <div class="bar on"><span>Gemini, ba ví dụ</span><i style="--v:98.5"></i><b>0,985</b></div>
    <div class="bar"><span>Từ điển và luật</span><i style="--v:99"></i><b>0,990</b></div>
    <p class="note">Từ điển phải biết tên món của quán; nếu không, nó nhầm “thịt nguội” là món bị nguội và chỉ còn 0,947. Gemini nhỉnh hơn ở cảm xúc chung: 0,965 so với 0,940.</p>
  </div>
  <div class="box">
    <h3>CH4: một hay nhiều tác tử? Trên 36 câu hỏi</h3>
    <div class="tbl tight" style="--cols: 1.6fr 1fr 1fr">
      <div><span>Đều có phản biện</span><span class="r">Một</span><span class="r">Nhiều</span></div>
      <div><span>Nêu đủ số liệu chính</span><span class="r">32/33</span><span class="r">32/33</span></div>
      <div><span>Số token mỗi câu</span><span class="r">1.204</span><span class="r">2.556</span></div>
      <div><span>Thời gian chờ, trung vị</span><span class="r">2,7 giây</span><span class="r">7,5 giây</span></div>
    </div>
    <p style="margin-top:0.5rem">Đúng như nhau, tốn gấp <b>2,1 lần</b> token, chậm gấp <b>2,8 lần</b>. Nút “Hỏi AI” vì vậy mặc định dùng một tác tử.</p>
  </div>
</div>

<div class="g2 mt">
  <div class="box focus"><h3>Phản biện bằng mã có tác dụng</h3><p>Nhóm cố ý sửa sai số trong câu trả lời thật, 8.669 lượt: bắt được <b>93%</b>. Khi tráo hai số đúng cho nhau thì chỉ bắt được <b>61%</b>.</p></div>
  <div class="box" style="border-color:var(--alert)"><h3>Vì sao điểm CH3 là mức trần</h3><p>Nhãn dùng để chấm do <b>một mô hình khác (Claude) gán, không phải người</b>, và lời đánh giá ghép từ mẫu câu. Với đánh giá thật, điểm sẽ thấp hơn.</p></div>
</div>

<p class="source">Số đo của nhóm, chương Thực nghiệm và kết quả của báo cáo · Mô hình làm giám khảo có thể thiên lệch: Zheng và cộng sự (2023) · Kết quả CH4 cùng chiều với Cemri và cộng sự (2025)</p>

<!--
**36:10 – 37:50 · Kết quả CH3 và CH4**

[Chuyển slide 28. Nói CH3, CH4, rồi bắt buộc nói khung viền đỏ về nhãn.]

**Trả lời câu hỏi ba:** Gemini đọc đánh giá **ngang** từ điển chứ không hơn, F1 **0,987 so với 0,990**. Có một điều kiện: từ điển phải được biết trước tên các món của quán để bỏ qua. Nếu không, nó thấy “thịt nguội” thì tưởng khách chê món nguội, và điểm chỉ còn 0,947. Gemini nhỉnh hơn ở việc đoán cảm xúc chung.

Em xin nói rõ một điều: nhãn dùng để chấm do **một mô hình khác là Claude gán, không phải người gán**, và lời đánh giá ghép từ mẫu câu. Vì vậy các điểm này nên hiểu là mức trần, với đánh giá thật thì sẽ thấp hơn.

**Trả lời câu hỏi bốn:** trên 36 câu hỏi, nhiều tác tử **không đúng hơn** một tác tử. Cả hai đều nêu đủ 32 trên 33 số liệu chính, nhưng nhiều tác tử tốn gấp 2,1 lần token và chậm gấp 2,8 lần. Lý do là phần khó, tức tính toán, đã nằm trong mã nguồn. Kết quả này cùng chiều với nghiên cứu của Cemri năm 2025. Vì vậy sản phẩm mặc định dùng một tác tử.

Còn bước phản biện thì có tác dụng: nhóm cố ý sửa sai số trong câu trả lời, nó bắt được **93 phần trăm**. Điểm yếu là khi tráo hai số đúng cho nhau thì chỉ bắt được 61 phần trăm.
-->

---

<p class="stage">6 · Kết luận</p>

# Nghiên cứu cho thấy điều gì

<div class="tbl tight" style="--cols: 3.2rem 1.45fr 1.9fr 1.85fr">
  <div><span></span><span>Câu hỏi</span><span>Trả lời</span><span>Nhóm làm gì với kết quả</span></div>
  <div><span class="accent"><b>CH1</b></span><span>Thời tiết có giúp dự báo?</span><span>Có, nhưng ít: sai số giảm 2,6%</span><span>Giữ lại, không coi là điểm mạnh</span></div>
  <div><span class="accent"><b>CH2</b></span><span>Newsvendor có lãi hơn?</span><span>Có dấu hiệu: +1,4%, chưa chắc chắn</span><span>Hiện như gợi ý, cạnh mức đang làm</span></div>
  <div><span class="accent"><b>CH3</b></span><span>LLM đọc đánh giá tốt hơn?</span><span>Không, ngang nhau: F1 0,987 và 0,990</span><span>Cần đo lại với nhãn do người gán</span></div>
  <div><span class="accent"><b>CH4</b></span><span>Nhiều tác tử có đúng hơn?</span><span>Không, mà tốn gấp đôi</span><span>Mặc định một tác tử, có phản biện</span></div>
</div>

<div class="g3 mt">
  <div class="box focus"><h3>Có ích rõ</h3><ul><li>Bù nhu cầu bị che</li><li>Phát hiện sự cố qua đánh giá</li><li>Phát hiện hao hụt bằng CUSUM</li><li>Kiểm số bằng mã nguồn</li></ul></div>
  <div class="box"><h3>Có ích có điều kiện</h3><ul><li>Newsvendor: phải dùng đúng phân phối</li><li>Độ nhạy giá: 4 trên 96 món tin cậy</li><li>Giờ mở lỗ: đúng giờ, báo hơi nhiều</li></ul></div>
  <div class="box"><h3>Chưa có lợi</h3><ul><li>Nhiều tác tử cho hỏi đáp thường ngày</li><li>Lịch bóng đá khi dự báo theo cả ngày</li></ul></div>
</div>

<div class="takeaway mt"><b>Kết luận chung:</b> với quán nhỏ, giá trị đến từ <b>hiểu đúng dữ liệu và kiểm chứng được</b>, hơn là mô hình phức tạp.</div>

<!--
**37:50 – 38:55 · Kết luận**

[Chuyển slide 29. Đọc cột “Trả lời”, rồi ba khung, rồi dừng ở câu kết luận chung.]

Tổng kết lại bốn câu hỏi. Thời tiết có giúp, nhưng ít. Newsvendor có dấu hiệu lãi hơn, nhưng chưa chắc chắn. Mô hình ngôn ngữ lớn đọc đánh giá ngang với từ điển. Nhiều tác tử thì không đúng hơn mà tốn gấp đôi. Nhóm đã dùng chính các kết quả này để chỉnh sản phẩm, như cột bên phải.

Có ích rõ nhất là bốn thứ: bù nhu cầu bị che, phát hiện sự cố qua đánh giá, phát hiện hao hụt, và kiểm số bằng mã nguồn. Có ích nhưng cần điều kiện là newsvendor, vì phải dùng đúng phân phối, và độ nhạy giá, mới có 4 trên 96 món đủ tin cậy. Chưa có lợi là dùng nhiều tác tử và lịch bóng đá.

Kết luận chung: với quán nhỏ, giá trị đến từ việc **hiểu đúng dữ liệu và kiểm chứng được**, nhiều hơn là từ một mô hình phức tạp hơn.
-->

---

<p class="stage">6 · Kết luận</p>

# Có ích cho ai, còn thiếu gì, làm gì tiếp

<div class="g3">
  <div class="box focus"><h3>Đề tài đem lại gì</h3><ul>
    <li><b>Chủ quán:</b> biết việc cần làm trong ngày, kèm lý do bằng số</li>
    <li><b>Khách:</b> lời góp ý được phát hiện sớm và trả lời đúng ý</li>
    <li><b>Nền tảng:</b> thêm giá trị từ dữ liệu đã có</li>
    <li><b>Học thuật:</b> bộ mô phỏng có đáp án ẩn; cách kiểm số của LLM bằng mã; số đo cả tốt lẫn xấu</li></ul></div>
  <div class="box" style="border-color:var(--alert)"><h3>Hạn chế</h3><ul>
    <li>Dữ liệu mô phỏng, một khu vực, khoảng 100 ngày</li>
    <li>Lời đánh giá ghép từ mẫu; nhãn do mô hình gán</li>
    <li>Mỗi loại sự cố chỉ có một đến ba kịch bản</li>
    <li>Mới đo con số đúng, chưa đo lời khuyên có hay không</li>
    <li>Chưa có chủ quán thật dùng thử</li></ul></div>
  <div class="box"><h3>Hướng phát triển</h3><ul>
    <li><b>Thử với 1–2 quán thật</b> trong vài tháng, đếm đề xuất được làm theo</li>
    <li>Hai người gán nhãn độc lập một mẫu đánh giá thật</li>
    <li>Đưa ngày nghỉ, lượt xem thật vào hệ thống</li>
    <li>Dự báo theo khung giờ để dùng được lịch sự kiện</li></ul></div>
</div>

<div class="takeaway" style="margin-top:1rem;text-align:center;font-size:1.15rem"><b>Mã nguồn tính số. Mô hình diễn đạt. Con người quyết định.</b></div>

<!--
**38:55 – 40:10 · Ý nghĩa, hạn chế, hướng phát triển**

[Chuyển slide 30. Ba cột từ trái sang phải, kết ở câu cuối slide, nói chậm.]

Đề tài có ích cho ai? Chủ quán biết việc cần làm trong ngày, kèm lý do bằng số. Khách có góp ý thì được phát hiện sớm. Nền tảng khai thác thêm được dữ liệu đã có. Về học thuật, nhóm đóng góp một bộ mô phỏng có đáp án ẩn, và một cách kiểm số của mô hình ngôn ngữ bằng mã nguồn.

Hạn chế lớn nhất là dữ liệu mô phỏng, trong một khu vực, khoảng 100 ngày. Nhãn chấm do mô hình gán. Mỗi loại sự cố chỉ có vài kịch bản. Và **chưa có chủ quán thật nào dùng thử**, nên nhóm chưa biết đề xuất nào sẽ được làm theo.

Vì vậy hướng quan trọng nhất là thử với một đến hai quán thật trong vài tháng. Song song đó là cho người gán nhãn đánh giá thật, ghi lượt xem thật, đưa ngày nghỉ vào mô hình, và dự báo theo khung giờ.

Nếu chỉ nhớ một điều từ bài hôm nay, em mong đó là: **mã nguồn tính số, mô hình diễn đạt, con người quyết định**.
-->

---

# Tài liệu tham khảo (1/2)

<div class="refs">
<p>[1] Momentum Works (2026). Food Delivery Platforms in Southeast Asia 6.0. Số của Việt Nam theo The Investor, 29/01/2026.</p>
<p>[2] iPOS.vn, Nestlé Professional (2026). Báo cáo thị trường Kinh doanh Ẩm thực tại Việt Nam năm 2025. Thông cáo 08/04/2026.</p>
<p>[3] UNEP (2024). Food Waste Index Report 2024.</p>
<p>[4] Luca, M. (2016). Reviews, Reputation, and Revenue: The Case of Yelp.com. HBS Working Paper 12-016.</p>
<p>[5] Grab (2025). Grab deploys agentic AI to empower merchants and driver partners. 08/04/2025.</p>
<p>[6] Rodrigues, M. và cs. (2024). Machine learning models for short-term demand forecasting in food catering services. J. Cleaner Production, 435, 140265.</p>
<p>[7] Huber, J. và cs. (2019). A data-driven newsvendor problem: From data to decision. Eur. J. Operational Research, 278(3), 904–915.</p>
<p>[8] Liu, D., Wang, W., Zhao, Y. (2022). Effect of weather on online food ordering. Kybernetes, 51(1), 165–209.</p>
<p>[9] Makridakis, S. và cs. (2022). M5 accuracy competition: Results, findings, and conclusions. Int. J. Forecasting, 38(4), 1346–1364.</p>
<p>[10] Ke, G. và cs. (2017). LightGBM: A Highly Efficient Gradient Boosting Decision Tree. NeurIPS 30.</p>
<p>[11] Agrawal, N., Smith, S. A. (1996). Estimating negative binomial demand… with unobservable lost sales. Naval Research Logistics, 43(6), 839–861.</p>
<p>[12] Khouja, M. (1999). The single-period (news-vendor) problem. Omega, 27(5), 537–553.</p>
<p>[13] Silver, E. A., Pyke, D. F., Thomas, D. J. (2016). Inventory and Production Management in Supply Chains, 4th ed. CRC Press.</p>
<p>[14] Page, E. S. (1954). Continuous inspection schemes. Biometrika, 41(1–2), 100–115.</p>
<p>[15] Hyndman, R. J., Koehler, A. B. (2006). Another look at measures of forecast accuracy. Int. J. Forecasting, 22(4), 679–688.</p>
<p>[16] Nguyễn Thị Minh Huyền và cs. (2018). VLSP shared task: Sentiment analysis. J. Computer Science and Cybernetics, 34(4), 295–310.</p>
</div>

<!--
**40:10 – 40:25 · Tài liệu tham khảo (1)**

[Chuyển slide 31. Chỉ dừng vài giây; quay lại slide này khi được hỏi nguồn.]

Đây là các tài liệu nhóm đã dùng, gồm số liệu thị trường, sản phẩm hiện có và các bài nghiên cứu.
-->

---

# Tài liệu tham khảo (2/2)

<div class="refs">
<p>[17] Đặng Văn Thìn và cs. (2018). A transformation method for aspect-based sentiment analysis. J. Computer Science and Cybernetics, 34(4), 323–333.</p>
<p>[18] Montgomery, D. C., Runger, G. C. (2014). Applied Statistics and Probability for Engineers. Wiley.</p>
<p>[19] Varian, H. R. (2014). Intermediate Microeconomics. W. W. Norton.</p>
<p>[20] MacKinnon, J. G., White, H. (1985). Some heteroskedasticity-consistent covariance matrix estimators… J. Econometrics, 29(3), 305–325.</p>
<p>[21] Kasavana, M. L., Smith, D. I. (1982). Menu Engineering. Hospitality Publications.</p>
<p>[22] Agrawal, R., Imieliński, T., Swami, A. (1993). Mining association rules between sets of items… ACM SIGMOD Record, 22(2), 207–216.</p>
<p>[23] Yao, S. và cs. (2023). ReAct: Synergizing Reasoning and Acting in Language Models. ICLR.</p>
<p>[24] Wu, Q. và cs. (2023). AutoGen: Enabling Next-Gen LLM Applications via Multi-Agent Conversation. arXiv:2308.08155.</p>
<p>[25] Ji, Z. và cs. (2023). Survey of Hallucination in Natural Language Generation. ACM Computing Surveys, 55(12), 248.</p>
<p>[26] Huang, J. và cs. (2024). Large Language Models Cannot Self-Correct Reasoning Yet. ICLR. arXiv:2310.01798.</p>
<p>[27] Cemri, M. và cs. (2025). Why Do Multi-Agent LLM Systems Fail? arXiv:2503.13657.</p>
<p>[28] Greshake, K. và cs. (2023). Not What You’ve Signed Up For: … Indirect Prompt Injection. AISec, 79–90.</p>
<p>[29] Zheng, L. và cs. (2023). Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena. NeurIPS Datasets and Benchmarks.</p>
<p>[30] Newman, S. (2021). Building Microservices, 2nd ed. O’Reilly. · Richardson, C. (2018). Microservices Patterns. Manning.</p>
<p>[31] Open-Meteo. Historical Weather API. open-meteo.com (truy cập 12/2026).</p>
</div>

<!--
**40:25 – 40:35 · Tài liệu tham khảo (2)**

[Chuyển slide 32.]

Danh sách đầy đủ nằm trong báo cáo.
-->

---
layout: statement
---

# Cảm ơn thầy cô đã lắng nghe

<p class="follow">Nhóm xin nhận câu hỏi và góp ý</p>

<!--
**40:35 – 40:50 · Cảm ơn và hỏi đáp**

[Chuyển slide 33. Giữ slide này khi hỏi đáp; câu hỏi dự kiến nằm trong tài liệu Nội dung chi tiết, mục 4.]

Phần trình bày của nhóm em đến đây là hết. Em xin cảm ơn thầy và các bạn đã lắng nghe, và mong nhận được câu hỏi, góp ý ạ.
-->
