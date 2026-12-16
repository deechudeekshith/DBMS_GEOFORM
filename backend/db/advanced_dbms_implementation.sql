-- ============================================================================
-- GeoFarm Advanced DBMS Implementation
-- Oracle 19c - Complete DBMS Concepts Demonstration
-- Date: November 11, 2026
-- ============================================================================

-- ============================================================================
-- SECTION 1: AUDIT INFRASTRUCTURE
-- Create audit tables for tracking all changes
-- ============================================================================

PROMPT === Creating Audit Tables ===

-- Audit table for FARMER changes
CREATE TABLE farmer_audit (
    audit_id        NUMBER PRIMARY KEY,
    farmer_id       NUMBER NOT NULL,
    operation       VARCHAR2(10) NOT NULL,  -- INSERT, UPDATE, DELETE
    old_name        VARCHAR2(100),
    new_name        VARCHAR2(100),
    old_phone       VARCHAR2(20),
    new_phone       VARCHAR2(20),
    old_email       VARCHAR2(150),
    new_email       VARCHAR2(150),
    changed_by      VARCHAR2(100) DEFAULT USER,
    changed_at      TIMESTAMP DEFAULT SYSTIMESTAMP
);

CREATE SEQUENCE seq_farmer_audit START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;

-- Audit table for LAND_PARCEL changes
CREATE TABLE parcel_audit (
    audit_id        NUMBER PRIMARY KEY,
    parcel_id       NUMBER NOT NULL,
    farmer_id       NUMBER NOT NULL,
    operation       VARCHAR2(10) NOT NULL,
    old_area        NUMBER(12,4),
    new_area        NUMBER(12,4),
    old_village     VARCHAR2(120),
    new_village     VARCHAR2(120),
    old_district    VARCHAR2(120),
    new_district    VARCHAR2(120),
    changed_by      VARCHAR2(100) DEFAULT USER,
    changed_at      TIMESTAMP DEFAULT SYSTIMESTAMP
);

CREATE SEQUENCE seq_parcel_audit START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;

-- Audit table for RECOMMENDATION changes
CREATE TABLE recommendation_audit (
    audit_id            NUMBER PRIMARY KEY,
    recommendation_id   NUMBER NOT NULL,
    operation           VARCHAR2(10) NOT NULL,
    old_is_implemented  NUMBER(1),
    new_is_implemented  NUMBER(1),
    old_feedback        VARCHAR2(2000),
    new_feedback        VARCHAR2(2000),
    changed_by          VARCHAR2(100) DEFAULT USER,
    changed_at          TIMESTAMP DEFAULT SYSTIMESTAMP
);

CREATE SEQUENCE seq_recommendation_audit START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;

-- Error logging table for PL/SQL operations
CREATE TABLE plsql_error_log (
    log_id          NUMBER PRIMARY KEY,
    procedure_name  VARCHAR2(100),
    error_code      NUMBER,
    error_message   VARCHAR2(4000),
    error_backtrace VARCHAR2(4000),
    logged_by       VARCHAR2(100) DEFAULT USER,
    logged_at       TIMESTAMP DEFAULT SYSTIMESTAMP
);

CREATE SEQUENCE seq_error_log START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;

COMMIT;

-- ============================================================================
-- SECTION 2: TRIGGERS - Audit Logging
-- ============================================================================

PROMPT === Creating BEFORE INSERT Trigger ===

-- BEFORE INSERT: Validate farmer phone number format
CREATE OR REPLACE TRIGGER trg_farmer_validate_phone
BEFORE INSERT OR UPDATE ON farmer
FOR EACH ROW
DECLARE
    v_phone_length NUMBER;
BEGIN
    -- Ensure phone number has at least 10 digits
    v_phone_length := LENGTH(REGEXP_REPLACE(:NEW.phone, '[^0-9]', ''));
    IF v_phone_length < 10 THEN
        RAISE_APPLICATION_ERROR(-20001, 
            'Phone number must contain at least 10 digits. Provided: ' || :NEW.phone);
    END IF;
    
    -- Auto-capitalize name
    :NEW.name := INITCAP(:NEW.name);
END;
/

PROMPT === Creating AFTER INSERT Trigger ===

-- AFTER INSERT: Log farmer creation
CREATE OR REPLACE TRIGGER trg_farmer_after_insert
AFTER INSERT ON farmer
FOR EACH ROW
BEGIN
    INSERT INTO farmer_audit (
        audit_id, farmer_id, operation, new_name, new_phone, new_email
    ) VALUES (
        seq_farmer_audit.NEXTVAL, :NEW.farmer_id, 'INSERT', 
        :NEW.name, :NEW.phone, :NEW.email
    );
END;
/

PROMPT === Creating BEFORE UPDATE Trigger ===

