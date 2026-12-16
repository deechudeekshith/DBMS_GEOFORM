SET PAGESIZE 20
SET LINESIZE 100

PROMPT === Market Price Sample ===
SELECT crop_id, market_id, modal_price, price_date
FROM market_price
WHERE ROWNUM <= 10
ORDER BY price_date DESC;

PROMPT
PROMPT === Total Market Price Records ===
SELECT COUNT(*) as total FROM market_price;

EXIT;
