@echo off
REM Quick verification that advanced DBMS is installed
cd backend\db
sqlplus GEOFARM/GeoFarm123@localhost:1521/ORCLPDB @quick_test.sql
pause
