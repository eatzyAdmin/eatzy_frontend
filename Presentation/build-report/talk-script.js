// talk-script.js - nguồn DUY NHẤT của lời thoại: dùng cho LoiThoai_ThuyetTrinh.docx (talk.js) và ghi chú người nói trong slides.md (sync-notes.js).
// say: lời đọc; cue: thao tác, không đọc; ask: mã câu hỏi dự kiến, câu trả lời nằm ở talk-qa.js.
const RATE = 160;      // số tiếng (âm tiết) đọc mỗi phút, tốc độ thuyết trình vừa phải
const GAP = 5;         // giây chuyển slide
const slides = [
{ t: 'Mở đầu', part: 'Mở đầu', cue: '[Slide 1. Đứng yên, chào, rồi chỉ vào tên đề tài.]', ask: [], say: [
  'Em xin chào thầy và các bạn. Hôm nay nhóm em xin trình bày Đồ án 2 với đề tài **Eatzy Advisor, hệ hỗ trợ ra quyết định cho chủ cửa hàng ăn uống**.',
  'Nói ngắn gọn trong một câu: nền tảng giao đồ ăn đang giữ rất nhiều dữ liệu của quán, như đơn hàng, tồn kho, đánh giá của khách. Đề tài của nhóm em **biến những dữ liệu đó thành việc cụ thể mà chủ quán nên làm mỗi ngày**. Đây là phần mở rộng của hệ thống Eatzy nhóm đã xây ở Đồ án 1.',
] },
{ t: 'Nội dung trình bày', part: 'Mở đầu', cue: '[Chuyển slide 2. Lướt theo số thứ tự, không đọc hết chữ trong ô.]', ask: [], say: [
  'Bài trình bày có sáu phần. Phần một nói bài toán là gì và vì sao đáng làm. Phần hai là hệ thống, trong đó có phần quản lý nguyên liệu và ca làm mà nhóm mới xây để nuôi dữ liệu cho AI. Phần ba là dữ liệu. Phần bốn là phương pháp. Phần năm là kết quả đo được. Phần sáu là kết luận, hạn chế và hướng đi tiếp.',
  'Câu hỏi xuyên suốt là: dữ liệu mà nền tảng **đã có sẵn** có thể giúp một quán nhỏ quyết định tốt hơn đến đâu?',
] },
{ t: 'Bối cảnh', part: '1 · Bài toán', cue: '[Chuyển slide 3. Hai ô trên là cơ hội, ba ô dưới là áp lực.]', ask: [], say: [
  'Trước hết là bối cảnh. Theo báo cáo của Momentum Works, giá trị đơn giao đồ ăn trực tuyến ở Việt Nam năm 2025 khoảng **2,1 tỷ đô la, tăng 19 phần trăm** so với năm trước. Thị trường đang lớn lên, nhưng cạnh tranh cũng gay gắt: theo iPOS, cả nước có khoảng **329 nghìn 500** cửa hàng ăn uống.',
  'Ba ô bên dưới là áp lực lên chủ quán. Thứ nhất, chi phí: hơn **69 phần trăm** cơ sở được khảo sát chịu áp lực vì giá nguyên vật liệu tăng. Thứ hai, lãng phí: theo Liên Hợp Quốc, năm 2022 ngành dịch vụ ăn uống trên thế giới bỏ đi 290 triệu tấn thực phẩm. Thứ ba, đánh giá: nghiên cứu của Luca ở trường Kinh doanh Harvard cho thấy điểm trên Yelp tăng một sao thì doanh thu tăng **5 đến 9 phần trăm**, và tác động này chỉ thấy ở quán độc lập, không thấy ở chuỗi.',
  'Tóm lại, với quán nhỏ thì nguyên liệu, lượng nấu và lời khen chê của khách đều quy ra tiền. Đó là ba thứ đề tài tập trung vào.',
] },
{ t: 'Vấn đề của chủ quán', part: '1 · Bài toán', cue: '[Chuyển slide 4. Chỉ khung trái trước, rồi đi xuống từng dòng của bảng.]', ask: ['trienkhai'], say: [
  'Vậy vấn đề cụ thể là gì? Sau Đồ án 1, chủ quán trên Eatzy đã có trang báo cáo: doanh thu, số đơn, số sao. Trang đó trả lời được câu “chuyện gì **đã xảy ra**”, nhưng chưa trả lời “vì sao”, và nhất là “**nên làm gì**”.',
  'Trong khi đó, mỗi ngày chủ quán phải quyết định rất nhiều việc, và việc nào sai cũng mất tiền. Nấu thừa thì đổ bỏ, nấu thiếu thì mất đơn. Nhập dư nguyên liệu thì hỏng, nhập thiếu thì hết hàng ngay giờ cao điểm. Kho thất thoát mỗi ngày một ít thì nhiều tuần sau mới biết. Khách chê mà không phát hiện sớm thì tụt sao. Giảm giá sai món thì bán nhiều hơn nhưng lãi lại ít đi.',
  'Từ đó nhóm phát biểu bài toán như sau: từ dữ liệu của một quán, tính ra các **đề xuất có bằng chứng**, xếp theo mức cần làm, để chủ quán duyệt; rồi ghi lại quyết định để sau này đo xem đề xuất nào có ích.',
] },
{ t: 'Vì sao khó', part: '1 · Bài toán', cue: '[Chuyển slide 5. Nói lần lượt bốn ô, mỗi ô một ý.]', ask: ['lightgbm'], say: [
  'Bài toán này khó ở bốn điểm. **Một là dữ liệu ít và nhiễu.** Mỗi món một ngày chỉ bán vài phần đến vài chục phần. Trong cuộc thi dự báo M5 với dữ liệu của chuỗi Walmart, ở mức từng sản phẩm tại từng cửa hàng, nhóm 50 đội đầu cũng chỉ hơn mốc so sánh trung bình khoảng 3 phần trăm.',
  '**Hai là số bán không phải là nhu cầu.** Món hết lúc 6 giờ chiều thì sau đó số bán bằng không, nhưng khách vẫn muốn mua. **Ba là tiếng Việt trong đánh giá rất tự do**, không dấu, viết tắt, và tên món dễ bị nhầm thành lời chê. Ở cuộc thi VLSP 2018, hệ thống tốt nhất chỉ đạt F1 61 phần trăm, tức là còn sai khá nhiều.',
  '**Bốn là mô hình ngôn ngữ lớn có thể bịa số.** Với một hệ cố vấn kinh doanh, con số bịa nguy hiểm hơn câu trả lời “tôi chưa biết”. Bốn khó khăn này dẫn đến bốn lựa chọn phương pháp mà em sẽ nói ở phần bốn.',
] },
{ t: 'Công trình liên quan và khoảng trống', part: '1 · Bài toán', cue: '[Chuyển slide 6. Cột giữa là điều người khác làm được; cột phải là chỗ còn thiếu; dừng ở dòng cuối.]', ask: ['grab'], say: [
  'Đã có ai làm việc này chưa? Có, nhưng từng phần. Về sản phẩm, Grab đã ra mắt trợ lý AI cho nhà hàng từ tháng 4 năm 2025, gợi ý được khuyến mãi và thực đơn. Các phần mềm như Sapo, iPOS thì trừ kho theo định mức và báo sắp hết hàng. Trong phạm vi tìm hiểu, nhóm **chưa tìm thấy công bố** về việc nối dự báo từng món với lượng nguyên liệu cần nhập, hay về độ chính xác đo được.',
  'Về nghiên cứu, nhóm của Rodrigues năm 2024 cho thấy dự báo bằng học máy có thể giảm **14 đến 52 phần trăm** suất ăn bỏ đi, nhưng là ở căng tin tập thể. Huber và cộng sự làm bài toán số lượng cho một chuỗi tiệm bánh lớn, nơi dữ liệu nhiều hơn hẳn quán nhỏ. Còn các nghiên cứu phân tích đánh giá tiếng Việt thì dừng ở việc gắn nhãn.',
  'Khoảng trống nhóm nhắm tới là **nối cả chuỗi**, từ dữ liệu của một quán nhỏ đến việc nên làm, đo được từng khâu, và kiểm chứng được từng con số.',
] },
{ t: 'Mục tiêu và câu hỏi nghiên cứu', part: '1 · Bài toán', cue: '[Chuyển slide 7. Đọc chậm bốn câu hỏi vì phần kết quả sẽ trả lời đúng bốn câu này.]', ask: [], say: [
  'Mục tiêu của đề tài là xây dựng một hệ hỗ trợ ra quyết định ngay trên Eatzy. Đề xuất nào cũng có số liệu đi kèm, đo được đúng sai, và chủ quán luôn là người quyết định cuối cùng.',
  'Ngoài việc xây hệ thống, nhóm đặt bốn câu hỏi nghiên cứu. Câu một: biết trước **thời tiết** thì dự báo tốt hơn bao nhiêu? Câu hai: chọn số phần nấu bằng công thức tối ưu **newsvendor** có lãi hơn cách làm quen thuộc không? Câu ba: **mô hình ngôn ngữ lớn** đọc đánh giá có đúng hơn từ điển không? Câu bốn: chia việc cho **nhiều tác tử AI** có trả lời đúng hơn một tác tử không?',
  'Mỗi câu đều có một mốc để so sánh. Về phạm vi, nhóm chỉ làm phía chủ quán, không tự đổi giá, không tự đặt hàng, và không cào dữ liệu của nền tảng khác.',
] },
{ t: 'Nền tảng Eatzy (Đồ án 1)', part: '2 · Hệ thống', cue: '[Chuyển slide 8. Chỉ từ trên xuống: bốn ứng dụng, cổng API, tám dịch vụ, hạ tầng.]', ask: ['kiemthu'], say: [
  'Sang phần hệ thống. Advisor không đứng một mình mà nằm trên nền Eatzy của Đồ án 1. Eatzy là hệ thống giao đồ ăn gồm bốn ứng dụng web cho khách hàng, tài xế, chủ quán và quản trị viên. Mọi yêu cầu đi qua một cổng API, rồi tới **tám dịch vụ nghiệp vụ**, mỗi dịch vụ có cơ sở dữ liệu riêng. Các dịch vụ báo tin cho nhau qua Kafka.',
  'Cách chia nhỏ này có lợi ở chỗ: muốn thêm Advisor, nhóm chỉ cần cắm thêm một dịch vụ, không phải viết lại hệ thống. Dữ liệu về đơn hàng, tồn món, đánh giá đã có sẵn. Phần còn thiếu, như nguyên liệu, định mức và ca làm, được bổ sung ở Đồ án 2, em sẽ nói kỹ sau ít phút nữa.',
] },
{ t: 'Kiến trúc của Advisor', part: '2 · Hệ thống', cue: '[Chuyển slide 9. Đi theo mũi tên từ trái sang phải, rồi xuống hàng dưới, rồi ba nguyên tắc.]', ask: ['cachly', 'kiemthu'], say: [
  'Đây là chỗ đứng của Advisor. Chủ quán mở ứng dụng, yêu cầu đi qua cổng API đến Advisor, là dịch vụ viết bằng Python. Advisor **chỉ đọc** dữ liệu của bốn dịch vụ bên dưới, tính toán, rồi trả kết quả. Khi cần đọc hiểu câu chữ hoặc diễn đạt thì mới gọi Gemini, và đây là nơi duy nhất gọi ra bên ngoài.',
  'Ở hàng dưới là những gì nhóm bổ sung cho bốn dịch vụ cũ. Đáng chú ý là khi đơn giao xong, dịch vụ đơn hàng phát một sự kiện qua Kafka để dịch vụ nhà hàng **tự trừ nguyên liệu** theo định mức. Sự kiện được ghi cùng lúc với dữ liệu nên không bị mất; nhận trùng thì cũng không trừ hai lần.',
  'Ba nguyên tắc ở dưới là xương sống của thiết kế. Một, **mã nguồn tính số**, mô hình ngôn ngữ không tự tính. Hai, quán nào chỉ thấy dữ liệu của quán đó. Ba, **con người quyết định**, không đề xuất nào tự chạy; và nếu tắt Gemini thì hệ thống vẫn trả lời được bằng luật có sẵn.',
] },
{ t: 'Tám chức năng', part: '2 · Hệ thống', cue: '[Chuyển slide 10. Đọc cột đầu như lời chủ quán hỏi; lướt cột “Dựa trên”, không đọc tên tác giả.]', ask: [], say: [
  'Advisor có tám nhóm chức năng, và mỗi chức năng xuất phát từ một câu hỏi thật của chủ quán. Mai nấu bao nhiêu phần? Nhập gì, chốt trước mấy giờ? Kho có thất thoát không? Khách đang chê gì? Có nên giảm giá món này? Giữ món nào, ghép món nào? Mở cửa giờ nào? Và cuối cùng: tóm lại hôm nay làm gì?',
  'Cột bên phải ghi cơ sở của từng phương pháp. Phần lớn là phương pháp **đã được kiểm chứng lâu năm**; phần của nhóm là nối chúng lại và đo trên cùng một bộ dữ liệu.',
  'Các chức năng này nối với nhau. Dự báo ra số phần, nhân với định mức ra nguyên liệu cần dùng, trừ tồn kho ra lượng cần nhập, rồi tất cả được xếp vào bản tin buổi sáng.',
] },
{ t: 'Trang Kho và vận hành', part: '2 · Hệ thống', cue: '[Chuyển slide 11. Đi xuống từng dòng của bảng: quán khai gì, Advisor dùng làm gì.]', ask: ['khaibao'], say: [
  'Tám chức năng vừa rồi cần dữ liệu mà Đồ án 1 chưa có. Đồ án 1 chỉ biết quán **bán gì**; muốn khuyên nhập hàng hay mở cửa giờ nào thì phải biết quán **nấu bằng gì** và **tốn bao nhiêu công**. Vì vậy nhóm xây thêm trang **Kho và vận hành** cho chủ quán, gồm sáu mục.',
  'Mục một là **tồn kho nguyên liệu**: nhập hàng, kiểm kê, hủy đồ hỏng. Mục hai là **nguyên liệu theo món**, tức là một phần món cần những gì, bao nhiêu. Nhờ mục này hệ thống mới tự trừ kho được, và mới đổi được số phần thành lượng cần nhập. Mục ba là **giá vốn món**, dùng để tính lãi và số phần nên nấu.',
  'Mục bốn là **giờ mở cửa**, mục năm là **ca làm** với số người và lương mỗi giờ, hai mục này để so tiền lãi với tiền công của từng giờ. Mục sáu là **ngày nghỉ**; hiện mới lưu lịch, chưa đưa vào mô hình dự báo.',
  'Nhóm hiểu là chủ quán nhỏ không có thời gian khai hết mọi thứ, nên chỉ cần khai nguyên liệu chính, đắt hoặc dễ hỏng, và khai được ngay lúc sửa món trong thực đơn. Món nào chưa khai thì hệ thống ghi rõ là “chưa khai”.',
] },
{ t: 'Cơ chế kho nguyên liệu', part: '2 · Hệ thống', cue: '[Chuyển slide 12. Khung trái: đọc phép tính đùi gà. Khung phải: bốn việc làm tồn thay đổi. Cuối cùng chỉ chuỗi bốn ô ở dưới.]', ask: ['trungtin', 'huydon'], say: [
  'Đây là cách kho nguyên liệu hoạt động. Bên trái là **định mức**, giống như công thức nấu ăn viết bằng con số. Một phần Gà sốt cay cần 180 gam đùi gà, 60 gam bột chiên, 40 mi li lít dầu, 40 mi li lít sốt và một hộp giấy. Mỗi dòng có thêm phần trăm **hao hụt chế biến**, ở đây là 3 phần trăm, vì lúc sơ chế luôn mất đi một ít.',
  'Ví dụ khách đặt hai phần. Hệ thống lấy 180 nhân 2, cộng thêm 3 phần trăm, ra gần **371 gam đùi gà** và trừ đúng số đó trong kho. Các nguyên liệu khác tính tương tự. Hộp giấy ra 2,06 cái vì phần hao hụt được tính trung bình, chứ không phải trừ hộp lẻ thật.',
  'Bên phải là bốn việc làm tồn kho thay đổi. **Nhập hàng** thì cộng vào. **Đơn giao xong** thì tự trừ, chủ quán không phải làm gì. **Hủy đồ hỏng** thì trừ, và ghi riêng để không lẫn với mất mát. **Kiểm kê** thì khác: chủ quán đếm kho thật rồi nhập con số đó, hệ thống đặt lại tồn theo số đếm. Mỗi việc là một dòng nhật ký, không sửa đè lên nhau, nên lúc nào cũng tra lại được.',
  'Ở dưới là đường đi của một lần trừ kho. Tài xế bấm giao xong, dịch vụ đơn hàng ghi sự kiện, Kafka chuyển sang dịch vụ nhà hàng. Trước khi trừ, hệ thống hỏi: **đơn này đã trừ chưa?** Nếu rồi thì bỏ qua. Bước hỏi này cần thiết vì Kafka có thể gửi một tin hai lần, và ta không muốn trừ kho hai lần cho một đơn.',
  'Nhóm chọn trừ lúc **giao xong** chứ không trừ lúc đặt, để đơn bị hủy giữa chừng không làm sai kho. Đổi lại, nếu quán đã nấu mà đơn bị hủy thì chủ quán phải tự ghi hủy phần đó.',
] },
{ t: 'Cơ chế ca làm và giờ mở cửa', part: '2 · Hệ thống', cue: '[Chuyển slide 13. Chỉ ảnh màn hình trước, rồi đi bước 1, 2, 3.]', ask: ['xepca', 'luotxem'], say: [
  'Tiếp theo là ca làm. Trên màn hình, mỗi dòng là một ca: thứ mấy, từ giờ nào đến giờ nào, vị trí bếp, đóng gói hay thu ngân, mấy người, lương mỗi giờ bao nhiêu. Mục đích không phải để chấm công, mà để biết **mỗi giờ mở cửa tốn bao nhiêu tiền công**.',
  'Bước một là tính tiền công. Quán Gà Rán Giòn Tan có 3 người bếp, mỗi người 30 nghìn, và 2 người đóng gói, mỗi người 24 nghìn. Cộng lại, mỗi giờ mở cửa tốn **138 nghìn đồng** tiền công. Hệ thống chỉ cộng những ca đang trực ở giờ đó; quán mở từ 10 giờ 30 thì giờ thứ 10 chỉ tính một nửa.',
  'Bước hai là tìm **giờ đang mở mà lỗ**: lãi gộp trung bình của giờ đó thấp hơn 90 phần trăm tiền công thì nêu ra. Ví dụ quán Cơm gà G lúc 2 giờ chiều gần như không có đơn, lãi gộp chưa tới 100 đồng, trong khi tiền công là 80 nghìn.',
  'Bước ba thì ngược lại, tìm **giờ đang đóng mà có khách tìm**. Lấy số lượt xem quán lúc đóng cửa, nhân với tỷ lệ người xem trở thành người đặt ở cùng giờ khi quán mở. Quán Cơm tấm B lúc 9 giờ tối thứ Sáu có hơn 37 lượt xem mỗi tuần, ước khoảng **2 đơn mỗi tuần** bị bỏ lỡ.',
  'Hệ thống không tự xếp ca và không khuyên cắt người, chỉ đưa con số để cân nhắc. Giờ vắng có khi vẫn cần người để sơ chế, và điều đó chỉ chủ quán biết. Em cũng nói thêm là lượt xem theo giờ hiện lấy từ bộ mô phỏng, ứng dụng thật chưa ghi lại.',
] },
{ t: 'Giao diện chủ quán', part: '2 · Hệ thống', cue: '[Chuyển slide 14. Chỉ theo số 1 đến 3. Nếu demo trực tiếp thì mở ứng dụng ở đây.]', ask: ['hua'], say: [
  'Ghép tất cả lại, đây là những gì chủ quán thấy khi mở máy buổi sáng. Phần một là bản tin và danh sách việc nên làm, việc gấp nằm trên. Việc đầu tiên ở đây là đùi gà hao hụt bất thường: thấp hơn tồn trên giấy khoảng **11 phần trăm** lượng đã dùng, trong khi trước đó thường chỉ 3 phần trăm. Kèm theo là ba việc cần kiểm tra. Mỗi mục có nút “Đã áp dụng” và “Bỏ qua”, và lựa chọn được lưu lại để sau này đo xem lời khuyên nào có ích.',
  'Phần hai là số phần nên nấu. Ví dụ Gà sốt cay: dự báo bán 24 phần, dao động từ 14 đến 37, và nên nấu **29 phần**. Bên cạnh luôn có cột “đang làm” để chủ quán so với thói quen của mình.',
  'Phần ba là ô hỏi đáp. Chủ quán hỏi bằng lời của mình, và dưới câu trả lời có ghi **đã đối chiếu bao nhiêu con số, lấy từ nguồn nào**.',
] },
{ t: 'Dữ liệu', part: '3 · Dữ liệu', cue: '[Chuyển slide 15. Nói rõ và chậm; đây là chỗ hay bị hỏi nhất. Dừng ở khung cuối.]', ask: ['mophong', 'caodulieu'], say: [
  'Phần ba là dữ liệu, và em xin nói thẳng: Eatzy chưa có người dùng thật, nên số liệu kinh doanh là **dữ liệu mô phỏng**. Phần thật là thời tiết theo giờ ở Thủ Đức và ngày lễ Việt Nam. Còn quán, món, khách, đơn hàng, tồn kho là mô phỏng; lời đánh giá được ghép từ mẫu câu.',
  'Quy mô là 15 quán, 96 món, **64 nghìn 800 đơn** trong 99 ngày, và hơn 5 nghìn 800 đánh giá có lời. Số đơn mỗi giờ phụ thuộc vào thứ trong tuần, giờ trong ngày, ngày lễ, thời tiết, khuyến mãi, uy tín của quán, cộng thêm dao động ngẫu nhiên.',
  'Mô phỏng có một lợi thế mà dữ liệu thật không có, đó là **đáp án ẩn**. Bộ mô phỏng ghi riêng những điều ngoài đời không ai biết chắc: khách muốn mua mà không mua được bao nhiêu, sự cố bắt đầu từ ngày nào. Advisor không được đọc phần này, chỉ chương trình chấm điểm được đọc, giống như giáo viên giữ đáp án.',
  'Nhóm không cào đánh giá từ các nền tảng vì điều khoản cấm, và dữ liệu cào về cũng không có đơn hàng, tồn kho đi kèm. Vì vậy, mong thầy đọc các kết quả sau đúng mức: chúng cho biết hệ thống có **tìm lại được điều đã cài sẵn** hay không, chứ không phải độ chính xác ngoài đời.',
] },
{ t: 'Phân tích tương quan', part: '3 · Dữ liệu', cue: '[Chuyển slide 16. Giải thích “tương quan” trước, rồi ba biểu đồ từ trái sang phải, mỗi biểu đồ rút ra một ý ở khung bên dưới.]', ask: ['tuongquan'], say: [
  'Trước khi dựng mô hình, nhóm xem dữ liệu để biết nhu cầu **liên quan đến điều gì**. Đây là phần phân tích tương quan, tức là xem hai đại lượng có tăng giảm cùng nhau hay không. Để so được món bán chạy với món bán chậm, mỗi món được so với mức trung bình của chính nó.',
  'Biểu đồ thứ nhất là theo thứ. Thứ Sáu và thứ Bảy đông hơn trung bình gần 6 phần trăm, còn thứ Hai thấp hơn khoảng 5 phần trăm rưỡi.',
  'Biểu đồ thứ hai thú vị hơn: ngày mưa so với ngày khô. Tính chung cả 15 quán thì mưa chỉ làm nhu cầu tăng 1,8 phần trăm, trông như không có tác dụng. Nhưng tách ra thì quán lẩu tăng **18 phần trăm**, còn quán hồng trà giảm **17 phần trăm rưỡi**. Hai chiều ngược nhau nên triệt tiêu khi tính chung. Vì vậy nhóm làm **mỗi quán một mô hình riêng**.',
  'Biểu đồ thứ ba là hệ số tương quan. Số 0 là không liên quan, số 1 là đi cùng nhau hoàn toàn. Mạnh nhất là khuyến mãi, cũng chỉ **0,23**; giá thì âm, nghĩa là giá cao hơn thường ngày thì bán ít đi. Kết luận: không yếu tố nào đủ mạnh để đoán một mình, nên phải kết hợp chúng trong một mô hình.',
  'Vì là dữ liệu mô phỏng, các mối liên hệ này do nhóm đặt vào khi sinh dữ liệu. Phần phân tích cho thấy chúng thực sự hiện ra trong số liệu, và mô hình có cái để học.',
] },
{ t: 'Bù nhu cầu bị che', part: '4 · Phương pháp', cue: '[Chuyển slide 17. Chỉ vào vạch 18 giờ, rồi các cột nét đứt. Nếu chia hai người trình bày thì đổi người ở đây.]', ask: ['hethang'], say: [
  'Sang phần phương pháp. Việc đầu tiên trước khi dự báo là hiểu cho đúng dữ liệu. Trên hình, cột xanh là số phần bán được theo giờ. Đến 18 giờ thì hết món. Máy nhìn vào sẽ tưởng khách chỉ cần 22 phần. Thực ra những cột nét đứt là khách **vẫn muốn mua mà không còn để bán**. Trong nghiên cứu, hiện tượng này gọi là nhu cầu bị che.',
  'Cách bù rất dễ hiểu. Nhìn nhịp đơn thường ngày của quán, tới 18 giờ mới qua khoảng 65 phần trăm lượng đơn. Vậy nhu cầu cả ngày ước lượng bằng 22 chia 0,65, khoảng **34 phần**. Nhóm chặn mức bù tối đa gấp ba lần, để những ngày hết quá sớm không bị phóng đại.',
  'Nếu bỏ qua bước này thì hệ thống rơi vào vòng lặp: bán ít nên khuyên nấu ít, nấu ít nên hết sớm, rồi lại càng bán ít hơn.',
] },
{ t: 'Mô hình dự báo', part: '4 · Phương pháp', cue: '[Chuyển slide 18. Đi từ trái sang phải: yếu tố, mô hình, khoảng dự báo.]', ask: ['lightgbm', 'thoitiet'], say: [
  'Bước tiếp theo là kết hợp các mối liên quan vừa thấy vào một mô hình. Nhóm dùng **17 yếu tố**, chia thành: lịch, thời tiết, giá, tình hình bán gần đây, sự kiện, và bản thân món đó. Nguyên tắc là yếu tố nào cũng phải **biết trước** ngày cần dự báo, nếu không thì là nhìn trộm tương lai.',
  'Mô hình là LightGBM. Có thể hình dung nó gồm rất nhiều cây quyết định nhỏ, cây sau sửa phần sai của cây trước. Nhóm chọn nó thay vì học sâu vì mỗi món chỉ có khoảng 100 ngày lịch sử, quá ít cho mô hình lớn. Trong cuộc thi M5, đội thắng và gần như toàn bộ nhóm 50 đội đầu cũng dùng LightGBM.',
  'Kết quả không phải một con số mà là **một khoảng**. Ví dụ Gà sốt cay: thấp là 14, giữa là 24, cao là 37 phần. Khoảng này giúp chủ quán biết nên phòng cho ngày đông đến đâu.',
  'Em xin lưu ý: có liên quan chưa chắc là nguyên nhân. Trời mưa mà bán ít có thể vì hôm đó là thứ Hai. Nên các yếu tố được đưa vào cùng lúc, và ở câu hỏi một, nhóm bỏ riêng thời tiết ra để đo đúng phần đóng góp của nó.',
] },
{ t: 'Newsvendor', part: '4 · Phương pháp', cue: '[Chuyển slide 19. Chỉ vạch giữa 24, rồi vạch 29 trên biểu đồ.]', ask: ['newsvendor'], say: [
  'Biết khoảng dự báo rồi, vậy nên nấu bao nhiêu? Nhóm dùng bài toán kinh điển tên là **newsvendor, người bán báo**. Buổi sáng người bán phải lấy báo trước khi biết bán được bao nhiêu; lấy dư thì ế, lấy thiếu thì mất khách. Món ăn trong ngày cũng y như vậy.',
  'Lấy ví dụ Gà sốt cay. Thiếu một phần thì mất tiền lãi, gần 45 nghìn đồng. Thừa một phần thì mất tiền vốn, khoảng 20 nghìn đồng. Vì thiếu đắt hơn thừa, công thức khuyên nấu đủ cho **69 phần trăm** số ngày, tức **29 phần**, cao hơn mức giữa là 24.',
  'Trên biểu đồ, mỗi cột là khả năng khách muốn mua đúng bấy nhiêu phần. Phần tô xanh là những ngày mà 29 phần là đủ bán.',
  'Em xin kể thêm một chuyện. Bản đầu tiên của nhóm chỉ nối thẳng ba mức thấp, giữa, cao rồi lấy điểm ở giữa, nên ra 31 phần, tức là khuyên nấu dư. Khi rà lại nhóm mới phát hiện và sửa để dùng đúng đường phân phối. Khác biệt nghe nhỏ, nhưng ở phần kết quả thầy sẽ thấy nó **đảo ngược kết luận**.',
] },
{ t: 'Gợi ý nhập nguyên liệu', part: '4 · Phương pháp', cue: '[Chuyển slide 20. Đọc bảng bên trái từ trên xuống như một phép tính.]', ask: ['haohut3'], say: [
  'Từ số phần nên nấu, hệ thống suy ra nguyên liệu cần nhập. Em lấy khoai tây làm ví dụ. Cộng lượng khoai của tất cả các món có dùng khoai, mỗi ngày cần khoảng **5 ký 4**.',
  'Hàng giao mất 2 ngày, chủ quán muốn dự phòng 2 ngày, cộng thêm 1 ngày đang bán, nên trong kho phải có đủ cho 5 ngày, tức gần 27 ký. Hiện còn hơn 8 ký, thiếu khoảng 18 ký rưỡi. Làm tròn theo gói của nhà cung cấp thì đặt **19 ký**, hết 532 nghìn đồng, và phải chốt đơn trước 5 giờ chiều.',
  'Cách này gọi là đặt hàng tới mức cần có. Nói đơn giản thì giống đổ xăng: không đợi cạn mới đổ, mà đổ đủ để đi tới lần đổ sau, cộng thêm một ít phòng khi kẹt xe.',
  'Hệ thống còn gắn hai nhãn. “Khẩn” khi hàng còn đủ ít hơn thời gian giao: khoai còn dùng được một ngày rưỡi mà giao mất hai ngày, nên phải đặt ngay. “Coi chừng dư” cho đồ mau hỏng mà tồn quá nhiều so với hạn dùng.',
] },
{ t: 'Phát hiện thất thoát', part: '4 · Phương pháp', cue: '[Chuyển slide 21. Khung trái: ba định nghĩa. Biểu đồ phải: chỉ cột 29/11 cao vọt.]', ask: ['ucga', 'matrom'], say: [
  'Cũng từ kho nguyên liệu, hệ thống tìm được chỗ thất thoát. Vì kho tự trừ theo định mức nên lúc nào cũng có con số **tồn trên giấy**: lần đếm trước, cộng hàng nhập, trừ đi phần đã dùng và phần đã hủy. Cuối tuần chủ quán đếm kho thật. Hai con số lệch nhau bao nhiêu, đem chia cho lượng đã dùng, ra tỷ lệ hao hụt của tuần.',
  'Lệch một lần có thể do cân sai, nhưng **lệch cùng một chiều** thì đáng ngờ. Hệ thống cộng dồn phần lệch cao hơn mức bình thường của chính nguyên liệu đó, vượt ngưỡng thì báo. Phương pháp này tên là CUSUM, do Page đề xuất năm 1954 cho kiểm soát chất lượng.',
  'Bên phải là số liệu của đùi gà. Các tuần trước chỉ hao từ 2 đến 6 phần trăm. Từ ngày 23 tháng 11, kịch bản cho đùi gà bị lấy bớt; lần đếm ngày 29 nhảy lên **12 phần trăm** và hệ thống báo ngay ở lần đếm đó.',
  'Lời báo chỉ nói là **bất thường**, không kết luận là mất trộm. Nguyên nhân có thể là định lượng quá tay, nhà cung cấp giao thiếu, hay quên ghi hủy, nên bản tin gợi ý kiểm tra lần lượt từng khả năng.',
] },
{ t: 'Phân tích đánh giá', part: '4 · Phương pháp', cue: '[Chuyển slide 22. Đi theo năm bước ở trên, dùng câu đánh giá mẫu làm ví dụ xuyên suốt.]', ask: ['nhan', 'inject', 'hua'], say: [
  'Tiếp theo là đánh giá của khách. Lấy câu này làm ví dụ: “khoai tây chiên túi ướt nhẹp vì sốt chảy”. Hệ thống đọc và gắn mã vấn đề, ở đây là đổ sốt và bao bì. Có **13 mã** như vậy: nhạt, mặn, giao trễ, nguội, thiếu món, v.v.',
  'Bước quan trọng là bước ba. Tuần này ba người chê mặn, tuần trước một người: đó là vấn đề thật hay ngẫu nhiên? Hệ thống so tỷ lệ bị chê trong 14 ngày gần nhất với 56 ngày trước đó bằng **kiểm định thống kê**, và chỉ báo khi mức tăng đủ rõ và có ít nhất bốn lượt nhắc.',
  'Khi đã báo thì kèm luôn nguyên nhân thường gặp, việc nên làm và bản nháp trả lời khách. Nháp không được hứa bồi thường hay tặng voucher, và chủ quán luôn đọc trước khi gửi.',
  'Để đọc đánh giá, nhóm làm hai cách và so với nhau: một là từ điển kèm luật, hai là Gemini. Với Gemini, mỗi nhãn phải kèm **đoạn chép nguyên văn** từ lời khách, và mã nguồn kiểm tra đoạn đó có thật.',
] },
{ t: 'Giá, thực đơn, giờ mở cửa', part: '4 · Phương pháp', cue: '[Chuyển slide 23. Mỗi cột một mối liên hệ. (Có thể lược cột phải nếu thiếu giờ.)]', ask: ['cogian'], say: [
  'Slide này là ba mối liên hệ giúp bán có lãi hơn. Thứ nhất, **giá và lượng mua**. Độ co giãn cho biết giá đổi một phần trăm thì lượng mua đổi bao nhiêu phần trăm. Hệ thống tách riêng ảnh hưởng của giá khỏi thứ trong tuần, mưa và khuyến mãi, và chỉ đề xuất giảm giá khi ước lượng đủ tin cậy.',
  'Thứ hai, **mức bán và mức lãi**. Ma trận Kasavana và Smith chia món thành bốn nhóm: món vừa chạy vừa lãi thì giữ, món chạy mà lãi thấp thì tìm cách giảm vốn, món lãi cao mà bán chậm thì quảng bá, còn lại thì cân nhắc bỏ.',
  'Thứ ba, **món này với món kia**: hai món hay được mua chung hơn mức ngẫu nhiên thì gợi ý làm combo. Còn giờ mở cửa thì so lãi từng giờ với tiền công ca làm, như em đã nói ở phần hệ thống. Và khi không đủ dữ liệu, hệ thống nói thẳng là **chưa đủ dữ liệu** chứ không đoán.',
] },
{ t: 'Mô hình ngôn ngữ lớn và phản biện', part: '4 · Phương pháp', cue: '[Chuyển slide 24. Đi theo sơ đồ, dừng lâu ở ô xanh Phản biện và đường nét đứt.]', ask: ['critic', 'ch4a', 'inject', 'chiphi'], say: [
  'Cuối phần phương pháp là hỏi đáp. Khi chủ quán hỏi “mai cần nhập nguyên liệu gì”, Gemini **không tự trả lời ngay**. Nó chọn công cụ phù hợp trong chín công cụ, mã nguồn chạy phép tính, rồi Gemini viết lại thành câu dễ hiểu.',
  'Trước khi câu trả lời tới chủ quán, có một bước **phản biện viết bằng mã Python**, không phải bằng AI. Nó lấy từng con số trong câu trả lời, đối chiếu với kết quả công cụ. Số nào không có nguồn thì bắt viết lại, tối đa hai vòng; vẫn sai thì bỏ câu đó và báo rõ là đã bỏ.',
  'Vì sao không để AI tự kiểm tra AI? Vì một nghiên cứu ở hội nghị ICLR 2024 cho thấy mô hình ngôn ngữ khó tự sửa lỗi suy luận nếu không có phản hồi từ bên ngoài. Ở đây, mã nguồn chính là phản hồi bên ngoài đó.',
  'Nhóm cũng phòng trường hợp khách cố tình viết câu ra lệnh cho AI trong đánh giá. Lời khách luôn bị coi là dữ liệu, và mô hình không có công cụ nào để sửa hay xóa.',
] },
{ t: 'Cách đo', part: '5 · Kết quả', cue: '[Chuyển slide 25. Giải thích kỹ WAPE và F1, các chỉ số còn lại lướt nhanh.]', ask: [], say: [
  'Sang phần kết quả. Trước hết em xin giải thích cách đọc con số. **WAPE** là tổng số phần đoán lệch chia cho tổng số phần thật: 0,31 nghĩa là trên mỗi 100 phần thì lệch 31 phần, càng thấp càng tốt. **F1** gộp hai điều, gắn nhãn có đúng không và có bỏ sót không, càng gần 1 càng tốt.',
  'Khi đo, nhóm giữ ba nguyên tắc: không nhìn trước tương lai; luôn so với một mốc, kể cả mốc rất đơn giản; và **báo cáo cả kết quả xấu**.',
] },
{ t: 'Kết quả dự báo và CH1', part: '5 · Kết quả', cue: '[Chuyển slide 26. Biểu đồ trái trước, chỉ cặp cột “ngày hết món”; rồi biểu đồ phải; rồi khung CH1.]', ask: ['thoitiet', 'hethang'], say: [
  'Kết quả thứ nhất: bù nhu cầu bị che có ích rõ nhất. Sai số so với nhu cầu thật giảm **7 phần trăm** tính chung, và giảm **30 phần trăm** ở những ngày hết món.',
  'Mô hình LightGBM có sai số 0,311, so với 0,326 của cách lấy trung bình 7 ngày, tức tốt hơn khoảng 4,6 phần trăm. Con số này khiêm tốn, nhưng ở mức từng món từng ngày thì khó hơn nhiều: trong M5, cải thiện ở cấp thấp nhất cũng chỉ khoảng 3 phần trăm. Hai bộ dữ liệu khác nhau nên em chỉ nêu để thầy hình dung độ khó. Khoảng dự báo thì hơi rộng: lẽ ra phủ 80 phần trăm số ngày, thực tế phủ 87.',
  '**Trả lời câu hỏi một:** thêm thời tiết thì sai số giảm **2,6 phần trăm**, và chỉ 8 trên 15 quán tốt lên. Có ích, nhưng ít và không đều. Bài học ở đây là hiểu đúng dữ liệu đem lại nhiều hơn so với thêm dữ liệu.',
] },
{ t: 'Kết quả CH2, sự cố, hao hụt', part: '5 · Kết quả', cue: '[Chuyển slide 27. Đọc hai số xanh trong bảng, rồi nói ngay câu “chưa chắc chắn”; sau đó sang biểu đồ bên phải.]', ask: ['newsvendor', 'ucga'], say: [
  '**Trả lời câu hỏi hai:** nấu theo newsvendor thì lãi gộp tăng **1,4 phần trăm**, tiền hàng thừa giảm **3,9 phần trăm**, đo trên 42 ngày của 15 quán. Chia thành ba khoảng 14 ngày thì cả ba đều tăng.',
  'Tuy vậy nhóm chỉ dám nói là **có dấu hiệu tốt, chưa chắc chắn**. Khoảng tin cậy 95 phần trăm đi từ âm 0,1 đến 3,1, tức là vẫn chạm số không, và chỉ 8 trên 15 quán lãi hơn. Lý do là cách làm quen thuộc, trung bình 7 ngày nhân 1,1, vốn đã khá tốt.',
  'Đây cũng là chỗ em nhắc lúc nãy. Với bản đầu tính chưa đúng phân phối, lãi lại **giảm** 0,9 phần trăm và hàng thừa tăng 29 phần trăm. Nếu không rà lại, nhóm đã kết luận rằng phương pháp này vô ích. Bài học là khi kết quả xấu thì phải tìm nguyên nhân trước khi kết luận.',
  'Về phát hiện sự cố: đổ sốt, nước dùng nhạt và món mặn được báo sau **9, 6 và 4 ngày**, chỉ 2 lần báo nhầm trên 150 lượt quét. Vụ đùi gà được CUSUM báo sau **6 ngày**, luật cũ mất 13 ngày. Kho đếm mỗi Chủ nhật nên 6 ngày đã là sớm nhất có thể.',
  'Vẫn có chỗ bỏ sót: ức gà cũng bị thất thoát cùng lúc nhưng mức lệch quá nhỏ, dưới ngưỡng, nên hệ thống không báo.',
] },
{ t: 'Kết quả CH3 và CH4', part: '5 · Kết quả', cue: '[Chuyển slide 28. Nói CH3, CH4, rồi bắt buộc nói khung viền đỏ về nhãn.]', ask: ['ch4a', 'nhan', 'ch4b', 'chiphi'], say: [
  '**Trả lời câu hỏi ba:** Gemini đọc đánh giá **ngang** từ điển chứ không hơn, F1 **0,987 so với 0,990**. Có một điều kiện: từ điển phải được biết trước tên các món của quán để bỏ qua. Nếu không, nó thấy “thịt nguội” thì tưởng khách chê món nguội, và điểm chỉ còn 0,947. Gemini nhỉnh hơn ở việc đoán cảm xúc chung.',
  'Em xin nói rõ một điều: nhãn dùng để chấm do **một mô hình khác là Claude gán, không phải người gán**, và lời đánh giá ghép từ mẫu câu. Vì vậy các điểm này nên hiểu là mức trần, với đánh giá thật thì sẽ thấp hơn.',
  '**Trả lời câu hỏi bốn:** trên 36 câu hỏi, nhiều tác tử **không đúng hơn** một tác tử. Cả hai đều nêu đủ 32 trên 33 số liệu chính, nhưng nhiều tác tử tốn gấp 2,1 lần token và chậm gấp 2,8 lần. Lý do là phần khó, tức tính toán, đã nằm trong mã nguồn. Kết quả này cùng chiều với nghiên cứu của Cemri năm 2025. Vì vậy sản phẩm mặc định dùng một tác tử.',
  'Còn bước phản biện thì có tác dụng: nhóm cố ý sửa sai số trong câu trả lời, nó bắt được **93 phần trăm**. Điểm yếu là khi tráo hai số đúng cho nhau thì chỉ bắt được 61 phần trăm.',
] },
{ t: 'Kết luận', part: '6 · Kết luận', cue: '[Chuyển slide 29. Đọc cột “Trả lời”, rồi ba khung, rồi dừng ở câu kết luận chung.]', ask: [], say: [
  'Tổng kết lại bốn câu hỏi. Thời tiết có giúp, nhưng ít. Newsvendor có dấu hiệu lãi hơn, nhưng chưa chắc chắn. Mô hình ngôn ngữ lớn đọc đánh giá ngang với từ điển. Nhiều tác tử thì không đúng hơn mà tốn gấp đôi. Nhóm đã dùng chính các kết quả này để chỉnh sản phẩm, như cột bên phải.',
  'Có ích rõ nhất là bốn thứ: bù nhu cầu bị che, phát hiện sự cố qua đánh giá, phát hiện hao hụt, và kiểm số bằng mã nguồn. Có ích nhưng cần điều kiện là newsvendor, vì phải dùng đúng phân phối, và độ nhạy giá, mới có 4 trên 96 món đủ tin cậy. Chưa có lợi là dùng nhiều tác tử và lịch bóng đá.',
  'Kết luận chung: với quán nhỏ, giá trị đến từ việc **hiểu đúng dữ liệu và kiểm chứng được**, nhiều hơn là từ một mô hình phức tạp hơn.',
] },
{ t: 'Ý nghĩa, hạn chế, hướng phát triển', part: '6 · Kết luận', cue: '[Chuyển slide 30. Ba cột từ trái sang phải, kết ở câu cuối slide, nói chậm.]', ask: ['mophong', 'trienkhai'], say: [
  'Đề tài có ích cho ai? Chủ quán biết việc cần làm trong ngày, kèm lý do bằng số. Khách có góp ý thì được phát hiện sớm. Nền tảng khai thác thêm được dữ liệu đã có. Về học thuật, nhóm đóng góp một bộ mô phỏng có đáp án ẩn, và một cách kiểm số của mô hình ngôn ngữ bằng mã nguồn.',
  'Hạn chế lớn nhất là dữ liệu mô phỏng, trong một khu vực, khoảng 100 ngày. Nhãn chấm do mô hình gán. Mỗi loại sự cố chỉ có vài kịch bản. Và **chưa có chủ quán thật nào dùng thử**, nên nhóm chưa biết đề xuất nào sẽ được làm theo.',
  'Vì vậy hướng quan trọng nhất là thử với một đến hai quán thật trong vài tháng. Song song đó là cho người gán nhãn đánh giá thật, ghi lượt xem thật, đưa ngày nghỉ vào mô hình, và dự báo theo khung giờ.',
  'Nếu chỉ nhớ một điều từ bài hôm nay, em mong đó là: **mã nguồn tính số, mô hình diễn đạt, con người quyết định**.',
] },
{ t: 'Tài liệu tham khảo (1)', part: 'Tham khảo', cue: '[Chuyển slide 31. Chỉ dừng vài giây; quay lại slide này khi được hỏi nguồn.]', ask: [], say: [
  'Đây là các tài liệu nhóm đã dùng, gồm số liệu thị trường, sản phẩm hiện có và các bài nghiên cứu.',
] },
{ t: 'Tài liệu tham khảo (2)', part: 'Tham khảo', cue: '[Chuyển slide 32.]', ask: [], say: [
  'Danh sách đầy đủ nằm trong báo cáo.',
] },
{ t: 'Cảm ơn và hỏi đáp', part: 'Hỏi đáp', cue: '[Chuyển slide 33. Giữ slide này khi hỏi đáp; câu hỏi dự kiến nằm trong tài liệu Nội dung chi tiết, mục 4.]', ask: [], say: [
  'Phần trình bày của nhóm em đến đây là hết. Em xin cảm ơn thầy và các bạn đã lắng nghe, và mong nhận được câu hỏi, góp ý ạ.',
] },
];
// ---- thời lượng ước tính theo số tiếng; số viết bằng chữ số đọc dài hơn nên tính thêm
const syl = s => s.replace(/\*\*/g, '').split(/[\s–]+/).filter(Boolean).reduce((n, w) => n + (/\d/.test(w) ? 1 + Math.min(3, (w.match(/\d/g) || []).length) : /^[A-Za-z]{6,}$/.test(w) ? 2 : 1), 0);
let t = 0;
slides.forEach((s, i) => { s.n = i + 1; s.syl = s.say.reduce((a, x) => a + syl(x), 0); s.sec = Math.max(8, Math.round((s.syl / RATE * 60 + GAP) / 5) * 5); s.from = t; t += s.sec; s.to = t; });
const mmss = x => String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0');

