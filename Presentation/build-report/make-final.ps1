# Dựng lại báo cáo: biểu đồ -> ghép Word -> Word cập nhật trường -> PDF -> chép ra Presentation\
# Lưu ý: (1) ổ C: dễ đầy, Word cần vài trăm MB trống nên dùng ổ D: làm thư mục tạm;
#        (2) mỗi lần dùng một tên tệp mới, vì Word có thể treo khi mở lại đúng đường dẫn của tệp từng bị tắt đột ngột.
param($tmp = 'D:\tmp-build')
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
New-Item -ItemType Directory -Force $tmp | Out-Null
$id = Get-Date -Format 'HHmmss'
Push-Location $here; node charts.js; node build.js work\raw.docx; Pop-Location
Copy-Item "$here\work\raw.docx" "$tmp\raw-$id.docx" -Force
$env:TEMP = $tmp; $env:TMP = $tmp
& powershell -File "$here\finalize.ps1" "$tmp\raw-$id.docx" "$tmp\final-$id.docx" "$tmp\final-$id.pdf"
$dst = Split-Path -Parent $here
Copy-Item "$tmp\final-$id.docx" "$dst\BaoCao_DoAn_Eatzy_HoanChinh.docx" -Force
Copy-Item "$tmp\final-$id.pdf" "$dst\BaoCao_DoAn_Eatzy_HoanChinh.pdf" -Force
Remove-Item "$tmp\raw-$id.docx" -Force
"XONG" | Out-File "$tmp\copied.flag"