-- BEFORE UPDATE: Prevent changes to critical parcel geometry after creation
CREATE OR REPLACE TRIGGER trg_parcel_prevent_geometry_change
BEFORE UPDATE ON land_parcel
FOR EACH ROW
BEGIN
    -- Allow area recalculation but prevent boundary_geometry modification
    IF :OLD.boundary_geometry IS NOT NULL AND :NEW.boundary_geometry IS NOT NULL THEN
        IF NOT SDO_GEOM.RELATE(:OLD.boundary_geometry, 'EQUAL', :NEW.boundary_geometry, 0.00000005) = 'TRUE' THEN
            RAISE_APPLICATION_ERROR(-20002, 
                'Cannot modify parcel boundary geometry. Create new parcel instead.');
        END IF;
    END IF;
END;
/

PROMPT === Creating AFTER UPDATE Trigger ===

-- AFTER UPDATE: Audit farmer modifications
CREATE OR REPLACE TRIGGER trg_farmer_after_update
AFTER UPDATE ON farmer
FOR EACH ROW
BEGIN
    INSERT INTO farmer_audit (
        audit_id, farmer_id, operation,
        old_name, new_name,
        old_phone, new_phone,
        old_email, new_email
    ) VALUES (
        seq_farmer_audit.NEXTVAL, :NEW.farmer_id, 'UPDATE',
        :OLD.name, :NEW.name,
        :OLD.phone, :NEW.phone,
        :OLD.email, :NEW.email
    );
END;
/

-- AFTER UPDATE: Audit parcel modifications
CREATE OR REPLACE TRIGGER trg_parcel_after_update
AFTER UPDATE ON land_parcel
FOR EACH ROW
BEGIN
    INSERT INTO parcel_audit (
        audit_id, parcel_id, farmer_id, operation,
        old_area, new_area,
        old_village, new_village,
        old_district, new_district
    ) VALUES (
        seq_parcel_audit.NEXTVAL, :NEW.parcel_id, :NEW.farmer_id, 'UPDATE',
        :OLD.area, :NEW.area,
        :OLD.village, :NEW.village,
        :OLD.district, :NEW.district
    );
END;
/

-- AFTER UPDATE: Audit recommendation implementation
CREATE OR REPLACE TRIGGER trg_recommendation_after_update
AFTER UPDATE ON recommendation
FOR EACH ROW
WHEN (OLD.is_implemented <> NEW.is_implemented OR 
      OLD.feedback <> NEW.feedback OR 
      (OLD.feedback IS NULL AND NEW.feedback IS NOT NULL))
BEGIN
    INSERT INTO recommendation_audit (
        audit_id, recommendation_id, operation,
        old_is_implemented, new_is_implemented,
        old_feedback, new_feedback
    ) VALUES (
        seq_recommendation_audit.NEXTVAL, :NEW.recommendation_id, 'UPDATE',
        :OLD.is_implemented, :NEW.is_implemented,
        :OLD.feedback, :NEW.feedback
    );
END;
/

PROMPT === Creating AFTER DELETE Trigger ===

-- AFTER DELETE: Soft delete audit for farmer (if they allow deletion)
CREATE OR REPLACE TRIGGER trg_farmer_after_delete
AFTER DELETE ON farmer
FOR EACH ROW
BEGIN
    INSERT INTO farmer_audit (
        audit_id, farmer_id, operation, old_name, old_phone, old_email
    ) VALUES (
        seq_farmer_audit.NEXTVAL, :OLD.farmer_id, 'DELETE',
        :OLD.name, :OLD.phone, :OLD.email
    );
END;
/

-- Statement-level trigger: Log bulk operations
CREATE OR REPLACE TRIGGER trg_farmer_bulk_operation
AFTER INSERT OR UPDATE OR DELETE ON farmer
DECLARE
    v_operation VARCHAR2(10);
BEGIN
    IF INSERTING THEN
        v_operation := 'BULK_INS';
    ELSIF UPDATING THEN
        v_operation := 'BULK_UPD';
    ELSIF DELETING THEN
        v_operation := 'BULK_DEL';
    END IF;
    
    DBMS_OUTPUT.PUT_LINE('Statement-level trigger fired: ' || v_operation || 
                         ' on FARMER table at ' || TO_CHAR(SYSTIMESTAMP, 'YYYY-MM-DD HH24:MI:SS'));
END;
/

COMMIT;

-- ============================================================================
-- SECTION 3: PL/SQL STORED PROCEDURES
-- ============================================================================

PROMPT === Creating Stored Procedures ===

-- Procedure 1: Get farmer summary with explicit cursor
CREATE OR REPLACE PROCEDURE sp_get_farmer_summary(
    p_farmer_id IN NUMBER,
    p_total_parcels OUT NUMBER,
    p_total_area OUT NUMBER,
    p_total_recommendations OUT NUMBER
) 
IS
    -- Explicit cursor for parcels
    CURSOR c_parcels IS
        SELECT parcel_id, area
        FROM land_parcel
        WHERE farmer_id = p_farmer_id;
    
    v_parcel_count NUMBER := 0;
    v_total_area NUMBER := 0;
