-- ==========================================================
-- GeoFarm DBMS Concepts Enhancements
-- Demonstrates Views, PL/SQL, Triggers, TCL, DCL
-- ==========================================================

-- 8. VIEWS
-- View 1: Farmer and Parcel Summary (Simplifies reporting)
CREATE OR REPLACE VIEW v_farmer_parcels AS
SELECT f.farmer_id, f.name, f.phone, p.parcel_id, p.area, p.village, p.district
FROM farmer f
JOIN land_parcel p ON f.farmer_id = p.farmer_id;

-- View 2: Crop Market Price Summary (Hides resolution table complexity)
CREATE OR REPLACE VIEW v_crop_market_prices AS
SELECT c.crop_name, m.market_name, cmp.price_date, cmp.price
FROM crop_market_price cmp
JOIN crop c ON cmp.crop_id = c.crop_id
JOIN market m ON cmp.market_id = m.market_id;


-- 10. TRIGGERS
-- Trigger 1: Ensure growing_duration is logically valid
CREATE OR REPLACE TRIGGER trg_crop_duration_check
BEFORE INSERT OR UPDATE ON crop
FOR EACH ROW
BEGIN
    IF :NEW.growing_duration <= 0 THEN
        RAISE_APPLICATION_ERROR(-20001, 'Crop growing duration must be greater than 0 days.');
    END IF;
END;
/


-- 11. PL/SQL: PROCEDURE, FUNCTION, CURSOR

-- A. FUNCTION: Calculate total land area for a farmer
CREATE OR REPLACE FUNCTION get_total_farmer_area(p_farmer_id IN NUMBER) 
RETURN NUMBER 
IS
    v_total_area NUMBER(12,4);
BEGIN
    SELECT NVL(SUM(area), 0) INTO v_total_area
    FROM land_parcel
    WHERE farmer_id = p_farmer_id;
    
    RETURN v_total_area;
END;
/

-- B. PROCEDURE: Log that a recommendation was implemented
CREATE OR REPLACE PROCEDURE implement_recommendation(
    p_rec_id IN NUMBER, 
    p_feedback IN VARCHAR2
) 
IS
BEGIN
    UPDATE recommendation
    SET is_implemented = 1,
        feedback = p_feedback,
        feedback_date = SYSDATE
    WHERE recommendation_id = p_rec_id;
    
    COMMIT;
END;
/

-- C. CURSOR: Generate a summary of parcels for a specific farmer via dbms_output
SET SERVEROUTPUT ON;
CREATE OR REPLACE PROCEDURE print_farmer_parcels(p_farmer_id IN NUMBER) IS
    CURSOR c_parcels IS
        SELECT parcel_id, area, village 
        FROM land_parcel 
        WHERE farmer_id = p_farmer_id;
    v_parcel c_parcels%ROWTYPE;
BEGIN
    DBMS_OUTPUT.PUT_LINE('--- Parcels for Farmer ' || p_farmer_id || ' ---');
    OPEN c_parcels;
    LOOP
        FETCH c_parcels INTO v_parcel;
        EXIT WHEN c_parcels%NOTFOUND;
        DBMS_OUTPUT.PUT_LINE('Parcel ID: ' || v_parcel.parcel_id || ', Area: ' || v_parcel.area || ' ha, Village: ' || v_parcel.village);
    END LOOP;
    CLOSE c_parcels;
END;
/


-- 12. TCL — COMMIT, ROLLBACK, SAVEPOINT
-- Anonymous block demonstrating TCL
BEGIN
    -- Assume we are inserting two new temporary reference crops
    INSERT INTO crop (crop_id, crop_name, crop_type, growing_duration) 
    VALUES (seq_crop.NEXTVAL, 'TCL_DEMO_CROP_1', 'Test', 100);
    
    SAVEPOINT sp_before_second_crop;
    
    INSERT INTO crop (crop_id, crop_name, crop_type, growing_duration) 
    VALUES (seq_crop.NEXTVAL, 'TCL_DEMO_CROP_2', 'Test', 120);
    
    -- Rolling back the second insertion
    ROLLBACK TO SAVEPOINT sp_before_second_crop;
    
    -- Committing only the first insertion
    COMMIT;
END;
/

-- 13. DCL - Security
-- Example DCL script to grant minimal read-only permissions (Run as DBA)
/*
CREATE USER geofarm_analyst IDENTIFIED BY geofarm_analyst_pwd;
GRANT CONNECT TO geofarm_analyst;

-- Provide least privilege access via views
GRANT SELECT ON v_farmer_parcels TO geofarm_analyst;
GRANT SELECT ON v_crop_market_prices TO geofarm_analyst;

-- Example of revoking privilege
REVOKE SELECT ON v_crop_market_prices FROM geofarm_analyst;
*/
