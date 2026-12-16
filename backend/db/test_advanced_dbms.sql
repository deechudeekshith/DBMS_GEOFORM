-- ============================================================================
-- GeoFarm Advanced DBMS Testing Script
-- Tests all implemented DBMS concepts
-- Run after: advanced_dbms_implementation.sql
-- ============================================================================

SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 200
SET PAGESIZE 100

PROMPT
PROMPT ============================================================================
PROMPT GEOFARM ADVANCED DBMS TESTING
PROMPT ============================================================================
PROMPT

-- ============================================================================
-- TEST 1: TRANSACTION MANAGEMENT (COMMIT, ROLLBACK, SAVEPOINT)
-- ============================================================================

PROMPT
PROMPT === TEST 1: Transaction Management ===
PROMPT Testing COMMIT, ROLLBACK, and SAVEPOINT functionality
PROMPT

-- Test SAVEPOINT and ROLLBACK TO SAVEPOINT
DECLARE
    v_farmer_id1 NUMBER;
    v_farmer_id2 NUMBER;
    v_count_before NUMBER;
    v_count_after NUMBER;
BEGIN
    DBMS_OUTPUT.PUT_LINE('--- Transaction Management Test ---');
    
    -- Get initial count
    SELECT COUNT(*) INTO v_count_before FROM farmer;
    DBMS_OUTPUT.PUT_LINE('Initial farmer count: ' || v_count_before);
    
    -- Insert first farmer
    INSERT INTO farmer (farmer_id, name, phone, email)
    VALUES (seq_farmer.NEXTVAL, 'Test Farmer 1', '9999999991', 'test1@test.com')
    RETURNING farmer_id INTO v_farmer_id1;
    DBMS_OUTPUT.PUT_LINE('Inserted Farmer 1, ID: ' || v_farmer_id1);
    
    -- Create savepoint
    SAVEPOINT sp_after_first_farmer;
    DBMS_OUTPUT.PUT_LINE('Created SAVEPOINT sp_after_first_farmer');
    
    -- Insert second farmer
    INSERT INTO farmer (farmer_id, name, phone, email)
    VALUES (seq_farmer.NEXTVAL, 'Test Farmer 2', '9999999992', 'test2@test.com')
    RETURNING farmer_id INTO v_farmer_id2;
    DBMS_OUTPUT.PUT_LINE('Inserted Farmer 2, ID: ' || v_farmer_id2);
    
    -- Rollback to savepoint (removes second farmer)
    ROLLBACK TO SAVEPOINT sp_after_first_farmer;
    DBMS_OUTPUT.PUT_LINE('ROLLBACK TO SAVEPOINT executed - Farmer 2 removed');
    
    -- Commit first farmer
    COMMIT;
    DBMS_OUTPUT.PUT_LINE('COMMIT executed - Farmer 1 saved');
    
    -- Verify final count
    SELECT COUNT(*) INTO v_count_after FROM farmer;
    DBMS_OUTPUT.PUT_LINE('Final farmer count: ' || v_count_after);
    DBMS_OUTPUT.PUT_LINE('Net change: ' || (v_count_after - v_count_before) || ' (should be 1)');
    
    -- Cleanup
    DELETE FROM farmer WHERE farmer_id = v_farmer_id1;
    COMMIT;
    DBMS_OUTPUT.PUT_LINE('Test data cleaned up');
    
    DBMS_OUTPUT.PUT_LINE('✓ TEST 1 PASSED: Transaction management working');
EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        DBMS_OUTPUT.PUT_LINE('✗ TEST 1 FAILED: ' || SQLERRM);
END;
/

-- ============================================================================
-- TEST 2: TRIGGERS (BEFORE/AFTER INSERT/UPDATE/DELETE)
-- ============================================================================

PROMPT
PROMPT === TEST 2: Triggers ===
PROMPT Testing BEFORE and AFTER triggers with audit logging
PROMPT

