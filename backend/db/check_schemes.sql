SET PAGESIZE 50
SET LINESIZE 150
COLUMN scheme_name FORMAT A40
COLUMN application_date FORMAT A15
COLUMN status FORMAT A20

PROMPT === Current Farmer Scheme Records ===
SELECT 
    farmer_scheme_id,
    farmer_id,
    scheme_name,
    TO_CHAR(application_date, 'DD-MON-YYYY') as application_date,
    status
FROM farmer_scheme
ORDER BY farmer_scheme_id;

PROMPT
PROMPT === Total Records ===
SELECT COUNT(*) as total FROM farmer_scheme;

EXIT;
