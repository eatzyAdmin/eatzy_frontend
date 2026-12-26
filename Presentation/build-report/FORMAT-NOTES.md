# Ghi chú định dạng: báo cáo SRS mẫu so với Đồ án 1

Nguồn khảo sát: giải nén `BaoCao_Phần mềm Chế Bản.docx` (343 trang, 272 ảnh, 97 bảng, 370 chú thích) và `Báo cáo đồ án 1_...docx` (191 trang, 135 ảnh, 58 bảng, 140 chú thích) rồi đọc `word/styles.xml`, `document.xml`, `numbering.xml`, `footer1.xml`, `settings.xml`.
Báo cáo hợp nhất theo **chuẩn của SRS**; bảng dưới là điểm khác nhau và cách báo cáo hợp nhất xử lý.

## 1. Trang giấy, phông, đoạn văn

| Hạng mục | SRS (chuẩn áp dụng) | Đồ án 1 (cũ) | Báo cáo hợp nhất |
|---|---|---|---|
| Khổ giấy | A4 (11906 x 16838 dxa) | A4 | A4 |
| Lề (trên/phải/dưới/trái) | 1135 / 1133 / 851 / 1440 dxa (2,0 / 2,0 / 1,5 / 2,54 cm); header 708, footer 500 | 1134 / 1134 / 1134 / 1701 | theo SRS |
| Phông mặc định | Times New Roman 13 pt (`docDefaults`: sz 26) | Times New Roman 13 pt đặt ở style Normal (docDefaults là Calibri 11) | theo SRS (đặt ở `docDefaults`) |
| Giãn dòng | 1,5 (`line=360`) ở `docDefaults` | 1,5 ở Normal, sau đoạn 6 pt, căn đều | theo SRS |
| Đoạn thân bài | style `Thanbai`: thụt dòng đầu 720 dxa (1,27 cm), căn đều, trước 3 pt, sau 5 pt | không style riêng, không thụt dòng đầu | `Thanbai` cho mọi đoạn thân bài |
| Gạch đầu dòng | style `Gachdaudong` + danh sách `•` (cấp 0, thụt 720/360), `o` (cấp 1); căn đều, sau 3 pt | `ListParagraph`/đoạn thường có `numPr`, nhiều `numId` | `Gachdaudong`, giữ nguyên danh sách ĐA1, danh sách mới dùng `•` |
| Chữ trong bảng | style `Obang`: 12 pt, giãn dòng 1,15 | trộn 10 – 13 pt, viền xám, tô `F8FAFD` | `Obang` (12 pt) |
| Chữ nhỏ | style `Chunho`: 10 pt, giãn dòng đơn | không có | `Chunho` cho ghi chú dưới bảng, nguồn hình |
| Mã nguồn | không có style riêng | `HTMLCode` rời rạc | style `Code`: Consolas 9 pt, nền xám nhạt, vạch trái |

## 2. Tiêu đề và đánh số

* `Heading1`: **IN HOA**, đậm, 14 pt, **căn giữa**, trước 8 pt, sau 6 pt, `keepNext`, mỗi chương **sang trang mới** (`pageBreakBefore` đặt trên đoạn).
* `Heading2`, `Heading3`, `Heading4`: đậm, 13 pt, căn trái, trước 8 pt, sau 6 pt, `keepNext`; ĐA1 dùng `Heading3` nghiêng nên đổi sang đậm.
* Đánh số bằng **một danh sách nhiều cấp** gắn ở **mức đoạn** (`numPr`), không gắn vào style: cấp 0 `Chương %1.` (hậu tố dấu cách, không thụt), cấp 1 `%1.%2.` (thụt treo 720), cấp 2 `%1.%2.%3.` (treo 862), cấp 3 `%1.%2.%3.%4.` (treo 1080). Vì gắn ở mức đoạn nên `TÓM TẮT ĐỒ ÁN`, `TÀI LIỆU THAM KHẢO`, `PHỤ LỤC` là `Heading1` **không đánh số** nhưng vẫn vào mục lục. ĐA1 dùng “Chương 1:” (dấu hai chấm) gắn vào style; báo cáo hợp nhất dùng “Chương 1.” như SRS.
* Chương mở đầu bằng một đoạn **nghiêng** (`Thanbai` + nghiêng) giới thiệu nội dung chương; các mục `Heading3` “Giới thiệu / Đặc điểm...” viết theo mẫu.
* Nhãn đậm không đánh số (ví dụ tên phân hệ trước bảng) là đoạn `Thanbai` đậm, `keepNext`, không thụt dòng đầu.

## 3. Bảng