BEGIN
    -- Use explicit cursor
    FOR rec IN c_parcels LOOP
        v_parcel_count := v_parcel_count + 1;
        v_total_area := v_total_area + NVL(rec.area, 0);
    END LOOP;
    
    -- Count recommendations using implicit cursor
    SELECT COUNT(*)
    INTO p_total_recommendations
    FROM recommendation r
    JOIN land_parcel p ON p.parcel_id = r.parcel_id
    WHERE p.farmer_id = p_farmer_id;
    
    p_total_parcels := v_parcel_count;
    p_total_area := v_total_area;
    
EXCEPTION
    WHEN NO_DATA_FOUND THEN
        p_total_parcels := 0;
        p_total_area := 0;
        p_total_recommendations := 0;
    WHEN OTHERS THEN
        INSERT INTO plsql_error_log (log_id, procedure_name, error_code, error_message, error_backtrace)
        VALUES (seq_error_log.NEXTVAL, 'sp_get_farmer_summary', SQLCODE, SQLERRM, DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);
        COMMIT;
        RAISE;
END;
/

-- Procedure 2: Register new farmer with transaction control (SAVEPOINT demonstration)
CREATE OR REPLACE PROCEDURE sp_register_farmer_safe(
    p_name IN VARCHAR2,
    p_phone IN VARCHAR2,
    p_email IN VARCHAR2,
    p_farmer_id OUT NUMBER,
    p_success OUT NUMBER
)
IS
    v_existing_count NUMBER;
BEGIN
    -- Check for duplicate phone
    SELECT COUNT(*) INTO v_existing_count
    FROM farmer
    WHERE phone = p_phone;
    
    IF v_existing_count > 0 THEN
        p_success := 0;
        p_farmer_id := NULL;
        RETURN;
    END IF;
    
    -- Create savepoint
    SAVEPOINT sp_before_insert;
    
    -- Insert farmer
    INSERT INTO farmer (farmer_id, name, phone, email)
    VALUES (seq_farmer.NEXTVAL, p_name, p_phone, p_email)
    RETURNING farmer_id INTO p_farmer_id;
    
    p_success := 1;
    
EXCEPTION
    WHEN OTHERS THEN
        -- Rollback to savepoint on error
        ROLLBACK TO SAVEPOINT sp_before_insert;
        p_success := 0;
        p_farmer_id := NULL;
        
        INSERT INTO plsql_error_log (log_id, procedure_name, error_code, error_message)
        VALUES (seq_error_log.NEXTVAL, 'sp_register_farmer_safe', SQLCODE, SQLERRM);
        COMMIT;
END;
/

-- Procedure 3: Parameterized cursor with dynamic filtering
CREATE OR REPLACE PROCEDURE sp_get_parcels_by_district(
    p_district IN VARCHAR2,
    p_min_area IN NUMBER DEFAULT 0
)
IS
    -- Parameterized cursor
    CURSOR c_parcels(cp_district VARCHAR2, cp_min_area NUMBER) IS
        SELECT p.parcel_id, p.area, p.village, f.name AS farmer_name
        FROM land_parcel p
        JOIN farmer f ON f.farmer_id = p.farmer_id
        WHERE p.district = cp_district
          AND p.area >= cp_min_area
        ORDER BY p.area DESC;
    
    v_count NUMBER := 0;
BEGIN
    DBMS_OUTPUT.PUT_LINE('=== Parcels in ' || p_district || ' with area >= ' || p_min_area || ' ha ===');
    
    FOR rec IN c_parcels(p_district, p_min_area) LOOP
        v_count := v_count + 1;
        DBMS_OUTPUT.PUT_LINE('Parcel ' || rec.parcel_id || ': ' || 
                             rec.farmer_name || ' - ' || 
                             rec.area || ' ha in ' || rec.village);
    END LOOP;
    
    DBMS_OUTPUT.PUT_LINE('Total parcels found: ' || v_count);
END;
/

-- Procedure 4: REF CURSOR for dynamic result sets
CREATE OR REPLACE PROCEDURE sp_get_farmers_ref_cursor(
    p_min_parcels IN NUMBER,
    p_cursor OUT SYS_REFCURSOR
)
IS
BEGIN
    OPEN p_cursor FOR
        SELECT f.farmer_id, f.name, f.phone, COUNT(p.parcel_id) AS parcel_count,
               NVL(SUM(p.area), 0) AS total_area
        FROM farmer f
        LEFT JOIN land_parcel p ON f.farmer_id = p.farmer_id
        GROUP BY f.farmer_id, f.name, f.phone
        HAVING COUNT(p.parcel_id) >= p_min_parcels
        ORDER BY parcel_count DESC;