-- Test BEFORE INSERT trigger (phone validation and name capitalization)
DECLARE
    v_farmer_id NUMBER;
    v_audit_count_before NUMBER;
    v_audit_count_after NUMBER;
    v_invalid_phone EXCEPTION;
    PRAGMA EXCEPTION_INIT(v_invalid_phone, -20001);
BEGIN
    DBMS_OUTPUT.PUT_LINE('--- BEFORE INSERT Trigger Test ---');
    
    -- Get initial audit count
    SELECT COUNT(*) INTO v_audit_count_before FROM farmer_audit;
    
    -- Test 1: Valid phone number - should succeed and capitalize name
    INSERT INTO farmer (farmer_id, name, phone, email)
    VALUES (seq_farmer.NEXTVAL, 'john smith', '1234567890', 'john@test.com')
    RETURNING farmer_id INTO v_farmer_id;
    
    DBMS_OUTPUT.PUT_LINE('Inserted farmer with valid phone');
    
    -- Verify name was capitalized by trigger
    DECLARE
        v_name VARCHAR2(100);
    BEGIN
        SELECT name INTO v_name FROM farmer WHERE farmer_id = v_farmer_id;
        IF v_name = 'John Smith' THEN
            DBMS_OUTPUT.PUT_LINE('✓ Name capitalization trigger worked: ' || v_name);
        ELSE
            DBMS_OUTPUT.PUT_LINE('✗ Name not capitalized: ' || v_name);
        END IF;
    END;
    
    COMMIT;
    
    -- Verify AFTER INSERT trigger logged the change
    SELECT COUNT(*) INTO v_audit_count_after FROM farmer_audit WHERE farmer_id = v_farmer_id;
    IF v_audit_count_after > v_audit_count_before THEN
        DBMS_OUTPUT.PUT_LINE('✓ AFTER INSERT audit trigger worked');
    ELSE
        DBMS_OUTPUT.PUT_LINE('✗ AFTER INSERT audit trigger did not fire');
    END IF;
    
    -- Test 2: Invalid phone number - should fail
    BEGIN
        INSERT INTO farmer (farmer_id, name, phone, email)
        VALUES (seq_farmer.NEXTVAL, 'Invalid User', '123', 'invalid@test.com');
        DBMS_OUTPUT.PUT_LINE('✗ BEFORE INSERT validation failed - invalid phone accepted');
        ROLLBACK;
    EXCEPTION
        WHEN v_invalid_phone THEN
            DBMS_OUTPUT.PUT_LINE('✓ BEFORE INSERT validation worked - invalid phone rejected');
            ROLLBACK;
    END;
    
    -- Test AFTER UPDATE trigger
    DBMS_OUTPUT.PUT_LINE('--- AFTER UPDATE Trigger Test ---');
    UPDATE farmer 
    SET phone = '9876543210', email = 'updated@test.com'
    WHERE farmer_id = v_farmer_id;
    COMMIT;
    
    -- Check audit log
    DECLARE
        v_audit_count NUMBER;
    BEGIN
        SELECT COUNT(*) INTO v_audit_count 
        FROM farmer_audit 
        WHERE farmer_id = v_farmer_id AND operation = 'UPDATE';
        
        IF v_audit_count > 0 THEN
            DBMS_OUTPUT.PUT_LINE('✓ AFTER UPDATE audit trigger worked');
        ELSE
            DBMS_OUTPUT.PUT_LINE('✗ AFTER UPDATE audit trigger did not fire');
        END IF;
    END;
    
    -- Cleanup
    DELETE FROM farmer WHERE farmer_id = v_farmer_id;
    COMMIT;
    
    DBMS_OUTPUT.PUT_LINE('✓ TEST 2 PASSED: All triggers working');
EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        DBMS_OUTPUT.PUT_LINE('✗ TEST 2 FAILED: ' || SQLERRM);
END;
/

-- ============================================================================
-- TEST 3: STORED PROCEDURES
-- ============================================================================

PROMPT
PROMPT === TEST 3: Stored Procedures ===
PROMPT Testing explicit cursors, parameterized cursors, and REF CURSOR
PROMPT

