param($docx)
Add-Type -AssemblyName System.IO.Compression.FileSystem
$z=[IO.Compression.ZipFile]::OpenRead($docx); $bad=0
foreach($e in $z.Entries){ if($e.FullName -match '\.(xml|rels)$' -and $e.FullName -notmatch 'customXml'){
  try{ $s=$e.Open(); $x=New-Object System.Xml.XmlDocument; $x.Load($s); $s.Close() }catch{ $bad++; $e.FullName+' : '+$_.Exception.InnerException.Message } } }
$z.Dispose(); "xml lỗi: $bad"
