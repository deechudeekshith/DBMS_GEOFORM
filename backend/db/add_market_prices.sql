-- ============================================================================
-- Add Sample Market Price Data
-- Generates realistic random market prices for existing crops and markets
-- ============================================================================

PROMPT === Adding Sample Market Price Data ===

-- Insert market prices for various crops at different markets
-- Using realistic price ranges for Indian agricultural commodities (Rs/Quintal)

DECLARE
    v_price_date DATE;
    v_days_ago NUMBER;
    v_base_price NUMBER;
    v_min_price NUMBER;
    v_max_price NUMBER;
    v_modal_price NUMBER;
    v_variation NUMBER;
BEGIN
    -- Generate prices for last 30 days for each crop-market combination
    FOR crop_rec IN (SELECT crop_id, crop_name FROM crop WHERE ROWNUM <= 10) LOOP
        FOR market_rec IN (SELECT market_id, market_name FROM market WHERE ROWNUM <= 5) LOOP
            -- Set base price based on crop type
            CASE 
                WHEN LOWER(crop_rec.crop_name) LIKE '%wheat%' THEN v_base_price := 2000;
                WHEN LOWER(crop_rec.crop_name) LIKE '%rice%' THEN v_base_price := 1800;
                WHEN LOWER(crop_rec.crop_name) LIKE '%cotton%' THEN v_base_price := 5500;
                WHEN LOWER(crop_rec.crop_name) LIKE '%sugarcane%' THEN v_base_price := 350;
                WHEN LOWER(crop_rec.crop_name) LIKE '%maize%' THEN v_base_price := 1600;
                WHEN LOWER(crop_rec.crop_name) LIKE '%soybean%' THEN v_base_price := 3800;
                WHEN LOWER(crop_rec.crop_name) LIKE '%groundnut%' THEN v_base_price := 5200;
                WHEN LOWER(crop_rec.crop_name) LIKE '%mustard%' THEN v_base_price := 4500;
                WHEN LOWER(crop_rec.crop_name) LIKE '%potato%' THEN v_base_price := 800;
                WHEN LOWER(crop_rec.crop_name) LIKE '%tomato%' THEN v_base_price := 1200;
                WHEN LOWER(crop_rec.crop_name) LIKE '%onion%' THEN v_base_price := 1500;
                ELSE v_base_price := 2500;
            END CASE;
            
            -- Generate prices for last 30 days
            FOR v_days_ago IN 0..29 LOOP
                v_price_date := TRUNC(SYSDATE) - v_days_ago;
                
                -- Add random variation (±15%)
                v_variation := DBMS_RANDOM.VALUE(-0.15, 0.15);
                v_modal_price := ROUND(v_base_price * (1 + v_variation), 2);
                v_min_price := ROUND(v_modal_price * 0.90, 2);  -- 10% below modal
                v_max_price := ROUND(v_modal_price * 1.10, 2);  -- 10% above modal
                
                -- Check if record already exists
                DECLARE
                    v_exists NUMBER;
                BEGIN
                    SELECT COUNT(*) INTO v_exists
                    FROM market_price
                    WHERE crop_id = crop_rec.crop_id
                      AND market_id = market_rec.market_id
                      AND price_date = v_price_date;
                    
                    IF v_exists = 0 THEN
                        INSERT INTO market_price (
                            price_id, market_id, crop_id, price_date,
                            minimum_price, maximum_price, modal_price, source
                        ) VALUES (
                            seq_market_price.NEXTVAL,
                            market_rec.market_id,
                            crop_rec.crop_id,
                            v_price_date,
                            v_min_price,
                            v_max_price,
                            v_modal_price,
                            'SAMPLE_DATA'
                        );
                    END IF;
                END;
            END LOOP;
            
            COMMIT;
            
            DBMS_OUTPUT.PUT_LINE('Added prices for ' || crop_rec.crop_name || 
                                 ' at ' || market_rec.market_name);
        END LOOP;
    END LOOP;
    
    DBMS_OUTPUT.PUT_LINE('Market price data generation complete!');
END;
/

-- Verify data
PROMPT
PROMPT === Market Price Data Summary ===
SELECT 
    c.crop_name,
    COUNT(DISTINCT mp.market_id) as markets,
    COUNT(*) as price_records,
    ROUND(AVG(mp.modal_price), 2) as avg_modal_price,
    MIN(mp.price_date) as earliest_date,
    MAX(mp.price_date) as latest_date
FROM market_price mp
JOIN crop c ON mp.crop_id = c.crop_id
WHERE mp.source = 'SAMPLE_DATA'
GROUP BY c.crop_name
ORDER BY c.crop_name;

PROMPT
PROMPT === Total Market Prices ===
SELECT COUNT(*) as total_prices FROM market_price;

COMMIT;

PROMPT
PROMPT ============================================================================
PROMPT Sample market price data added successfully!
PROMPT ============================================================================

EXIT
