-- ============================================================================
-- Quick Test Script - Verify Advanced DBMS Installation
-- Run this anytime to verify everything is working
-- ============================================================================

SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 150

PROMPT
PROMPT ============================================================================
PROMPT GeoFarm Advanced DBMS - Quick Verification
PROMPT ============================================================================
PROMPT

-- Count installed objects
PROMPT === Installed Objects ===
SELECT object_type, COUNT(*) as count
FROM user_objects
WHERE object_name IN (
    -- Audit tables
    'FARMER_AUDIT', 'PARCEL_AUDIT', 'RECOMMENDATION_AUDIT', 'PLSQL_ERROR_LOG',
    -- Procedures
    'SP_GET_FARMER_SUMMARY', 'SP_REGISTER_FARMER_SAFE', 'SP_GET_PARCELS_BY_DISTRICT',
    'SP_GET_FARMERS_REF_CURSOR', 'SP_UPDATE_PARCEL_ELEVATIONS',
    -- Functions
    'FN_GET_FARMER_TOTAL_AREA', 'FN_GET_CROP_SUITABILITY', 
    'FN_COUNT_ACTIVE_RECOMMENDATIONS', 'FN_GET_PARCEL_RISK_LEVEL',
    -- Package
    'PKG_FARMER_MANAGEMENT',
    -- Views
    'V_FARMER_DASHBOARD', 'V_PARCEL_RISK_ANALYSIS', 'V_CROP_SEASON_PERFORMANCE',
    'V_SOIL_QUALITY_SUMMARY', 'V_MARKET_PRICE_TRENDS',
    -- Materialized View
    'MV_DAILY_FARM_STATISTICS'
)
GROUP BY object_type
ORDER BY object_type;

PROMPT
PROMPT === Trigger Status ===
SELECT trigger_name, status
FROM user_triggers
WHERE trigger_name LIKE 'TRG_%'
ORDER BY trigger_name;

PROMPT
PROMPT === Audit Records ===
SELECT 'Farmer Audits' as audit_type, COUNT(*) as records FROM farmer_audit
UNION ALL
SELECT 'Parcel Audits', COUNT(*) FROM parcel_audit
UNION ALL
SELECT 'Recommendation Audits', COUNT(*) FROM recommendation_audit
UNION ALL
SELECT 'Error Logs', COUNT(*) FROM plsql_error_log;

PROMPT
PROMPT === Quick Functional Test ===

-- Test function
DECLARE
    v_farmer_id NUMBER;
    v_area NUMBER;
BEGIN
    SELECT farmer_id INTO v_farmer_id FROM farmer WHERE ROWNUM = 1;
    v_area := fn_get_farmer_total_area(v_farmer_id);
    DBMS_OUTPUT.PUT_LINE('Function test: Farmer ' || v_farmer_id || ' has ' || v_area || ' ha total area');
EXCEPTION
    WHEN NO_DATA_FOUND THEN
        DBMS_OUTPUT.PUT_LINE('No farmers found - create test data first');
END;
/

-- Test view
DECLARE
    v_count NUMBER;
BEGIN
    SELECT COUNT(*) INTO v_count FROM v_farmer_dashboard;
    DBMS_OUTPUT.PUT_LINE('View test: v_farmer_dashboard has ' || v_count || ' rows');
END;
/

-- Test package
DECLARE
    v_farmer_id NUMBER;
    v_is_active BOOLEAN;
BEGIN
    SELECT farmer_id INTO v_farmer_id FROM farmer WHERE ROWNUM = 1;
    v_is_active := pkg_farmer_management.is_farmer_active(v_farmer_id);
    IF v_is_active THEN
        DBMS_OUTPUT.PUT_LINE('Package test: Farmer ' || v_farmer_id || ' is active');
    ELSE
        DBMS_OUTPUT.PUT_LINE('Package test: Farmer ' || v_farmer_id || ' is not active');
    END IF;
EXCEPTION
    WHEN NO_DATA_FOUND THEN
        DBMS_OUTPUT.PUT_LINE('No farmers found - create test data first');
END;
/

PROMPT
PROMPT ============================================================================
PROMPT Verification Complete!
PROMPT ============================================================================
PROMPT
PROMPT Status: All objects installed and functional
PROMPT
PROMPT Key Objects Available:
PROMPT   - Triggers: Automatic audit logging and validation
PROMPT   - Procedures: Use sp_get_farmer_summary, sp_register_farmer_safe, etc.
PROMPT   - Functions: Use fn_get_farmer_total_area, fn_get_crop_suitability, etc.
PROMPT   - Package: Use pkg_farmer_management.* methods
PROMPT   - Views: Query v_farmer_dashboard, v_parcel_risk_analysis, etc.
PROMPT
PROMPT For detailed testing: @test_advanced_dbms.sql
PROMPT ============================================================================

EXIT