* Chú thích **phía trên** bảng, style `Caption` (nghiêng, căn giữa, trước 4 pt, sau 6 pt), `keepNext`. Nội dung: `Bảng <chương>.<số>: <tên>`.
* Số là trường `SEQ Bảng \* ARABIC \s 1` (đặt lại sau mỗi `Heading1`), phần “Bảng 3.” là chữ thường và chỉ có số là trường. ĐA1 để chú thích **dưới** bảng và đánh số liên tục (`Bảng 1..59`); đã chuyển lên trên và đổi sang số theo chương.
* Bảng: rộng 9331 – 9333 dxa (toàn bề rộng chữ), căn giữa; viền đơn 0,5 pt đen cả ngoài lẫn trong; **hàng tiêu đề** tô `D9D9D9`, chữ đậm, căn giữa, lặp lại đầu mỗi trang (`tblHeader`); mọi hàng `cantSplit`; ô có lề trên/dưới 40 dxa, trái/phải 90 dxa, căn giữa theo chiều dọc; nội dung `Obang`.
* Bảng đặc tả use case: 2 cột (nhãn ~ 2000 dxa, nội dung ~ 7333 dxa), hàng đầu gộp hai cột, tô xám, ghi “Use case ...”; các hàng Mô tả, Tác nhân, Tiền điều kiện, Hậu điều kiện, Luồng chính, Luồng thay thế / ngoại lệ.
* Bảng lớn (danh mục chức năng, phụ lục) chia hàng nhóm bằng một ô gộp cột, tô nhạt.

## 4. Hình, công thức

* Hình căn giữa (`jc=center`, trước 6 pt, sau 6 pt), chú thích **phía dưới**: `Hình <chương>.<số>: <tên>`, cùng style `Caption`, trường `SEQ Hình \* ARABIC \s 1`.
* Sơ đồ (use case, hoạt động, tuần tự, lớp, miền) vẽ bằng Mermaid, xuất PNG, chèn nội tuyến, rộng tối đa 15,5 cm.
* Công thức: đối tượng toán Office (OMML), căn giữa, số công thức `(chương.số)` căn phải bằng hai tab (giữa 4666, phải 9333). SRS ít công thức; báo cáo hợp nhất theo đúng cách đó và đánh số theo chương.

## 5. Phần đầu báo cáo và mục lục

Thứ tự trang SRS: **Bìa** (khung viền kép `thinThickSmallGap`/`thickThinSmallGap`, cỡ 3 pt, cách mép 24 pt, chỉ ở trang bìa) → **Lời cảm ơn** (`Title`) → **Mục lục** → **Danh mục hình** → **Danh mục bảng** → **Danh mục từ viết tắt** (bảng 2 cột) → **Tóm tắt đồ án** (`Heading1` không đánh số) → các chương → **Tài liệu tham khảo** → **Phụ lục**.

* Tiêu đề các trang đầu dùng style `Title` (đậm 14 pt, căn giữa, **không** vào mục lục).
* Mục lục: trường `TOC \o "1-3" \h \z \u`; `TOC1` đậm, `TOC2` thụt 280, `TOC3` thụt 560, tab phải có dấu chấm ở 9333 dxa. Danh mục hình/bảng: `TOC \h \z \c "Hình"` / `"Bảng"`, style `TableofFigures`.
* **Ba phần (section)**: (1) bìa có viền, không số trang; (2) các trang đầu, không số trang; (3) nội dung từ “Tóm tắt” trở đi, **đánh số lại từ 1**, chữ số thường (không dùng chữ số La Mã). ĐA1 đánh số từ bìa, dạng “2 | Page”.
* Chân trang: một trường `PAGE` căn giữa, có **đường kẻ ngang phía trên** (`pBdr/top` 1,5 pt, cách 4 pt). Không có đầu trang. Chỉ phần 3 có chân trang.
* SRS không có trang “Nhận xét của giảng viên”; báo cáo hợp nhất vẫn giữ một trang này (kiểu `Title`, 16 dòng chấm) vì đây là đồ án có người hướng dẫn.

## 6. Tài liệu tham khảo, phụ lục

* `TÀI LIỆU THAM KHẢO` và `PHỤ LỤC` là `Heading1` không số. Mục tham khảo đánh `[n]` thụt treo; trích dẫn trong bài dùng `[n]` (ĐA1 dùng chỉ số trên, giữ nguyên).
* Phụ lục: `Heading2` “Phụ lục A. ...”, “Phụ lục B. ...”; bảng dài dùng `Chunho`/`Obang`, có thể có trang xoay ngang.

## 7. Việc đã làm với Đồ án 1

Giữ nguyên toàn bộ nội dung chương 1 – 6 và kết luận; chỉ chuyển định dạng: style, đánh số tiêu đề, chuyển chú thích bảng lên trên, đánh số bảng/hình theo chương, chuẩn hóa 58 bảng theo mục 3, bỏ màu/cỡ chữ lẻ, dựng lại phần đầu và mục lục theo mục 5.
