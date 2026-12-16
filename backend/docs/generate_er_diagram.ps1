# ============================================================
# GeoFarmDB - ER Diagram Generator
# ============================================================
# This script opens the Mermaid Live Editor with your diagram
# ============================================================

Write-Host ""
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "  GeoFarmDB - ER Diagram Generator" -ForegroundColor Green
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""

# Check if Mermaid CLI is installed
$mermaidInstalled = Get-Command mmdc -ErrorAction SilentlyContinue

if ($mermaidInstalled) {
    Write-Host "✓ Mermaid CLI detected!" -ForegroundColor Green
    Write-Host "Generating ER Diagram image..." -ForegroundColor Yellow
    Write-Host ""
    
    $inputFile = "ER_DIAGRAM.md"
    $outputFile = "GeoFarmDB_ER_Diagram.png"
    
    # Generate PNG
    mmdc -i $inputFile -o $outputFile -w 3000 -H 4000 -t neutral
    
    if (Test-Path $outputFile) {
        Write-Host "✓ ER Diagram generated successfully!" -ForegroundColor Green
        Write-Host "Location: $PWD\$outputFile" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "Opening image..." -ForegroundColor Yellow
        Start-Process $outputFile
    } else {
        Write-Host "✗ Failed to generate image." -ForegroundColor Red
    }
} else {
    Write-Host "Mermaid CLI not installed." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "OPTION 1: Install Mermaid CLI" -ForegroundColor Cyan
    Write-Host "  npm install -g @mermaid-js/mermaid-cli" -ForegroundColor White
    Write-Host "  Then run this script again." -ForegroundColor White
    Write-Host ""
    Write-Host "OPTION 2: Use Online Editor (Recommended)" -ForegroundColor Cyan
    Write-Host "  Opening Mermaid Live Editor..." -ForegroundColor White
    Write-Host ""
    
    # Open Mermaid Live Editor
    Start-Process "https://mermaid.live/"
    
    Write-Host "Instructions:" -ForegroundColor Yellow
    Write-Host "  1. Copy code from: ER_DIAGRAM.md" -ForegroundColor White
    Write-Host "  2. Paste in Mermaid Live Editor" -ForegroundColor White
    Write-Host "  3. Click 'Download PNG'" -ForegroundColor White
    Write-Host "  4. Save as: GeoFarmDB_ER_Diagram.png" -ForegroundColor White
    Write-Host ""
    
    # Open the ER_DIAGRAM.md file
    Write-Host "Opening ER_DIAGRAM.md file..." -ForegroundColor Yellow
    Start-Process notepad "ER_DIAGRAM.md"
}

Write-Host ""
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "  Files Location:" -ForegroundColor Yellow
Write-Host "  - Source: ER_DIAGRAM.md" -ForegroundColor White
Write-Host "  - Output: GeoFarmDB_ER_Diagram.png" -ForegroundColor White
Write-Host "  - Guide: ER_DIAGRAM_VISUAL_GUIDE.md" -ForegroundColor White
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""
