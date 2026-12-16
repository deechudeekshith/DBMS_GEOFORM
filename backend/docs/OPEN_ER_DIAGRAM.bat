@echo off
cls
echo ============================================================
echo   GeoFarmDB - ER Diagram Generator
echo ============================================================
echo.
echo Opening Mermaid Live Editor...
start https://mermaid.live/
echo.
echo Opening ER Diagram source file...
start notepad "%~dp0ER_DIAGRAM.md"
echo.
echo ============================================================
echo INSTRUCTIONS:
echo ============================================================
echo 1. Copy code from Notepad (between ```mermaid markers)
echo 2. Paste in Mermaid Live Editor (browser)
echo 3. Click "Download PNG" button
echo 4. Save as: GeoFarmDB_ER_Diagram.png
echo.
echo The image will be saved to your Downloads folder.
echo Move it to: backend\docs\
echo ============================================================
echo.
pause
