param($pdf, $outdir, $pages, $width=900)
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null=[Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime]
$null=[Windows.Data.Pdf.PdfDocument,Windows.Data.Pdf,ContentType=WindowsRuntime]
$null=[Windows.Storage.Streams.InMemoryRandomAccessStream,Windows.Storage.Streams,ContentType=WindowsRuntime]
function Await($op,$t){ $m=([System.WindowsRuntimeSystemExtensions].GetMethods()|?{$_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'})[0].MakeGenericMethod($t); $x=$m.Invoke($null,@($op)); $x.Wait(); $x.Result }
$f = Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync($pdf)) ([Windows.Storage.StorageFile])
$d = Await ([Windows.Data.Pdf.PdfDocument]::LoadFromFileAsync($f)) ([Windows.Data.Pdf.PdfDocument])
New-Item -ItemType Directory -Force $outdir | Out-Null
"pages=" + $d.PageCount
foreach($i in ($pages -split ',')){ $i=[int]$i; if($i -le $d.PageCount){
 $p=$d.GetPage($i-1); $s=New-Object Windows.Storage.Streams.InMemoryRandomAccessStream
 $o=New-Object Windows.Data.Pdf.PdfPageRenderOptions; $o.DestinationWidth=[int]$width
 $a=$p.RenderToStreamAsync($s,$o); $t=[System.WindowsRuntimeSystemExtensions].GetMethod('AsTask',[type[]]@([Windows.Foundation.IAsyncAction])); $t.Invoke($null,@($a)).Wait()
 $st=[System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($s); $fs=[IO.File]::Create("$outdir\p$i.png"); $st.CopyTo($fs); $fs.Close(); $p.Dispose() } }