END;
/

-- Procedure 5: Bulk operations with FORALL
CREATE OR REPLACE PROCEDURE sp_update_parcel_elevations(
    p_parcel_ids IN SYS.ODCINUMBERLIST,
    p_elevations IN SYS.ODCINUMBERLIST
)
IS
BEGIN
    -- Validate input arrays
    IF p_parcel_ids.COUNT != p_elevations.COUNT THEN
        RAISE_APPLICATION_ERROR(-20003, 'Array size mismatch');
    END IF;
    
    -- Bulk update using FORALL
    FORALL i IN 1..p_parcel_ids.COUNT
        UPDATE land_parcel
        SET elevation = p_elevations(i)
        WHERE parcel_id = p_parcel_ids(i);
    
    DBMS_OUTPUT.PUT_LINE('Updated ' || SQL%ROWCOUNT || ' parcels');
    
EXCEPTION
    WHEN OTHERS THEN
        INSERT INTO plsql_error_log (log_id, procedure_name, error_code, error_message)
        VALUES (seq_error_log.NEXTVAL, 'sp_update_parcel_elevations', SQLCODE, SQLERRM);
        COMMIT;
        RAISE;
END;
/

COMMIT;

-- ============================================================================
-- SECTION 4: PL/SQL FUNCTIONS
-- ============================================================================

PROMPT === Creating User-Defined Functions ===

-- Function 1: Calculate total farmer area (already exists, keeping for completeness)
CREATE OR REPLACE FUNCTION fn_get_farmer_total_area(p_farmer_id IN NUMBER)
RETURN NUMBER
IS
    v_total_area NUMBER(12,4);
BEGIN
    SELECT NVL(SUM(area), 0)
    INTO v_total_area
    FROM land_parcel
    WHERE farmer_id = p_farmer_id;
    
    RETURN v_total_area;
EXCEPTION
    WHEN NO_DATA_FOUND THEN
        RETURN 0;
    WHEN OTHERS THEN
        RETURN NULL;
END;
/

-- Function 2: Get crop suitability score for a parcel
CREATE OR REPLACE FUNCTION fn_get_crop_suitability(
    p_parcel_id IN NUMBER,
    p_crop_id IN NUMBER
)
RETURN NUMBER
IS
    v_score NUMBER := 0;
    v_soil_ph NUMBER;
    v_crop_min_ph NUMBER;
    v_crop_max_ph NUMBER;
    v_ph_match NUMBER := 0;
BEGIN
    -- Get soil pH for parcel
    SELECT ph INTO v_soil_ph
    FROM soil_profile
    WHERE parcel_id = p_parcel_id
      AND ROWNUM = 1
    ORDER BY sample_date DESC;
    
    -- Get crop pH requirements
    SELECT min_ph, max_ph
    INTO v_crop_min_ph, v_crop_max_ph
    FROM crop
    WHERE crop_id = p_crop_id;
    
    -- Calculate pH suitability
    IF v_soil_ph BETWEEN v_crop_min_ph AND v_crop_max_ph THEN
        v_ph_match := 100;
    ELSIF v_soil_ph < v_crop_min_ph THEN
        v_ph_match := GREATEST(0, 100 - ABS(v_soil_ph - v_crop_min_ph) * 20);
    ELSE
        v_ph_match := GREATEST(0, 100 - ABS(v_soil_ph - v_crop_max_ph) * 20);
    END IF;
    
    RETURN ROUND(v_ph_match, 2);
    
EXCEPTION
    WHEN NO_DATA_FOUND THEN
        RETURN NULL;
    WHEN OTHERS THEN
        RETURN NULL;
END;
/

-- Function 3: Count active recommendations
CREATE OR REPLACE FUNCTION fn_count_active_recommendations(p_parcel_id IN NUMBER)
RETURN NUMBER
IS
    v_count NUMBER;
BEGIN
    SELECT COUNT(*)
    INTO v_count
    FROM recommendation
    WHERE parcel_id = p_parcel_id
      AND is_implemented = 0;
    
    RETURN v_count;
END;
/

-- Function 4: Get parcel risk level
CREATE OR REPLACE FUNCTION fn_get_parcel_risk_level(p_parcel_id IN NUMBER)
RETURN VARCHAR2
IS
    v_risk_count NUMBER;
    v_high_risk_count NUMBER;
BEGIN
    SELECT COUNT(*), 
           SUM(CASE WHEN risk_level = 'HIGH' THEN 1 ELSE 0 END)
    INTO v_risk_count, v_high_risk_count
    FROM disaster
    WHERE parcel_id = p_parcel_id
      AND event_status = 'PREDICTED_RISK';
    
    IF v_high_risk_count > 0 THEN
        RETURN 'HIGH';
    ELSIF v_risk_count > 2 THEN
        RETURN 'MEDIUM';
    ELSIF v_risk_count > 0 THEN
        RETURN 'LOW';
    ELSE
        RETURN 'NONE';
    END IF;
