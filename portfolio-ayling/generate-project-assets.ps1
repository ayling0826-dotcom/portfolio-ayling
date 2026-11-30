Add-Type -AssemblyName System.Drawing

$assetRoot = Join-Path $PSScriptRoot "assets\projects"
New-Item -ItemType Directory -Force -Path $assetRoot | Out-Null

function New-Canvas($file, $width, $height, $top, $bottom, $draw) {
  $bitmap = New-Object System.Drawing.Bitmap($width, $height)
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
  $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $brush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
    (New-Object System.Drawing.Point(0, 0)),
    (New-Object System.Drawing.Point(0, $height)),
    ([System.Drawing.ColorTranslator]::FromHtml($top)),
    ([System.Drawing.ColorTranslator]::FromHtml($bottom))
  )
  $graphics.FillRectangle($brush, 0, 0, $width, $height)
  & $draw $graphics $width $height
  $bitmap.Save($file, [System.Drawing.Imaging.ImageFormat]::Png)
  $brush.Dispose(); $graphics.Dispose(); $bitmap.Dispose()
}

function DrawText($g, $text, $x, $y, $size, $color = "#FFFFFF") {
  $font = New-Object System.Drawing.Font("Segoe UI", $size, [System.Drawing.FontStyle]::Bold)
  $brush = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml($color))
  $g.DrawString($text, $font, $brush, $x, $y)
  $font.Dispose(); $brush.Dispose()
}

function FillRect($g, $color, $x, $y, $w, $h) {
  $brush = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml($color))
  $g.FillRectangle($brush, $x, $y, $w, $h); $brush.Dispose()
}

New-Canvas (Join-Path $assetRoot "intertex-thumb.png") 1200 900 "#77A9FF" "#DCE9FF" {
  param($g,$w,$h); FillRect $g "#F5F8FF" 120 320 820 380; FillRect $g "#B6C7DF" 120 320 820 18; FillRect $g "#31205F" 760 240 230 460; DrawText $g "INTERTEX" 790 360 38; DrawText $g "SAUDI" 790 410 38
}
New-Canvas (Join-Path $assetRoot "homeshow-thumb.png") 1200 900 "#F1EFEA" "#CFC8BE" {
  param($g,$w,$h); FillRect $g "#E9E5DD" 150 130 900 610; FillRect $g "#D7D2C9" 170 150 430 570; FillRect $g "#EDE9E1" 620 150 410 570; FillRect $g "#B9B4AB" 150 420 900 14
}
New-Canvas (Join-Path $assetRoot "smart-home-thumb.png") 1200 900 "#F0F2FA" "#BEC4D4" {
  param($g,$w,$h); $pen = New-Object System.Drawing.Pen("#FFFFFF", 24); $g.DrawRectangle($pen, 470, 100, 260, 610); FillRect $g "#FFFFFF" 185 240 190 110; FillRect $g "#FFFFFF" 800 470 190 160; DrawText $g "26°" 225 265 34 "#172032"; $pen.Dispose()
}
New-Canvas (Join-Path $assetRoot "fitness-health-thumb.png") 1200 900 "#292C39" "#131521" {
  param($g,$w,$h); $pen = New-Object System.Drawing.Pen("#484B5C", 22); $g.DrawRectangle($pen, 360, 100, 270, 630); $g.DrawRectangle($pen, 650, 190, 220, 520); FillRect $g "#7447E9" 100 700 440 120; $pen.Dispose()
}
New-Canvas (Join-Path $assetRoot "future-pay-thumb.png") 1200 900 "#262536" "#15131F" {
  param($g,$w,$h); $brush = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml("#2C2148")); $g.FillRectangle($brush, 230, 120, 700, 620); $brush.Dispose(); DrawText $g "$6,726.00" 340 280 62; FillRect $g "#8552FF" 340 440 410 48; FillRect $g "#5531A6" 340 570 260 20
}
New-Canvas (Join-Path $assetRoot "3d-icon-set-thumb.png") 1200 900 "#F2F4FF" "#DDE2F2" {
  param($g,$w,$h); FillRect $g "#8CBFFF" 270 160 190 190; FillRect $g "#A687FF" 720 160 190 190; FillRect $g "#FFD782" 270 540 190 190; FillRect $g "#FF9FBD" 720 540 190 190
}
New-Canvas (Join-Path $assetRoot "brand-identity-thumb.png") 1200 900 "#1C1D20" "#08090C" {
  param($g,$w,$h); FillRect $g "#090A0D" 360 180 480 500; DrawText $g "A" 470 300 72; DrawText $g "Ayling" 470 410 42; DrawText $g "Studio" 470 460 42
}
New-Canvas (Join-Path $assetRoot "motion-exploration-thumb.png") 1200 900 "#28134F" "#7F5CFF" {
  param($g,$w,$h); $pen = New-Object System.Drawing.Pen("#F2E8FF", 8); $g.DrawEllipse($pen, 350, -150, 540, 1000); $g.DrawEllipse($pen, 530, -100, 540, 900); $pen.Dispose()
}
New-Canvas (Join-Path $assetRoot "intertex-architecture.png") 1600 850 "#141523" "#292052" {
  param($g,$w,$h); DrawText $g "INFORMATION ARCHITECTURE" 70 55 34 "#B58CFF"; FillRect $g "#7545EA" 650 170 300 70; DrawText $g "首页" 770 190 24; FillRect $g "#242638" 120 390 280 120; FillRect $g "#242638" 490 390 280 120; FillRect $g "#242638" 860 390 280 120; FillRect $g "#7545EA" 1230 390 250 120; DrawText $g "展会信息" 185 430 20; DrawText $g "参展指南" 555 430 20; DrawText $g "展商服务" 925 430 20; DrawText $g "注册" 1320 430 20
}
1..3 | ForEach-Object {
  New-Canvas (Join-Path $assetRoot ("intertex-lowfi-{0}.png" -f $_)) 1200 700 "#EDEEF4" "#C8CBD7" {
    param($g,$w,$h); FillRect $g "#D4D6DF" 70 65 1060 70; FillRect $g "#A7AAB6" 70 190 430 400; FillRect $g "#B6B9C4" 550 190 580 90; FillRect $g "#B6B9C4" 550 330 580 260
  }
}
New-Canvas (Join-Path $assetRoot "intertex-highfi.png") 1600 900 "#11121E" "#3D2E72" {
  param($g,$w,$h); FillRect $g "#1D1B31" 80 80 1120 700; FillRect $g "#7F63C4" 80 150 1120 320; DrawText $g "Intertex" 160 245 62; DrawText $g "Saudi" 160 315 62; FillRect $g "#6F42E8" 1270 170 220 500; DrawText $g "Intertex" 1300 300 24; DrawText $g "Saudi" 1300 345 24
}