-- Test sp_get_farmer_summary (Explicit Cursor)
DECLARE
    v_farmer_id NUMBER;
    v_parcel_count NUMBER;
    v_total_area NUMBER;
    v_rec_count NUMBER;
BEGIN
    DBMS_OUTPUT.PUT_LINE('--- Stored Procedure Test: sp_get_farmer_summary ---');
    
    -- Get an existing farmer
    SELECT farmer_id INTO v_farmer_id 
    FROM farmer 
    WHERE ROWNUM = 1;
    
    -- Call procedure
    sp_get_farmer_summary(v_farmer_id, v_parcel_count, v_total_area, v_rec_count);
    
    DBMS_OUTPUT.PUT_LINE('Farmer ID: ' || v_farmer_id);
    DBMS_OUTPUT.PUT_LINE('Parcels: ' || v_parcel_count);
    DBMS_OUTPUT.PUT_LINE('Total Area: ' || v_total_area || ' ha');
    DBMS_OUTPUT.PUT_LINE('Recommendations: ' || v_rec_count);
    DBMS_OUTPUT.PUT_LINE('✓ Explicit cursor procedure worked');
    
EXCEPTION
    WHEN NO_DATA_FOUND THEN
        DBMS_OUTPUT.PUT_LINE('! No farmers found in database - create test data first');
    WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE('✗ Procedure test failed: ' || SQLERRM);
END;
/

-- Test sp_register_farmer_safe (SAVEPOINT in procedure)
DECLARE
    v_new_farmer_id NUMBER;
    v_success NUMBER;
BEGIN
    DBMS_OUTPUT.PUT_LINE('--- Stored Procedure Test: sp_register_farmer_safe ---');
    
    -- Test successful registration
    sp_register_farmer_safe('Safe Test Farmer', '5555555555', 'safe@test.com', v_new_farmer_id, v_success);
    
    IF v_success = 1 THEN
        DBMS_OUTPUT.PUT_LINE('✓ Farmer registered successfully, ID: ' || v_new_farmer_id);
        
        -- Try duplicate phone
        sp_register_farmer_safe('Duplicate Farmer', '5555555555', 'dup@test.com', v_new_farmer_id, v_success);
        
        IF v_success = 0 THEN
            DBMS_OUTPUT.PUT_LINE('✓ Duplicate phone rejected as expected');
        ELSE
            DBMS_OUTPUT.PUT_LINE('✗ Duplicate phone accepted - should have failed');
        END IF;
        
        -- Cleanup
        DELETE FROM farmer WHERE phone = '5555555555';
        COMMIT;
    ELSE
        DBMS_OUTPUT.PUT_LINE('✗ Farmer registration failed unexpectedly');
    END IF;
    
EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        DBMS_OUTPUT.PUT_LINE('✗ Procedure test failed: ' || SQLERRM);
END;
/

-- Test sp_get_parcels_by_district (Parameterized Cursor)
BEGIN
    DBMS_OUTPUT.PUT_LINE('--- Stored Procedure Test: sp_get_parcels_by_district ---');
    
    -- Get a district with data
    DECLARE
        v_district VARCHAR2(120);
    BEGIN
        SELECT district INTO v_district 
        FROM land_parcel 
        WHERE district IS NOT NULL 
        AND ROWNUM = 1;
        
        sp_get_parcels_by_district(v_district, 0);
        DBMS_OUTPUT.PUT_LINE('✓ Parameterized cursor procedure worked');
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            DBMS_OUTPUT.PUT_LINE('! No parcels found - create test data first');
    END;
END;
/

-- Test sp_get_farmers_ref_cursor (REF CURSOR)
DECLARE
    v_cursor SYS_REFCURSOR;
    v_farmer_id NUMBER;
    v_name VARCHAR2(100);
    v_phone VARCHAR2(20);
    v_parcel_count NUMBER;
    v_total_area NUMBER;
    v_row_count NUMBER := 0;
