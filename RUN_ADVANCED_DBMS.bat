@echo off
REM ============================================================================
REM GeoFarm Advanced DBMS - One-Click Installer
REM Run this to install and test all advanced DBMS concepts
REM ============================================================================

echo.
echo ============================================================================
echo GeoFarm Advanced DBMS Installation
echo ============================================================================
echo.
echo This will install 50+ advanced Oracle DBMS concepts including:
echo   - Transaction Management (COMMIT, ROLLBACK, SAVEPOINT)
echo   - 8 Triggers (BEFORE/AFTER INSERT/UPDATE/DELETE)
echo   - 5 Stored Procedures (Cursors, REF CURSOR, Bulk Operations)
echo   - 4 Functions (Business Logic)
echo   - 1 PL/SQL Package
echo   - 5 Views + 1 Materialized View
echo   - 9 Performance Indexes
echo   - Complete Audit System
echo.
pause
echo.

cd backend\db
powershell -ExecutionPolicy Bypass -File execute_advanced_dbms.ps1

echo.
echo ============================================================================
echo Installation Complete!
echo ============================================================================
echo.
echo Documentation:
echo   - ADVANCED_DBMS_QUICK_START.md - Quick start guide
echo   - Implementation report artifact - Complete documentation
echo.
echo To uninstall (if needed):
echo   sqlplus GEOFARM/GeoFarm123@localhost:1521/ORCLPDB @rollback_advanced_dbms.sql
echo.
pause