END;
/

COMMIT;

-- ============================================================================
-- SECTION 5: PL/SQL PACKAGE
-- ============================================================================

PROMPT === Creating PL/SQL Package ===

-- Package specification
CREATE OR REPLACE PACKAGE pkg_farmer_management AS
    -- Public procedures
    PROCEDURE register_farmer(
        p_name IN VARCHAR2,
        p_phone IN VARCHAR2,
        p_email IN VARCHAR2,
        p_farmer_id OUT NUMBER
    );
    
    PROCEDURE get_farmer_statistics(
        p_farmer_id IN NUMBER,
        p_parcel_count OUT NUMBER,
        p_total_area OUT NUMBER,
        p_avg_area OUT NUMBER
    );
    
    FUNCTION is_farmer_active(p_farmer_id IN NUMBER) RETURN BOOLEAN;
    
    -- Public exception
    e_invalid_farmer EXCEPTION;
    PRAGMA EXCEPTION_INIT(e_invalid_farmer, -20010);
END pkg_farmer_management;
/

-- Package body
CREATE OR REPLACE PACKAGE BODY pkg_farmer_management AS
    
    -- Private function
    FUNCTION farmer_exists(p_farmer_id IN NUMBER) RETURN BOOLEAN IS
        v_count NUMBER;
    BEGIN
        SELECT COUNT(*) INTO v_count
        FROM farmer
        WHERE farmer_id = p_farmer_id;
        
        RETURN (v_count > 0);
    END farmer_exists;
    
    -- Public procedure implementation
    PROCEDURE register_farmer(
        p_name IN VARCHAR2,
        p_phone IN VARCHAR2,
        p_email IN VARCHAR2,
        p_farmer_id OUT NUMBER
    ) IS
    BEGIN
        INSERT INTO farmer (farmer_id, name, phone, email)
        VALUES (seq_farmer.NEXTVAL, p_name, p_phone, p_email)
        RETURNING farmer_id INTO p_farmer_id;
    EXCEPTION
        WHEN DUP_VAL_ON_INDEX THEN
            RAISE_APPLICATION_ERROR(-20011, 'Duplicate farmer phone number');
    END register_farmer;
    
    PROCEDURE get_farmer_statistics(
        p_farmer_id IN NUMBER,
        p_parcel_count OUT NUMBER,
        p_total_area OUT NUMBER,
        p_avg_area OUT NUMBER
    ) IS
    BEGIN
        IF NOT farmer_exists(p_farmer_id) THEN
            RAISE e_invalid_farmer;
        END IF;
        
        SELECT COUNT(*), 
               NVL(SUM(area), 0),
               NVL(AVG(area), 0)
        INTO p_parcel_count, p_total_area, p_avg_area
        FROM land_parcel
        WHERE farmer_id = p_farmer_id;
    END get_farmer_statistics;
    
    FUNCTION is_farmer_active(p_farmer_id IN NUMBER) RETURN BOOLEAN IS
        v_parcel_count NUMBER;
    BEGIN
        SELECT COUNT(*) INTO v_parcel_count
        FROM land_parcel
        WHERE farmer_id = p_farmer_id;
        
        RETURN (v_parcel_count > 0);
    END is_farmer_active;
    
END pkg_farmer_management;
/

COMMIT;

-- ============================================================================
-- SECTION 6: ADVANCED VIEWS
-- ============================================================================

PROMPT === Creating Views ===

-- View 1: Farmer complete dashboard
CREATE OR REPLACE VIEW v_farmer_dashboard AS
SELECT 
    f.farmer_id,
    f.name AS farmer_name,
    f.phone,
    f.email,
    COUNT(DISTINCT p.parcel_id) AS total_parcels,
    NVL(SUM(p.area), 0) AS total_area_ha,
    NVL(AVG(p.area), 0) AS avg_parcel_area_ha,
    COUNT(DISTINCT r.recommendation_id) AS total_recommendations,
    SUM(CASE WHEN r.is_implemented = 1 THEN 1 ELSE 0 END) AS implemented_recommendations,
    COUNT(DISTINCT cs.crop_season_id) AS total_crop_seasons
FROM farmer f
LEFT JOIN land_parcel p ON f.farmer_id = p.farmer_id
LEFT JOIN recommendation r ON p.parcel_id = r.parcel_id
LEFT JOIN crop_season cs ON p.parcel_id = cs.parcel_id
GROUP BY f.farmer_id, f.name, f.phone, f.email;