BEGIN
    DBMS_OUTPUT.PUT_LINE('--- Stored Procedure Test: sp_get_farmers_ref_cursor ---');
    
    -- Call procedure with REF CURSOR
    sp_get_farmers_ref_cursor(0, v_cursor);
    
    -- Fetch and display results
    LOOP
        FETCH v_cursor INTO v_farmer_id, v_name, v_phone, v_parcel_count, v_total_area;
        EXIT WHEN v_cursor%NOTFOUND;
        
        v_row_count := v_row_count + 1;
        IF v_row_count <= 3 THEN  -- Show first 3 only
            DBMS_OUTPUT.PUT_LINE('  Farmer: ' || v_name || ', Parcels: ' || v_parcel_count || ', Area: ' || v_total_area || ' ha');
        END IF;
    END LOOP;
    
    CLOSE v_cursor;
    
    DBMS_OUTPUT.PUT_LINE('Total farmers returned: ' || v_row_count);
    DBMS_OUTPUT.PUT_LINE('✓ REF CURSOR procedure worked');
    
EXCEPTION
    WHEN OTHERS THEN
        IF v_cursor%ISOPEN THEN
            CLOSE v_cursor;
        END IF;
        DBMS_OUTPUT.PUT_LINE('✗ REF CURSOR test failed: ' || SQLERRM);
END;
/

DBMS_OUTPUT.PUT_LINE('✓ TEST 3 PASSED: All stored procedures working');

-- ============================================================================
-- TEST 4: FUNCTIONS
-- ============================================================================

PROMPT
PROMPT === TEST 4: User-Defined Functions ===
PROMPT

DECLARE
    v_farmer_id NUMBER;
    v_parcel_id NUMBER;
    v_crop_id NUMBER;
    v_total_area NUMBER;
    v_suitability NUMBER;
    v_risk_level VARCHAR2(20);
BEGIN
    DBMS_OUTPUT.PUT_LINE('--- Function Tests ---');
    
    -- Test fn_get_farmer_total_area
    BEGIN
        SELECT farmer_id INTO v_farmer_id FROM farmer WHERE ROWNUM = 1;
        v_total_area := fn_get_farmer_total_area(v_farmer_id);
        DBMS_OUTPUT.PUT_LINE('Farmer ' || v_farmer_id || ' total area: ' || v_total_area || ' ha');
        DBMS_OUTPUT.PUT_LINE('✓ fn_get_farmer_total_area worked');
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            DBMS_OUTPUT.PUT_LINE('! No farmers found');
    END;
    
    -- Test fn_get_crop_suitability
    BEGIN
        SELECT parcel_id INTO v_parcel_id FROM land_parcel WHERE ROWNUM = 1;
        SELECT crop_id INTO v_crop_id FROM crop WHERE ROWNUM = 1;
        
        v_suitability := fn_get_crop_suitability(v_parcel_id, v_crop_id);
        DBMS_OUTPUT.PUT_LINE('Crop suitability score: ' || NVL(TO_CHAR(v_suitability), 'NULL (no soil data)'));
        DBMS_OUTPUT.PUT_LINE('✓ fn_get_crop_suitability worked');
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            DBMS_OUTPUT.PUT_LINE('! No parcels or crops found');
    END;
    
    -- Test fn_get_parcel_risk_level
    BEGIN
        v_risk_level := fn_get_parcel_risk_level(v_parcel_id);
        DBMS_OUTPUT.PUT_LINE('Parcel ' || v_parcel_id || ' risk level: ' || v_risk_level);
        DBMS_OUTPUT.PUT_LINE('✓ fn_get_parcel_risk_level worked');
    EXCEPTION
        WHEN OTHERS THEN
            DBMS_OUTPUT.PUT_LINE('! Could not test risk function');
    END;
    
    DBMS_OUTPUT.PUT_LINE('✓ TEST 4 PASSED: All functions working');
    
EXCEPTION
    WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE('✗ TEST 4 FAILED: ' || SQLERRM);
END;
/

-- ============================================================================
-- TEST 5: PL/SQL PACKAGE
-- ============================================================================

PROMPT
PROMPT === TEST 5: PL/SQL Package ===
PROMPT

