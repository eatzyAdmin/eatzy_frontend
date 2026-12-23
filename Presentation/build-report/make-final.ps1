# Dựng lại báo cáo: build -> Word cập nhật trường -> xuất PDF. Dùng ổ D: làm thư mục tạm vì ổ C: dễ đầy (Word cần hàng trăm MB; hết chỗ thì mất ảnh).
param($tmp = 'D:\tmp-build')
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
New-Item -ItemType Directory -Force $tmp | Out-Null
Remove-Item "$tmp\final.*" -Force -ErrorAction SilentlyContinue
Push-Location $here; node charts.js; node build.js work\raw.docx; Pop-Location; Copy-Item "$here\work\raw.docx" "$tmp\raw.docx" -Force
$env:TEMP = $tmp; $env:TMP = $tmp
& powershell -File "$here\finalize.ps1" "$tmp\raw.docx" "$tmp\final.docx" "$tmp\final.pdf"
$dst = Split-Path -Parent $here
Copy-Item "$tmp\final.docx" "$dst\BaoCao_DoAn_Eatzy_HoanChinh.docx" -Force
Copy-Item "$tmp\final.pdf" "$dst\BaoCao_DoAn_Eatzy_HoanChinh.pdf" -Force