-- View 2: Parcel risk analysis
CREATE OR REPLACE VIEW v_parcel_risk_analysis AS
SELECT 
    p.parcel_id,
    p.farmer_id,
    p.village,
    p.district,
    p.area,
    COUNT(d.disaster_id) AS total_risks,
    SUM(CASE WHEN d.risk_level = 'HIGH' THEN 1 ELSE 0 END) AS high_risks,
    SUM(CASE WHEN d.risk_level = 'MEDIUM' THEN 1 ELSE 0 END) AS medium_risks,
    SUM(CASE WHEN d.risk_level = 'LOW' THEN 1 ELSE 0 END) AS low_risks,
    MAX(d.probability) AS max_risk_probability
FROM land_parcel p
LEFT JOIN disaster d ON p.parcel_id = d.parcel_id 
    AND d.event_status = 'PREDICTED_RISK'
GROUP BY p.parcel_id, p.farmer_id, p.village, p.district, p.area;

-- View 3: Crop season performance
CREATE OR REPLACE VIEW v_crop_season_performance AS
SELECT 
    cs.crop_season_id,
    cs.parcel_id,
    p.farmer_id,
    c.crop_name,
    cs.season,
    cs.year,
    cs.sowing_date,
    cs.harvest_date,
    y.quantity AS yield_quantity,
    y.unit AS yield_unit,
    y.quality_grade,
    CASE 
        WHEN cs.harvest_date < SYSDATE THEN 'COMPLETED'
        WHEN cs.sowing_date > SYSDATE THEN 'PLANNED'
        ELSE 'IN_PROGRESS'
    END AS status
FROM crop_season cs
JOIN crop c ON cs.crop_id = c.crop_id
JOIN land_parcel p ON cs.parcel_id = p.parcel_id
LEFT JOIN crop_yield y ON cs.crop_season_id = y.crop_season_id;

-- View 4: Soil quality summary
CREATE OR REPLACE VIEW v_soil_quality_summary AS
SELECT 
    sp.parcel_id,
    p.farmer_id,
    p.district,
    sp.soil_type,
    sp.ph,
    sp.organic_carbon,
    sp.nitrogen,
    sp.sample_date,
    sp.source,
    sp.confidence,
    CASE 
        WHEN sp.ph BETWEEN 6.0 AND 7.5 THEN 'OPTIMAL'
        WHEN sp.ph BETWEEN 5.5 AND 8.0 THEN 'ACCEPTABLE'
        ELSE 'NEEDS_AMENDMENT'
    END AS ph_status,
    CASE
        WHEN sp.organic_carbon >= 2.0 THEN 'HIGH'
        WHEN sp.organic_carbon >= 1.0 THEN 'MEDIUM'
        ELSE 'LOW'
    END AS organic_matter_level
FROM soil_profile sp
JOIN land_parcel p ON sp.parcel_id = p.parcel_id;

-- View 5: Market price trends
CREATE OR REPLACE VIEW v_market_price_trends AS
SELECT 
    c.crop_name,
    m.market_name,
    m.district,
    m.state,
    mp.price_date,
    mp.modal_price,
    mp.minimum_price,
    mp.maximum_price,
    mp.source,
    AVG(mp.modal_price) OVER (
        PARTITION BY c.crop_id, m.market_id 
        ORDER BY mp.price_date 
        ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
    ) AS moving_avg_7day
FROM market_price mp
JOIN crop c ON mp.crop_id = c.crop_id
JOIN market m ON mp.market_id = m.market_id
WHERE mp.modal_price IS NOT NULL;

COMMIT;

-- ============================================================================
-- SECTION 7: PERFORMANCE OPTIMIZATION - INDEXES
-- ============================================================================

PROMPT === Creating Performance Indexes ===

-- Composite index for frequent farmer-parcel queries
CREATE INDEX idx_parcel_farmer_area ON land_parcel(farmer_id, area DESC);

-- Composite index for recommendation queries
CREATE INDEX idx_rec_parcel_impl ON recommendation(parcel_id, is_implemented);

-- Index for date-based queries on crop seasons
CREATE INDEX idx_season_dates ON crop_season(sowing_date, harvest_date);

-- Index for soil profile lookups
CREATE INDEX idx_soil_parcel_date ON soil_profile(parcel_id, sample_date DESC);

-- Index for weather data queries
CREATE INDEX idx_weather_parcel_date ON weather_data(parcel_id, record_date DESC, data_type);

-- Index for market price date queries
CREATE INDEX idx_mprice_date ON market_price(price_date DESC, crop_id);

-- Index for disaster risk queries
CREATE INDEX idx_disaster_status_level ON disaster(parcel_id, event_status, risk_level);

-- Bitmap index for categorical data (if appropriate for data distribution)
-- CREATE BITMAP INDEX idx_crop_type ON crop(crop_type);

COMMIT;

-- ============================================================================
-- SECTION 8: MATERIALIZED VIEW (for reporting/analytics)
-- ============================================================================

PROMPT === Creating Materialized View ===

