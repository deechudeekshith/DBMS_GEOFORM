SET PAGESIZE 50
SET LINESIZE 150
COLUMN crop_name FORMAT A20
COLUMN market_name FORMAT A25
COLUMN modal_price FORMAT 999999.99
COLUMN price_date FORMAT A10

PROMPT === Sample Market Price Records (Latest 20) ===
SELECT 
    c.crop_name,
    m.market_name,
    mp.modal_price,
    TO_CHAR(mp.price_date, 'DD-MON-YY') as price_date
FROM market_price mp
JOIN crops c ON mp.crop_id = c.crop_id
JOIN market m ON mp.market_id = m.market_id
WHERE ROWNUM <= 20
ORDER BY mp.price_date DESC, c.crop_name;

PROMPT
PROMPT === Total Records ===
SELECT COUNT(*) as total_records FROM market_price;

EXIT;
