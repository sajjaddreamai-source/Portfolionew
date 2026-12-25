Add-Type -AssemblyName System.Drawing

$repoRoot = Split-Path -Parent $PSScriptRoot
$careerDir = Join-Path $repoRoot 'assets\career'

function Export-TransparentLogo {
  param(
    [string]$InputPath,
    [string]$OutputPath,
    [int]$CropX = 0,
    [int]$CropY = 0,
    [int]$CropWidth = 0,
    [int]$CropHeight = 0,
    [ValidateSet('White','Neutral','Black')][string]$BackgroundType = 'White'
  )

  $source = [System.Drawing.Bitmap]::new($InputPath)
  try {
    if ($CropWidth -le 0) { $CropWidth = $source.Width }
    if ($CropHeight -le 0) { $CropHeight = $source.Height }
    $result = [System.Drawing.Bitmap]::new($CropWidth, $CropHeight, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    try {
      for ($y = 0; $y -lt $CropHeight; $y++) {
        for ($x = 0; $x -lt $CropWidth; $x++) {
          $pixel = $source.GetPixel($CropX + $x, $CropY + $y)
          $isBackground = if ($BackgroundType -eq 'White') {
            $pixel.R -gt 238 -and $pixel.G -gt 238 -and $pixel.B -gt 238
          } elseif ($BackgroundType -eq 'Black') {
            $max = [Math]::Max($pixel.R, [Math]::Max($pixel.G, $pixel.B))
            $max -lt 35
          } else {
            $max = [Math]::Max($pixel.R, [Math]::Max($pixel.G, $pixel.B))
            $min = [Math]::Min($pixel.R, [Math]::Min($pixel.G, $pixel.B))
            $max -gt 222 -and ($max - $min) -lt 24
          }
          $alpha = if ($isBackground) { 0 } else { 255 }
          $result.SetPixel($x, $y, [System.Drawing.Color]::FromArgb($alpha, $pixel.R, $pixel.G, $pixel.B))
        }
      }
      $result.Save($OutputPath, [System.Drawing.Imaging.ImageFormat]::Png)
    } finally {
      $result.Dispose()
    }
  } finally {
    $source.Dispose()
  }
}

Export-TransparentLogo (Join-Path $careerDir 'ats-logo.jpg') (Join-Path $careerDir 'ats-logo-transparent.png') -BackgroundType White
Export-TransparentLogo (Join-Path $careerDir 'tesco-game.png') (Join-Path $careerDir 'tesco-game-transparent.png') -BackgroundType Black
Export-TransparentLogo (Join-Path $careerDir 'harpark-logo.png') (Join-Path $careerDir 'harpark-logo-transparent.png') -BackgroundType White
Export-TransparentLogo (Join-Path $careerDir 'custom-logo.jpg') (Join-Path $careerDir 'custom-logo-transparent.png') -BackgroundType White

$stripPath = Join-Path $careerDir 'brand-logos.png'
$strip = [System.Drawing.Bitmap]::new($stripPath)
try {
  for ($index = 0; $index -lt 4; $index++) {
    $left = [Math]::Floor($index * $strip.Width / 4)
    $right = [Math]::Floor(($index + 1) * $strip.Width / 4)
    $width = $right - $left
    Export-TransparentLogo $stripPath (Join-Path $careerDir "brand-$index-transparent.png") -CropX $left -CropWidth $width -CropHeight $strip.Height -BackgroundType Neutral
  }
} finally {
  $strip.Dispose()
}