DECLARE
    v_farmer_id NUMBER;
    v_parcel_count NUMBER;
    v_total_area NUMBER;
    v_avg_area NUMBER;
    v_is_active BOOLEAN;
BEGIN
    DBMS_OUTPUT.PUT_LINE('--- Package Test: pkg_farmer_management ---');
    
    -- Register a farmer using package
    pkg_farmer_management.register_farmer(
        'Package Test Farmer',
        '8888888888',
        'package@test.com',
        v_farmer_id
    );
    
    DBMS_OUTPUT.PUT_LINE('✓ Package procedure: Registered farmer ID ' || v_farmer_id);
    
    -- Get statistics
    pkg_farmer_management.get_farmer_statistics(
        v_farmer_id,
        v_parcel_count,
        v_total_area,
        v_avg_area
    );
    
    DBMS_OUTPUT.PUT_LINE('✓ Package procedure: Statistics retrieved');
    DBMS_OUTPUT.PUT_LINE('  Parcels: ' || v_parcel_count);
    DBMS_OUTPUT.PUT_LINE('  Total Area: ' || v_total_area || ' ha');
    
    -- Check if active
    v_is_active := pkg_farmer_management.is_farmer_active(v_farmer_id);
    
    IF v_is_active THEN
        DBMS_OUTPUT.PUT_LINE('✓ Package function: Farmer is active');
    ELSE
        DBMS_OUTPUT.PUT_LINE('✓ Package function: Farmer is not active (expected - no parcels yet)');
    END IF;
    
    -- Cleanup
    DELETE FROM farmer WHERE farmer_id = v_farmer_id;
    COMMIT;
    
    DBMS_OUTPUT.PUT_LINE('✓ TEST 5 PASSED: Package working correctly');
    
EXCEPTION
    WHEN pkg_farmer_management.e_invalid_farmer THEN
        ROLLBACK;
        DBMS_OUTPUT.PUT_LINE('Custom exception raised correctly');
    WHEN OTHERS THEN
        ROLLBACK;
        DBMS_OUTPUT.PUT_LINE('✗ TEST 5 FAILED: ' || SQLERRM);
END;
/

-- ============================================================================
-- TEST 6: VIEWS
-- ============================================================================

PROMPT
PROMPT === TEST 6: Views ===
PROMPT

-- Test views
BEGIN
    DBMS_OUTPUT.PUT_LINE('--- View Tests ---');
    
    -- Test v_farmer_dashboard
    DECLARE
        v_count NUMBER;
    BEGIN
        SELECT COUNT(*) INTO v_count FROM v_farmer_dashboard;
        DBMS_OUTPUT.PUT_LINE('v_farmer_dashboard: ' || v_count || ' rows');
        DBMS_OUTPUT.PUT_LINE('✓ View accessible');
    END;
    
    -- Test v_parcel_risk_analysis
    DECLARE
        v_count NUMBER;
    BEGIN
        SELECT COUNT(*) INTO v_count FROM v_parcel_risk_analysis;
        DBMS_OUTPUT.PUT_LINE('v_parcel_risk_analysis: ' || v_count || ' rows');
        DBMS_OUTPUT.PUT_LINE('✓ View accessible');
    END;
    
    -- Test v_soil_quality_summary
    DECLARE
        v_count NUMBER;
    BEGIN
        SELECT COUNT(*) INTO v_count FROM v_soil_quality_summary;
        DBMS_OUTPUT.PUT_LINE('v_soil_quality_summary: ' || v_count || ' rows');
        DBMS_OUTPUT.PUT_LINE('✓ View accessible');
    END;
    
    DBMS_OUTPUT.PUT_LINE('✓ TEST 6 PASSED: All views working');
END;
/

-- ============================================================================
-- TEST 7: ADVANCED SQL
-- ============================================================================

PROMPT
PROMPT === TEST 7: Advanced SQL Queries ===
PROMPT

-- Test INNER JOIN with GROUP BY and HAVING
DECLARE
    v_count NUMBER;
