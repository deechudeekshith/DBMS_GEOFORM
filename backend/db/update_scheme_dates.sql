-- ============================================================================
-- Update farmer_scheme records with realistic application dates
-- Adds dates within the last 6 months with random variation
-- ============================================================================

SET SERVEROUTPUT ON
SET FEEDBACK ON

PROMPT ============================================================================
PROMPT Updating Application Dates for Government Schemes
PROMPT ============================================================================

-- Update all farmer_scheme records with random application dates
-- Date range: Last 6 months (180 days) from today
UPDATE farmer_scheme
SET application_date = TRUNC(SYSDATE) - TRUNC(DBMS_RANDOM.VALUE(0, 180))
WHERE application_date IS NULL;

COMMIT;

PROMPT
PROMPT ============================================================================
PROMPT Application Date Update Summary
PROMPT ============================================================================

SET PAGESIZE 50
SET LINESIZE 150
COLUMN scheme_name FORMAT A50
COLUMN application_date FORMAT A12
COLUMN status FORMAT A20
COLUMN farmer_id FORMAT 9999

PROMPT
PROMPT === Sample of Updated Records (First 10) ===
SELECT 
    farmer_id,
    scheme_name,
    TO_CHAR(application_date, 'DD-MON-YYYY') as application_date,
    status
FROM farmer_scheme
WHERE ROWNUM <= 10
ORDER BY application_date DESC;

PROMPT
PROMPT === Application Date Statistics ===
SELECT 
    COUNT(*) as total_records,
    COUNT(application_date) as records_with_dates,
    TO_CHAR(MIN(application_date), 'DD-MON-YYYY') as earliest_date,
    TO_CHAR(MAX(application_date), 'DD-MON-YYYY') as latest_date
FROM farmer_scheme;

PROMPT
PROMPT === Applications by Month ===
SELECT 
    TO_CHAR(application_date, 'YYYY-MM') as year_month,
    COUNT(*) as applications
FROM farmer_scheme
GROUP BY TO_CHAR(application_date, 'YYYY-MM')
ORDER BY year_month DESC;

PROMPT
PROMPT ============================================================================
PROMPT Application dates updated successfully!
PROMPT All 280 farmer schemes now have realistic application dates
PROMPT Date range: Last 6 months with random distribution
PROMPT ============================================================================

EXIT;
