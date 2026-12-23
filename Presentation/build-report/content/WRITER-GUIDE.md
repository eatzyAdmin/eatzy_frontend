# Hướng dẫn viết nội dung chương cho báo cáo hợp nhất

Mỗi module trong `content/` là một tệp JS xuất ra các hàm trả về **mảng chuỗi XML** (dùng `ox.js`). Không viết XML tay.

```js
const ox = require('../ox');
const { P, H2, H3, H4, bullets, numbered, table, ucTable, figure, eq, frac, sub, sup, mr, code, note, tref, fref, eref } = ox;
const FIG = require('path').join(__dirname, '..', 'figs') + '/';
function ch10a() {
  const o = [];
  o.push(H2('Yêu cầu chức năng'));                       // không viết số mục, hệ thống tự đánh số 10.1, 10.2...
  o.push(P('Đoạn văn. **đậm**, `mã`, __nghiêng__. Tham chiếu ' + tref('khoa-bang') + ' và ' + fref('khoa-hinh') + '.'));
  o.push(...table('khoa-bang', 'Tiêu đề bảng', ['Cột 1', 'Cột 2'], [['a', 'b'], ['c', 'd\n• dòng gạch đầu dòng trong ô']], [2, 5], { center: [0] }));
  o.push(...ucTable('uc-xx', 'Đặc tả use case Xem dự báo', 'Use case Xem dự báo', [['Mô tả', '...'], ['Tác nhân', '...'], ['Tiền điều kiện', '...'], ['Hậu điều kiện', '...'], ['Luồng chính', '1. ...\n2. ...'], ['Luồng thay thế / ngoại lệ', '...']]));
  o.push(...figure('khoa-hinh', 'Tiêu đề hình', FIG + 'ten-tep.png', { width: 15 }));
  return o;                                               // module.exports = { ch10a }
}
```

## Quy tắc

* **Không** gọi `H1` (người ghép báo cáo đặt tiêu đề chương và đoạn dẫn). Bắt đầu bằng `H2`; `H3` cho mục con; nhãn đậm không đánh số dùng `H4('...')`.
* Số bảng/hình/công thức tự đánh số theo chương (`Bảng 10.3`). **Mỗi bảng và hình phải được nhắc trong văn bản trước hoặc ngay sau nó** bằng `tref(khóa)`/`fref(khóa)`. Khóa phải duy nhất toàn báo cáo: đặt tiền tố theo module (ví dụ `a-`, `b-`, `h-`).
* Bảng: tiêu đề cột, hàng là mảng chuỗi; `widths` là tỷ lệ tương đối; xuống dòng trong ô bằng `\n`; dòng bắt đầu `• ` thành gạch đầu dòng trong ô. Bảng dài tự lặp tiêu đề và không cắt hàng. `{ size: 20 }` để chữ nhỏ hơn (10 pt) cho bảng rộng nhiều cột.
* Hình: PNG trong `figs/`. Sơ đồ vẽ bằng **Mermaid**: viết `diagrams/<tên>.mmd`, chạy `node mmd.js <tên>` (ra `figs/<tên>.png`), rồi **mở ảnh PNG xem bằng mắt** (công cụ Read), sửa đến khi chữ rõ, không bị cắt, không quá nhỏ. Hình cao tối đa ~19 cm, rộng ≤ 15,5 cm; sơ đồ quá rộng thì đổi hướng (`flowchart TB`/`LR`) hoặc tách đôi. Use case dùng `flowchart` (tác nhân là hình chữ nhật bo tròn, use case là hình oval), sơ đồ lớp `classDiagram`, ER `erDiagram`, tuần tự `sequenceDiagram`, hoạt động `flowchart` hoặc `stateDiagram-v2`.
* Văn phong: tiếng Việt, “nhóm”, trung thực, giải thích **vì sao** (lý do chọn, đánh đổi), không rút gọn kiểu tóm tắt. Mỗi hình/bảng có đoạn dẫn và đoạn nhận xét.
* Công thức: `eq([mr('Q* = '), sup('F', '−1'), mr('(τ)')], 'khóa')`, tham chiếu bằng `eref('khóa')`.
* Mã nguồn: `code(['dòng 1', 'dòng 2'])` (chỉ đoạn ngắn có ý nghĩa, ≤ 25 dòng, lấy từ mã thật).
* Dẫn nguồn tham khảo bằng `[n]` chỉ khi đã có trong danh mục tham khảo của báo cáo (xem `content/refs.js`); cần nguồn mới thì thêm vào cuối mảng ở đó (không đổi thứ tự cũ).

## Xem thử

```
node preview.js content/<tệp>.js <hàm1[,hàm2]> 10 work/prev-<tên>.docx
powershell -File finalize.ps1 work\prev-<tên>.docx work\prev-<tên>-f.docx work\prev-<tên>.pdf
powershell -File render.ps1 work\prev-<tên>.pdf work\r-<tên> "1,2,3" 700      # PNG từng trang, rồi mở bằng Read
```

Render xong **phải xem ít nhất các trang đầu, một trang bảng, một trang hình**. Nếu Word đang bận (lỗi COM), chờ vài giây rồi chạy lại.

## Tính trung thực (bắt buộc)

* Chỉ mô tả điều có thật trong mã nguồn (`eatzy_microservices`, `eatzy_frontend`). Đọc mã rồi mới viết: tên bảng/cột, đường dẫn API, tên lớp, mã trạng thái phải khớp mã.
* Dữ liệu của Advisor là **mô phỏng** (thời tiết, ngày lễ là thật). Không nói có người dùng thật, không bịa số đo. Số đo lấy từ `eatzy-ai-service/eval/*.json` qua `require('../res')`.
* Điều gì chưa làm hoặc chưa đo thì nói là chưa.
