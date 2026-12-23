# Xem thử nhanh: cập nhật trường và xuất PDF rồi render các trang đầu thành PNG.   Dùng: powershell -File preview.ps1 work\prev.docx
param($docx)
$b = Split-Path $MyInvocation.MyCommand.Path
$docx = (Resolve-Path $docx).Path; $pdf = [IO.Path]::ChangeExtension($docx, 'pdf'); $f = $docx -replace '\.docx$', '-f.docx'
& powershell -File "$b\finalize.ps1" $docx $f $pdf
"PDF: $pdf   (xem trang: powershell -File $b\render.ps1 `"$pdf`" <thư-mục-ra> `"1,2,3`" 700)"
