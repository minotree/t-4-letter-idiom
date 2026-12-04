$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$projectRoot = Split-Path -Parent $PSScriptRoot
$res = Join-Path $projectRoot 'apps/mobile/android/app/src/main/res'
$source = [System.Drawing.Image]::FromFile((Join-Path $projectRoot 'apps/web/public/icon-512.png'))
try {
    foreach ($density in @(
        @{ Name = 'mdpi'; Size = 48; Foreground = 108 },
        @{ Name = 'hdpi'; Size = 72; Foreground = 162 },
        @{ Name = 'xhdpi'; Size = 96; Foreground = 216 },
        @{ Name = 'xxhdpi'; Size = 144; Foreground = 324 },
        @{ Name = 'xxxhdpi'; Size = 192; Foreground = 432 }
    )) {
        $directory = Join-Path $res "mipmap-$($density.Name)"
        foreach ($kind in @('ic_launcher', 'ic_launcher_round', 'ic_launcher_foreground')) {
            $adaptive = $kind -eq 'ic_launcher_foreground'
            $round = $kind -eq 'ic_launcher_round'
            $size = if ($adaptive) { $density.Foreground } else { $density.Size }
            # Entire square artwork fits inside the 66dp adaptive safe circle.
            # Legacy round icons also retain every corner of the source artwork.
            $scale = 1.12 * $(if ($adaptive) { 66.0 / 108 / [Math]::Sqrt(2) } elseif ($round) { 1.0 / [Math]::Sqrt(2) } else { 1.0 })
            $bitmap = [System.Drawing.Bitmap]::new($size, $size)
            $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
            try {
                $graphics.Clear($(if ($adaptive -or $round) { [System.Drawing.Color]::Transparent } else { [System.Drawing.Color]::White }))
                $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
                if ($round) {
                    $graphics.FillEllipse([System.Drawing.Brushes]::White, 0, 0, $size, $size)
                }
                if ($round -or $adaptive) {
                    $path = [System.Drawing.Drawing2D.GraphicsPath]::new()
                    try {
                        $diameter = if ($adaptive) { $size * 66.0 / 108 } else { $size }
                        $offset = ($size - $diameter) / 2
                        $path.AddEllipse([single]$offset, [single]$offset, [single]$diameter, [single]$diameter)
                        $graphics.SetClip($path)
                    } finally { $path.Dispose() }
                }
                $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
                $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
                $ratio = $size * $scale / [Math]::Max($source.Width, $source.Height)
                $width = [int][Math]::Round($source.Width * $ratio)
                $height = [int][Math]::Round($source.Height * $ratio)
                $graphics.DrawImage($source, [int](($size - $width) / 2), [int](($size - $height) / 2), $width, $height)
                $bitmap.Save((Join-Path $directory "$kind.png"), [System.Drawing.Imaging.ImageFormat]::Png)
                Write-Output "$($density.Name)/$kind : ${size}x${size}"
            } finally {
                $graphics.Dispose()
                $bitmap.Dispose()
            }
        }
    }
} finally {
    $source.Dispose()
}
