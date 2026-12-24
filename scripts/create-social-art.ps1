# Original static social artwork, rendered locally with Windows System.Drawing.
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$bitmap = New-Object System.Drawing.Bitmap 1200,630
$g = [System.Drawing.Graphics]::FromImage($bitmap)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
$gold = [System.Drawing.ColorTranslator]::FromHtml("#d8b779")
$light = [System.Drawing.ColorTranslator]::FromHtml("#f5eee4")
$dark = [System.Drawing.ColorTranslator]::FromHtml("#100c18")
$purple = [System.Drawing.ColorTranslator]::FromHtml("#372047")
$background = New-Object System.Drawing.Drawing2D.LinearGradientBrush ([System.Drawing.Rectangle]::new(0,0,1200,630)), $purple, $dark, 25
$g.FillRectangle($background,0,0,1200,630)
$pen = New-Object System.Drawing.Pen $gold,2
$brush = New-Object System.Drawing.SolidBrush $gold
$random = New-Object System.Random 42
for ($i=0; $i -lt 180; $i++) {
  $x=$random.Next(20,1180); $y=$random.Next(20,610); $r=if ($i % 5 -eq 0) {2} else {1}
  $g.FillEllipse($brush,$x,$y,$r*2,$r*2)
}
$g.DrawRectangle($pen,22,22,1156,586)
$pen.Width=1
$g.DrawEllipse($pen,680,70,450,490)
$g.DrawEllipse($pen,704,94,402,442)
function Draw-TarotCard([float]$x,[float]$y,[float]$angle) {
  $state=$g.Save()
  $g.TranslateTransform($x,$y); $g.RotateTransform($angle)
  $cardBrush=New-Object System.Drawing.SolidBrush ([System.Drawing.ColorTranslator]::FromHtml("#251735"))
  $g.FillRectangle($cardBrush,-83,-130,166,260)
  $g.DrawRectangle($pen,-83,-130,166,260); $g.DrawRectangle($pen,-76,-123,152,246)
  $g.DrawEllipse($pen,-51,-60,102,102); $g.DrawEllipse($pen,-44,-53,88,88)
  for ($j=0;$j -lt 16;$j++) {
    $a=$j*[Math]::PI/8
    $g.DrawLine($pen,[float](30*[Math]::Cos($a)),[float](-9+30*[Math]::Sin($a)),[float](40*[Math]::Cos($a)),[float](-9+40*[Math]::Sin($a)))
  }
  $points=[System.Drawing.PointF[]]@(
    [System.Drawing.PointF]::new(0,-38),[System.Drawing.PointF]::new(21,-9),
    [System.Drawing.PointF]::new(0,20),[System.Drawing.PointF]::new(-21,-9)
  )
  $g.DrawPolygon($pen,$points); $g.DrawLine($pen,-42,73,42,73)
  $cardBrush.Dispose(); $g.Restore($state)
}
Draw-TarotCard 820 324 -18
Draw-TarotCard 1010 324 18
Draw-TarotCard 915 300 0
$font=New-Object System.Drawing.Font "Georgia",54
$goldFont=New-Object System.Drawing.Font "Georgia",22
$small=New-Object System.Drawing.Font "Georgia",23
$lightBrush=New-Object System.Drawing.SolidBrush $light
$g.DrawString("TAROT INTERACTIVO",$goldFont,$brush,70,125)
$g.DrawString("Una pausa para",$font,$lightBrush,65,195)
$g.DrawString("leer las estrellas.",$font,$brush,65,275)
$g.DrawString("Lecturas y reflexion personal",$small,$lightBrush,70,415)
$output=Join-Path $root "assets/og-tarot.png"
$bitmap.Save($output,[System.Drawing.Imaging.ImageFormat]::Png)
$font.Dispose(); $goldFont.Dispose(); $small.Dispose(); $lightBrush.Dispose()
$brush.Dispose(); $pen.Dispose(); $background.Dispose(); $g.Dispose(); $bitmap.Dispose()
Write-Output "Imagen social creada en assets/og-tarot.png"
