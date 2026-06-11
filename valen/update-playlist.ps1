# PowerShell script to update the website music playlist using FFmpeg
$ErrorActionPreference = "Stop"

# Define directories
$workspaceDir = Get-Location
$musicDir = Join-Path $workspaceDir "music"
$processedDir = Join-Path $musicDir "processed"
$playlistFile = Join-Path $workspaceDir "playlist.js"

# Define FFmpeg Path (as provided by user)
$ffmpegPath = "C:\Users\super\Downloads\ffmpeg-8.1.1-essentials_build\ffmpeg-8.1.1-essentials_build\bin\ffmpeg.exe"

Write-Host "--- ATUALIZADOR DE PLAYLIST - FLOWER BOY RADIO ---" -ForegroundColor Yellow

if (-not (Test-Path $ffmpegPath)) {
    Write-Warning "FFmpeg não foi encontrado em: $ffmpegPath"
    Write-Warning "Certifique-se de que o caminho está correto. Usando a playlist padrão sem processamento por FFmpeg."
    
    # Generate a fallback playlist.js if ffmpeg isn't available
    $fallbackContent = @"
// Playlist gerada automaticamente (Fallback sem FFmpeg)
const localPlaylist = [
    {
        title: "See You Again",
        artist: "Tyler, The Creator ft. Kali Uchis",
        src: "music/see_you_again.mp3",
        hasLyrics: true
    }
];
"@
    Set-Content -Path $playlistFile -Value $fallbackContent -Encoding utf8
    exit
}

# Create folders if not exist
if (-not (Test-Path $processedDir)) {
    New-Item -ItemType Directory -Path $processedDir -Force | Out-Null
}

# Scan music directory for audio files (excluding the processed folder itself)
$audioFiles = Get-ChildItem -Path $musicDir -File | Where-Object { 
    $_.Extension -match "\.(mp3|wav|m4a|ogg|flac|wma)$"
}

Write-Host "Encontrados $($audioFiles.Count) arquivo(s) de áudio para processar." -ForegroundColor Cyan

# Playlist tracks list
$playlistTracks = @()

foreach ($file in $audioFiles) {
    Write-Host "Processando: $($file.Name)..." -ForegroundColor White
    
    # Clean up file name to generate Title & Artist
    # Expects format: "Artist - Title.ext" or just "Title.ext"
    $baseName = $file.BaseName
    $artist = "Desconhecido"
    $title = $baseName

    if ($baseName -match " - ") {
        $parts = $baseName -split " - ", 2
        $artist = $parts[0].Trim()
        $title = $parts[1].Trim()
    }
    
    # Format artist/title for specific files
    if ($baseName.ToUpper() -like "*SEE*YOU*AGAIN*") {
        $artist = "Tyler, The Creator ft. Kali Uchis"
        $title = "See You Again"
    }

    # Safe output file name in lowercase with no special chars
    $safeName = $baseName.ToLower() -replace '[^a-z0-9_#-]', '_'
    $outputFile = Join-Path $processedDir "$safeName.mp3"
    $relativeSrc = "music/processed/$safeName.mp3"

    # FFmpeg processing
    if ($file.Extension -eq ".mp3") {
        # If it is already MP3, do a stream copy (-c:a copy) to preserve 100% quality without re-encoding
        Write-Host "-> Copiando MP3 diretamente (qualidade 100% preservada)" -ForegroundColor Green
        & $ffmpegPath -y -i $file.FullName -c:a copy $outputFile | Out-Null
    } else {
        # If other format, transcode to high-quality 320kbps MP3
        Write-Host "-> Convertendo para MP3 320kbps" -ForegroundColor Yellow
        & $ffmpegPath -y -i $file.FullName -codec:a libmp3lame -b:a 320k $outputFile | Out-Null
    }

    # Detect if we should use official lyrics (Only for See You Again)
    $hasLyrics = "false"
    if ($title -eq "See You Again") {
        $hasLyrics = "true"
    }

    # Add to list
    $playlistTracks += "{
        title: ""$title"",
        artist: ""$artist"",
        src: ""$relativeSrc"",
        hasLyrics: $hasLyrics
    }"
}

# Generate playlist.js file
$playlistJSContent = @"
// Playlist gerada dinamicamente pelo script update-playlist.ps1
const localPlaylist = [
    $( $playlistTracks -join ",`r`n    " )
];
"@

Set-Content -Path $playlistFile -Value $playlistJSContent -Encoding utf8
Write-Host "Playlist atualizada com sucesso em: $playlistFile" -ForegroundColor Green
Write-Host "Pronto para tocar!" -ForegroundColor Green