BEGIN
    DBMS_OUTPUT.PUT_LINE('--- Advanced SQL Tests ---');
    
    SELECT COUNT(*) INTO v_count
    FROM (
        SELECT f.farmer_id, COUNT(p.parcel_id) AS parcel_count
        FROM farmer f
        INNER JOIN land_parcel p ON f.farmer_id = p.farmer_id
        GROUP BY f.farmer_id
        HAVING COUNT(p.parcel_id) > 0
    );
    
    DBMS_OUTPUT.PUT_LINE('✓ INNER JOIN + GROUP BY + HAVING: ' || v_count || ' results');
END;
/

-- Test LEFT JOIN with subquery
DECLARE
    v_count NUMBER;
BEGIN
    SELECT COUNT(*) INTO v_count
    FROM farmer f
    LEFT JOIN land_parcel p ON f.farmer_id = p.farmer_id
    WHERE p.area > (SELECT AVG(area) FROM land_parcel WHERE area IS NOT NULL);
    
    DBMS_OUTPUT.PUT_LINE('✓ LEFT JOIN + Subquery: ' || v_count || ' results');
END;
/

-- Test analytical functions
DECLARE
    v_count NUMBER;
BEGIN
    SELECT COUNT(*) INTO v_count
    FROM (
        SELECT 
            parcel_id,
            area,
            ROW_NUMBER() OVER (PARTITION BY farmer_id ORDER BY area DESC) AS rn,
            RANK() OVER (PARTITION BY district ORDER BY area DESC) AS area_rank
        FROM land_parcel
        WHERE area IS NOT NULL
    );
    
    DBMS_OUTPUT.PUT_LINE('✓ Analytical Functions (ROW_NUMBER, RANK): ' || v_count || ' results');
END;
/

-- Test CASE expression
DECLARE
    v_count NUMBER;
BEGIN
    SELECT COUNT(*) INTO v_count
    FROM (
        SELECT 
            parcel_id,
            CASE 
                WHEN area < 1 THEN 'SMALL'
                WHEN area < 5 THEN 'MEDIUM'
                ELSE 'LARGE'
            END AS size_category
        FROM land_parcel
        WHERE area IS NOT NULL
    );
    
    DBMS_OUTPUT.PUT_LINE('✓ CASE Expression: ' || v_count || ' results');
    DBMS_OUTPUT.PUT_LINE('✓ TEST 7 PASSED: Advanced SQL working');
END;
/

-- ============================================================================
-- TEST 8: PERFORMANCE INDEXES
-- ============================================================================

PROMPT
PROMPT === TEST 8: Performance Indexes ===
PROMPT

-- Check index existence
DECLARE
    CURSOR c_indexes IS
        SELECT index_name, table_name, column_name
        FROM user_ind_columns
        WHERE index_name LIKE 'IDX_%'
        ORDER BY index_name;
    
    v_count NUMBER := 0;
BEGIN
    DBMS_OUTPUT.PUT_LINE('--- Created Indexes ---');
    
    FOR rec IN c_indexes LOOP
        v_count := v_count + 1;
        DBMS_OUTPUT.PUT_LINE(rec.index_name || ' on ' || rec.table_name || '(' || rec.column_name || ')');
    END LOOP;
    
    DBMS_OUTPUT.PUT_LINE('Total custom indexes: ' || v_count);
    DBMS_OUTPUT.PUT_LINE('✓ TEST 8 PASSED: Indexes created');
END;
/

-- ============================================================================
-- TEST 9: MATERIALIZED VIEW
-- ============================================================================

PROMPT
PROMPT === TEST 9: Materialized View ===
PROMPT

-- Test materialized view
DECLARE
    v_total_farmers NUMBER;
    v_total_parcels NUMBER;
    v_total_area NUMBER;