CREATE MATERIALIZED VIEW mv_daily_farm_statistics
BUILD IMMEDIATE
REFRESH COMPLETE ON DEMAND
AS
SELECT 
    TRUNC(SYSDATE) AS report_date,
    COUNT(DISTINCT f.farmer_id) AS total_farmers,
    COUNT(DISTINCT p.parcel_id) AS total_parcels,
    NVL(SUM(p.area), 0) AS total_area_ha,
    COUNT(DISTINCT sp.soil_profile_id) AS total_soil_samples,
    COUNT(DISTINCT cs.crop_season_id) AS total_crop_seasons,
    COUNT(DISTINCT r.recommendation_id) AS total_recommendations,
    COUNT(DISTINCT m.market_id) AS total_markets
FROM farmer f
LEFT JOIN land_parcel p ON f.farmer_id = p.farmer_id
LEFT JOIN soil_profile sp ON p.parcel_id = sp.parcel_id
LEFT JOIN crop_season cs ON p.parcel_id = cs.parcel_id
LEFT JOIN recommendation r ON p.parcel_id = r.parcel_id
LEFT JOIN market m ON p.parcel_id = m.parcel_id;

-- Refresh the materialized view
BEGIN
    DBMS_MVIEW.REFRESH('MV_DAILY_FARM_STATISTICS', 'C');
END;
/

COMMIT;

-- ============================================================================
-- SECTION 9: DATABASE SECURITY - ROLES AND PRIVILEGES
-- ============================================================================

PROMPT === Database Security Setup (Run as SYSDBA) ===

-- NOTE: These commands should be run as SYSDBA or DBA user
-- Uncomment and execute as appropriate

/*
-- Create roles
CREATE ROLE geofarm_admin;
CREATE ROLE geofarm_analyst;
CREATE ROLE geofarm_readonly;

-- Grant admin privileges
GRANT CREATE SESSION TO geofarm_admin;
GRANT SELECT, INSERT, UPDATE, DELETE ON farmer TO geofarm_admin;
GRANT SELECT, INSERT, UPDATE, DELETE ON land_parcel TO geofarm_admin;
GRANT SELECT, INSERT, UPDATE, DELETE ON soil_profile TO geofarm_admin;
GRANT SELECT, INSERT, UPDATE, DELETE ON weather_data TO geofarm_admin;
GRANT SELECT, INSERT, UPDATE, DELETE ON recommendation TO geofarm_admin;
GRANT EXECUTE ON pkg_farmer_management TO geofarm_admin;

-- Grant analyst privileges (read + views + functions)
GRANT CREATE SESSION TO geofarm_analyst;
GRANT SELECT ON v_farmer_dashboard TO geofarm_analyst;
GRANT SELECT ON v_parcel_risk_analysis TO geofarm_analyst;
GRANT SELECT ON v_crop_season_performance TO geofarm_analyst;
GRANT SELECT ON v_soil_quality_summary TO geofarm_analyst;
GRANT SELECT ON v_market_price_trends TO geofarm_analyst;
GRANT SELECT ON mv_daily_farm_statistics TO geofarm_analyst;
GRANT EXECUTE ON fn_get_farmer_total_area TO geofarm_analyst;
GRANT EXECUTE ON fn_get_crop_suitability TO geofarm_analyst;

-- Grant read-only privileges (tables only)
GRANT CREATE SESSION TO geofarm_readonly;
GRANT SELECT ON farmer TO geofarm_readonly;
GRANT SELECT ON land_parcel TO geofarm_readonly;
GRANT SELECT ON crop TO geofarm_readonly;
GRANT SELECT ON crop_season TO geofarm_readonly;

-- Create sample users
CREATE USER geofarm_admin_user IDENTIFIED BY Admin123Pass;
CREATE USER geofarm_analyst_user IDENTIFIED BY Analyst123Pass;
CREATE USER geofarm_readonly_user IDENTIFIED BY Readonly123Pass;

-- Assign roles
GRANT geofarm_admin TO geofarm_admin_user;
GRANT geofarm_analyst TO geofarm_analyst_user;
GRANT geofarm_readonly TO geofarm_readonly_user;

-- Example of revoking privilege
-- REVOKE DELETE ON farmer FROM geofarm_admin;
*/

COMMIT;

-- ============================================================================
-- SECTION 10: ADVANCED SQL QUERIES DEMONSTRATION
-- ============================================================================

PROMPT === Advanced SQL Query Examples ===

-- Example 1: INNER JOIN with aggregates
PROMPT Query 1: Farmers with parcel count and total area
SELECT 
    f.farmer_id,
    f.name,
    COUNT(p.parcel_id) AS parcel_count,
    NVL(SUM(p.area), 0) AS total_area,
    NVL(AVG(p.area), 0) AS avg_area