// ---- tài liệu tham khảo trên slide (đã kiểm thông tin xuất bản, 24/12/2026)
const refs = [
  'Momentum Works (2026). Food Delivery Platforms in Southeast Asia 6.0. Số của Việt Nam theo The Investor, 29/01/2026.',
  'iPOS.vn, Nestlé Professional (2026). Báo cáo thị trường Kinh doanh Ẩm thực tại Việt Nam năm 2025. Thông cáo 08/04/2026.',
  'UNEP (2024). Food Waste Index Report 2024.',
  'Luca, M. (2016). Reviews, Reputation, and Revenue: The Case of Yelp.com. HBS Working Paper 12-016.',
  'Grab (2025). Grab deploys agentic AI to empower merchants and driver partners. 08/04/2025.',
  'Rodrigues, M. và cs. (2024). Machine learning models for short-term demand forecasting in food catering services. J. Cleaner Production, 435, 140265.',
  'Huber, J. và cs. (2019). A data-driven newsvendor problem: From data to decision. Eur. J. Operational Research, 278(3), 904–915.',
  'Liu, D., Wang, W., Zhao, Y. (2022). Effect of weather on online food ordering. Kybernetes, 51(1), 165–209.',
  'Makridakis, S. và cs. (2022). M5 accuracy competition: Results, findings, and conclusions. Int. J. Forecasting, 38(4), 1346–1364.',
  'Ke, G. và cs. (2017). LightGBM: A Highly Efficient Gradient Boosting Decision Tree. NeurIPS 30.',
  'Agrawal, N., Smith, S. A. (1996). Estimating negative binomial demand… with unobservable lost sales. Naval Research Logistics, 43(6), 839–861.',
  'Khouja, M. (1999). The single-period (news-vendor) problem. Omega, 27(5), 537–553.',
  'Silver, E. A., Pyke, D. F., Thomas, D. J. (2016). Inventory and Production Management in Supply Chains, 4th ed. CRC Press.',
  'Page, E. S. (1954). Continuous inspection schemes. Biometrika, 41(1–2), 100–115.',
  'Hyndman, R. J., Koehler, A. B. (2006). Another look at measures of forecast accuracy. Int. J. Forecasting, 22(4), 679–688.',
  'Nguyễn Thị Minh Huyền và cs. (2018). VLSP shared task: Sentiment analysis. J. Computer Science and Cybernetics, 34(4), 295–310.',
  'Đặng Văn Thìn và cs. (2018). A transformation method for aspect-based sentiment analysis. J. Computer Science and Cybernetics, 34(4), 323–333.',
  'Montgomery, D. C., Runger, G. C. (2014). Applied Statistics and Probability for Engineers. Wiley.',
  'Varian, H. R. (2014). Intermediate Microeconomics. W. W. Norton.',
  'MacKinnon, J. G., White, H. (1985). Some heteroskedasticity-consistent covariance matrix estimators… J. Econometrics, 29(3), 305–325.',
  'Kasavana, M. L., Smith, D. I. (1982). Menu Engineering. Hospitality Publications.',
  'Agrawal, R., Imieliński, T., Swami, A. (1993). Mining association rules between sets of items… ACM SIGMOD Record, 22(2), 207–216.',
  'Yao, S. và cs. (2023). ReAct: Synergizing Reasoning and Acting in Language Models. ICLR.',
  'Wu, Q. và cs. (2023). AutoGen: Enabling Next-Gen LLM Applications via Multi-Agent Conversation. arXiv:2308.08155.',
  'Ji, Z. và cs. (2023). Survey of Hallucination in Natural Language Generation. ACM Computing Surveys, 55(12), 248.',
  'Huang, J. và cs. (2024). Large Language Models Cannot Self-Correct Reasoning Yet. ICLR. arXiv:2310.01798.',
  'Cemri, M. và cs. (2025). Why Do Multi-Agent LLM Systems Fail? arXiv:2503.13657.',
  'Greshake, K. và cs. (2023). Not What You’ve Signed Up For: … Indirect Prompt Injection. AISec, 79–90.',
  'Zheng, L. và cs. (2023). Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena. NeurIPS Datasets and Benchmarks.',
  'Newman, S. (2021). Building Microservices, 2nd ed. O’Reilly. · Richardson, C. (2018). Microservices Patterns. Manning.',
  'Open-Meteo. Historical Weather API. open-meteo.com (truy cập 12/2026).',
];
module.exports = { slides, refs, total: t, mmss, RATE };
if (require.main === module) { slides.forEach(s => console.log(String(s.n).padStart(2), mmss(s.from), '–', mmss(s.to), String(s.syl).padStart(4), s.t)); console.log('Tổng', mmss(t), slides.reduce((a, s) => a + s.syl, 0), 'tiếng'); }