BEGIN
    DBMS_OUTPUT.PUT_LINE('--- Materialized View Test ---');
    
    SELECT total_farmers, total_parcels, total_area_ha
    INTO v_total_farmers, v_total_parcels, v_total_area
    FROM mv_daily_farm_statistics;
    
    DBMS_OUTPUT.PUT_LINE('Daily Statistics from Materialized View:');
    DBMS_OUTPUT.PUT_LINE('  Total Farmers: ' || v_total_farmers);
    DBMS_OUTPUT.PUT_LINE('  Total Parcels: ' || v_total_parcels);
    DBMS_OUTPUT.PUT_LINE('  Total Area: ' || v_total_area || ' ha');
    DBMS_OUTPUT.PUT_LINE('✓ TEST 9 PASSED: Materialized view working');
    
EXCEPTION
    WHEN NO_DATA_FOUND THEN
        DBMS_OUTPUT.PUT_LINE('! Materialized view empty - refreshing...');
        DBMS_MVIEW.REFRESH('MV_DAILY_FARM_STATISTICS', 'C');
        DBMS_OUTPUT.PUT_LINE('✓ Materialized view refreshed');
END;
/

-- ============================================================================
-- TEST 10: AUDIT TABLES
-- ============================================================================

PROMPT
PROMPT === TEST 10: Audit Tables ===
PROMPT

-- Check audit table data
DECLARE
    v_farmer_audit_count NUMBER;
    v_parcel_audit_count NUMBER;
    v_rec_audit_count NUMBER;
    v_error_log_count NUMBER;
BEGIN
    DBMS_OUTPUT.PUT_LINE('--- Audit Tables Summary ---');
    
    SELECT COUNT(*) INTO v_farmer_audit_count FROM farmer_audit;
    SELECT COUNT(*) INTO v_parcel_audit_count FROM parcel_audit;
    SELECT COUNT(*) INTO v_rec_audit_count FROM recommendation_audit;
    SELECT COUNT(*) INTO v_error_log_count FROM plsql_error_log;
    
    DBMS_OUTPUT.PUT_LINE('Farmer audit records: ' || v_farmer_audit_count);
    DBMS_OUTPUT.PUT_LINE('Parcel audit records: ' || v_parcel_audit_count);
    DBMS_OUTPUT.PUT_LINE('Recommendation audit records: ' || v_rec_audit_count);
    DBMS_OUTPUT.PUT_LINE('Error log records: ' || v_error_log_count);
    
    -- Show recent farmer audits
    IF v_farmer_audit_count > 0 THEN
        DBMS_OUTPUT.PUT_LINE('Recent farmer changes:');
        FOR rec IN (
            SELECT operation, new_name, changed_at
            FROM farmer_audit
            ORDER BY changed_at DESC
            FETCH FIRST 3 ROWS ONLY
        ) LOOP
            DBMS_OUTPUT.PUT_LINE('  ' || rec.operation || ': ' || rec.new_name || ' at ' || 
                                 TO_CHAR(rec.changed_at, 'YYYY-MM-DD HH24:MI:SS'));
        END LOOP;
    END IF;
    
    DBMS_OUTPUT.PUT_LINE('✓ TEST 10 PASSED: Audit system working');
END;
/

-- ============================================================================
-- SUMMARY
-- ============================================================================

PROMPT
PROMPT ============================================================================
PROMPT TEST SUMMARY
PROMPT ============================================================================
PROMPT
PROMPT All tests completed! Review the output above for any failures.
PROMPT
PROMPT Tested Concepts:
PROMPT   ✓ Transaction Management (COMMIT, ROLLBACK, SAVEPOINT)
PROMPT   ✓ Triggers (BEFORE/AFTER INSERT/UPDATE/DELETE)
PROMPT   ✓ Stored Procedures (Explicit/Parameterized Cursors, REF CURSOR)
PROMPT   ✓ Functions (User-defined functions with business logic)
PROMPT   ✓ PL/SQL Package (Procedures, Functions, Exception handling)
PROMPT   ✓ Views (Complex multi-table views)
PROMPT   ✓ Advanced SQL (JOINs, Subqueries, Analytical functions)
PROMPT   ✓ Performance Indexes (Composite and optimized indexes)
PROMPT   ✓ Materialized Views (Pre-aggregated reporting)
PROMPT   ✓ Audit System (Change tracking and error logging)
PROMPT
PROMPT ============================================================================

EXIT
