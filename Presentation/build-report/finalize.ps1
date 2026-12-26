# Cập nhật toàn bộ trường (mục lục, danh mục hình/bảng, SEQ, PAGEREF) bằng Word, lưu .docx và xuất .pdf
param($in, $out, $pdf)
$w = New-Object -ComObject Word.Application; $w.Visible = $false; $w.DisplayAlerts = 0
try {
  $doc = $w.Documents.Open($in, $false, $false)
  $doc.Repaginate()
  $doc.Fields.Update() | Out-Null
  foreach ($t in $doc.TablesOfContents) { $t.Update() }
  foreach ($t in $doc.TablesOfFigures) { $t.Update() }
  $doc.Fields.Update() | Out-Null
  foreach ($t in $doc.TablesOfContents) { $t.UpdatePageNumbers() }
  foreach ($t in $doc.TablesOfFigures) { $t.UpdatePageNumbers() }
  "pages: " + $doc.ComputeStatistics(2)
  $doc.SaveAs2($out, 16)
  if ($pdf) { $doc.ExportAsFixedFormat($pdf, 17) }
  $doc.Close(0)
} finally { $w.Quit() }
