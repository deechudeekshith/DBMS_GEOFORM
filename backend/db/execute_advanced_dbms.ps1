# GeoFarm Advanced DBMS Installation Script
# PowerShell wrapper for Oracle SQL*Plus execution

Write-Host "============================================================================" -ForegroundColor Cyan
Write-Host "GeoFarm Advanced DBMS Implementation" -ForegroundColor Cyan
Write-Host "============================================================================" -ForegroundColor Cyan
Write-Host ""

$ErrorActionPreference = "Continue"
$dbUser = "GEOFARM"
$dbPass = "GeoFarm123"
$dbConnect = "localhost:1521/ORCLPDB"

# Test connection
Write-Host "[1/3] Testing database connection..." -ForegroundColor Yellow
$testQuery = "SELECT 'Connected' FROM DUAL;"
$result = $testQuery | sqlplus -S "$dbUser/$dbPass@$dbConnect"

if ($LASTEXITCODE -eq 0) {
    Write-Host "  [OK] Database connection successful" -ForegroundColor Green
} else {
    Write-Host "  [ERROR] Cannot connect to database" -ForegroundColor Red
    Write-Host "  Make sure Oracle is running and ORCLPDB is open" -ForegroundColor Yellow
    exit 1
}

# Execute implementation script
Write-Host ""
Write-Host "[2/3] Executing advanced_dbms_implementation.sql..." -ForegroundColor Yellow
Write-Host "  This will create ~50 database objects (triggers, procedures, views, etc.)" -ForegroundColor Gray
Write-Host "  Expected time: 2-3 minutes" -ForegroundColor Gray
Write-Host ""

$scriptPath = "advanced_dbms_implementation.sql"
sqlplus "$dbUser/$dbPass@$dbConnect" "@$scriptPath"

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "  [OK] Implementation completed successfully" -ForegroundColor Green
} else {
    Write-Host ""
    Write-Host "  [ERROR] Implementation failed - check output above" -ForegroundColor Red
    exit 1
}

# Run tests
Write-Host ""
Write-Host "[3/3] Running test suite..." -ForegroundColor Yellow
Write-Host "  Testing all DBMS concepts (transactions, triggers, procedures, etc.)" -ForegroundColor Gray
Write-Host ""

$testScript = "test_advanced_dbms.sql"
sqlplus "$dbUser/$dbPass@$dbConnect" "@$testScript"

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "  [OK] All tests completed" -ForegroundColor Green
} else {
    Write-Host ""
    Write-Host "  [WARNING] Some tests may have issues" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "============================================================================" -ForegroundColor Cyan
Write-Host "Installation Complete!" -ForegroundColor Cyan
Write-Host "============================================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Created Objects:" -ForegroundColor White
Write-Host "  - 4 Audit Tables" -ForegroundColor Gray
Write-Host "  - 8 Triggers (BEFORE/AFTER INSERT/UPDATE/DELETE)" -ForegroundColor Gray
Write-Host "  - 5 Stored Procedures with various cursor types" -ForegroundColor Gray
Write-Host "  - 4 Functions for business logic" -ForegroundColor Gray
Write-Host "  - 1 PL/SQL Package (farmer management)" -ForegroundColor Gray
Write-Host "  - 5 Complex Views" -ForegroundColor Gray
Write-Host "  - 1 Materialized View" -ForegroundColor Gray
Write-Host "  - 9 Performance Indexes" -ForegroundColor Gray
Write-Host ""
Write-Host "Next Steps:" -ForegroundColor White
Write-Host "  1. Review the test output above" -ForegroundColor Gray
Write-Host "  2. Check the implementation report: GeoFarm_Advanced_DBMS_Implementation_Report.md" -ForegroundColor Gray
Write-Host "  3. Use 'rollback_advanced_dbms.sql' if you need to uninstall" -ForegroundColor Gray
Write-Host ""
