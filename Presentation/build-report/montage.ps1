param($dir,$pages,$out,[int]$cols=4,[int]$w=420)
Add-Type -AssemblyName System.Drawing
$ps=$pages -split ','; $imgs=@(); foreach($p in $ps){ $f="$dir\p$p.png"; if(Test-Path $f){$imgs+=[Drawing.Image]::FromFile($f)} }
$h=[int]($w*1.414); $rows=[math]::Ceiling($imgs.Count/$cols)
$bmp=[Drawing.Bitmap]::new([int]($cols*$w),[int]($rows*$h)); $g=[Drawing.Graphics]::FromImage($bmp); $g.Clear([Drawing.Color]::Gray)
$g.InterpolationMode='HighQualityBicubic'
for($i=0;$i -lt $imgs.Count;$i++){ $x=($i%$cols)*$w; $y=[math]::Floor($i/$cols)*$h; $g.DrawImage($imgs[$i],$x+2,$y+2,$w-4,$h-4) }
$bmp.Save($out,[Drawing.Imaging.ImageFormat]::Png); $g.Dispose(); $bmp.Dispose(); $imgs|%{$_.Dispose()}