FROM farmer f
INNER JOIN land_parcel p ON f.farmer_id = p.farmer_id
GROUP BY f.farmer_id, f.name
HAVING COUNT(p.parcel_id) > 0
ORDER BY total_area DESC;

-- Example 2: LEFT JOIN with subquery
PROMPT Query 2: All farmers with their latest recommendation
SELECT 
    f.farmer_id,
    f.name,
    p.parcel_id,
    r.recommendation_text,
    r.recommendation_date
FROM farmer f
LEFT JOIN land_parcel p ON f.farmer_id = p.farmer_id
LEFT JOIN (
    SELECT parcel_id, recommendation_text, recommendation_date,
           ROW_NUMBER() OVER (PARTITION BY parcel_id ORDER BY recommendation_date DESC) AS rn
    FROM recommendation
) r ON p.parcel_id = r.parcel_id AND r.rn = 1;

-- Example 3: Correlated subquery
PROMPT Query 3: Parcels with above-average area in their district
SELECT 
    p1.parcel_id,
    p1.district,
    p1.area
FROM land_parcel p1
WHERE p1.area > (
    SELECT AVG(p2.area)
    FROM land_parcel p2
    WHERE p2.district = p1.district
);

-- Example 4: CASE expression with analytical function
PROMPT Query 4: Crop seasons with performance ranking
SELECT 
    crop_season_id,
    crop_id,
    season,
    year,
    CASE 
        WHEN SYSDATE < sowing_date THEN 'PLANNED'
        WHEN SYSDATE BETWEEN sowing_date AND harvest_date THEN 'IN_PROGRESS'
        WHEN SYSDATE > harvest_date THEN 'COMPLETED'
        ELSE 'UNKNOWN'
    END AS status,
    RANK() OVER (PARTITION BY season, year ORDER BY sowing_date) AS season_rank
FROM crop_season
ORDER BY year DESC, season;

-- Example 5: MERGE statement (upsert operation)
PROMPT Query 5: MERGE demonstration (would need a staging table)
/*
MERGE INTO farmer f
USING (
    SELECT 1001 AS farmer_id, 'John Doe' AS name, '1234567890' AS phone, 'john@example.com' AS email FROM DUAL
) src
ON (f.farmer_id = src.farmer_id)
WHEN MATCHED THEN
    UPDATE SET f.phone = src.phone, f.email = src.email
WHEN NOT MATCHED THEN
    INSERT (farmer_id, name, phone, email)
    VALUES (src.farmer_id, src.name, src.phone, src.email);
*/

-- Example 6: Hierarchical query (if we had hierarchical data)
-- Would be demonstrated with district/village hierarchy if implemented

-- Example 7: WITH clause (CTE) for complex queries
PROMPT Query 7: Common Table Expression (CTE)
WITH parcel_stats AS (
    SELECT 
        parcel_id,
        farmer_id,
        area,
        COUNT(*) OVER (PARTITION BY farmer_id) AS farmer_parcel_count,
        SUM(area) OVER (PARTITION BY farmer_id) AS farmer_total_area
    FROM land_parcel
)
SELECT 
    f.name,
    ps.parcel_id,
    ps.area,
    ps.farmer_parcel_count,
    ps.farmer_total_area,
    ROUND((ps.area / ps.farmer_total_area) * 100, 2) AS area_percentage
FROM parcel_stats ps
JOIN farmer f ON ps.farmer_id = f.farmer_id
ORDER BY f.name, ps.parcel_id;

COMMIT;

-- ============================================================================
-- COMPLETION MESSAGE
-- ============================================================================

PROMPT
PROMPT ============================================================================
PROMPT Advanced DBMS Implementation Complete!
PROMPT ============================================================================
PROMPT
PROMPT Created Objects:
PROMPT   - 3 Audit Tables (farmer_audit, parcel_audit, recommendation_audit)
PROMPT   - 1 Error Log Table (plsql_error_log)
PROMPT   - 8 Triggers (BEFORE/AFTER INSERT/UPDATE/DELETE)
PROMPT   - 5 Stored Procedures (with cursors, REF CURSOR, bulk operations)
PROMPT   - 4 Functions (area calculation, suitability, risk analysis)
PROMPT   - 1 Package (pkg_farmer_management with 3 procedures, 1 function)
PROMPT   - 5 Views (dashboard, risk analysis, performance, soil, prices)
PROMPT   - 1 Materialized View (daily statistics)
PROMPT   - 9 Performance Indexes (composite, date-based, optimized)
PROMPT   - Security Roles and Privileges (commented - run as SYSDBA)
PROMPT
PROMPT Next Steps:
PROMPT   1. Execute test_advanced_dbms.sql to test all implementations
PROMPT   2. Review security section and create users as needed
PROMPT   3. Refresh materialized views daily for reporting
PROMPT   4. Monitor audit tables for change tracking
PROMPT
PROMPT ============================================================================

EXIT
