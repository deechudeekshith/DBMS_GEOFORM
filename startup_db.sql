-- Startup and open Oracle database
STARTUP;
ALTER PLUGGABLE DATABASE ORCLPDB OPEN;
SELECT 'Database is now OPEN' FROM DUAL;
EXIT;
