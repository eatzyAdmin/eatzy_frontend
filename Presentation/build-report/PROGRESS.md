# Tiến độ dựng báo cáo hợp nhất

* [x] 1. Khảo sát định dạng SRS và Đồ án 1 -> `FORMAT-NOTES.md`.
* [x] 2. Bộ sinh XML (`ox.js`), chuyển Đồ án 1 sang chuẩn SRS (`da1.js`), phần đầu (`front.js`), ghép (`build.js`), Word cập nhật trường (`finalize.ps1`).
* [x] 3. Nội dung chương 7 – 14 trong `content/` (chương 13 và tóm tắt sinh từ JSON).
* [x] 4. Dựng thử toàn bộ, kiểm tra mục lục, danh mục, trang bảng/hình/công thức/mã/UML.
* [ ] 5. Chờ số liệu cuối (weather_ablation.json, llm_eval.json) rồi dựng lại; viết chương mô-đun LLM (`content/chllm.js`, tự nhận khi có).

## Dựng lại
```
powershell -File make-final.ps1     # charts -> build -> Word cập nhật trường -> PDF -> chép ra Presentation\
```
Lưu ý: ổ C: dễ đầy. Word cần vài trăm MB trống; hết chỗ thì ảnh bị mất khỏi tệp lưu. Script dùng `D:\tmp-build` làm thư mục tạm của Word.
