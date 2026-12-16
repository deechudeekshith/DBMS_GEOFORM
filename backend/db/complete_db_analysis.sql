-- ============================================================
-- COMPLETE STRUCTURAL DATABASE ANALYSIS - GeoFarmDB
-- ============================================================
-- This script extracts ALL metadata from Oracle database
-- ============================================================

SET SERVEROUTPUT ON
SET FEEDBACK ON
SET PAGESIZE 1000
SET LINESIZE 200

-- ============================================================
-- SECTION 1: BASIC DATABASE STATISTICS
-- ============================================================

PROMPT ============================================================
PROMPT SECTION 1: BASIC DATABASE STATISTICS
PROMPT ============================================================

-- Database version
SELECT 'Database Version: ' || banner FROM v$version WHERE ROWNUM = 1;

-- Schema name
SELECT 'Schema Name: ' || user FROM dual;

-- Table count
PROMPT
SELECT 'Total Tables: ' || COUNT(*) FROM user_tables;

-- Column count
PROMPT
SELECT 'Total Columns: ' || COUNT(*) FROM user_tab_columns;

-- Constraint counts
PROMPT
SELECT 'Primary Keys: ' || COUNT(*) FROM user_constraints WHERE constraint_type = 'P';
SELECT 'Foreign Keys: ' || COUNT(*) FROM user_constraints WHERE constraint_type = 'R';
SELECT 'Unique Constraints: ' || COUNT(*) FROM user_constraints WHERE constraint_type = 'U';
SELECT 'Check Constraints: ' || COUNT(*) FROM user_constraints WHERE constraint_type = 'C';
SELECT 'NOT NULL Constraints: ' || COUNT(*) FROM user_tab_columns WHERE nullable = 'N';

-- Index count
PROMPT
SELECT 'Total Indexes: ' || COUNT(*) FROM user_indexes WHERE index_name NOT LIKE 'SYS%';

-- Other objects
PROMPT
SELECT 'Views: ' || COUNT(*) FROM user_views;
SELECT 'Triggers: ' || COUNT(*) FROM user_triggers;
SELECT 'Sequences: ' || COUNT(*) FROM user_sequences;
SELECT 'Procedures: ' || COUNT(*) FROM user_objects WHERE object_type = 'PROCEDURE';
SELECT 'Functions: ' || COUNT(*) FROM user_objects WHERE object_type = 'FUNCTION';
SELECT 'Packages: ' || COUNT(*) FROM user_objects WHERE object_type = 'PACKAGE';

-- ============================================================
-- SECTION 2: COMPLETE TABLE INVENTORY WITH ALL METADATA
-- ============================================================

PROMPT
PROMPT ============================================================
PROMPT SECTION 2: COMPLETE TABLE INVENTORY
PROMPT ============================================================

-- List all tables
SELECT table_name, num_rows AS estimated_rows, last_analyzed
FROM user_tables
ORDER BY table_name;

-- Column details for each table
DECLARE
    v_count NUMBER := 0;
BEGIN
    FOR t IN (SELECT table_name FROM user_tables ORDER BY table_name) LOOP
        v_count := v_count + 1;
        DBMS_OUTPUT.PUT_LINE('');
        DBMS_OUTPUT.PUT_LINE('--- TABLE ' || v_count || ': ' || t.table_name || ' ---');
        
        FOR c IN (
            SELECT column_name, data_type, data_length, data_precision, data_scale, 
                   nullable, data_default, column_id
            FROM user_tab_columns
            WHERE table_name = t.table_name
            ORDER BY column_id
        ) LOOP
            DBMS_OUTPUT.PUT_LINE('  Col ' || c.column_id || ': ' || c.column_name || 
                ' (' || c.data_type || 
                CASE WHEN c.data_precision IS NOT NULL THEN '(' || c.data_precision || 
                    CASE WHEN c.data_scale IS NOT NULL THEN ',' || c.data_scale END || ')' 
                    WHEN c.data_length IS NOT NULL THEN '(' || c.data_length || ')' 
                    ELSE '' END ||
                ') ' || CASE WHEN c.nullable = 'N' THEN 'NOT NULL' ELSE 'NULL' END ||
                CASE WHEN c.data_default IS NOT NULL THEN ' DEFAULT ' || c.data_default ELSE '' END);
        END LOOP;
        
        -- Primary key columns
        FOR pk IN (
            SELECT cols.column_name
            FROM user_constraints cons
            JOIN user_cons_columns cols ON cons.constraint_name = cols.constraint_name
            WHERE cons.table_name = t.table_name 
            AND cons.constraint_type = 'P'
            ORDER BY cols.position
        ) LOOP
            DBMS_OUTPUT.PUT_LINE('  PK: ' || pk.column_name);
        END LOOP;
        
        -- Foreign key columns
        FOR fk IN (
            SELECT cols.column_name, r_cons.table_name AS ref_table, r_cols.column_name AS ref_column
            FROM user_constraints cons
            JOIN user_cons_columns cols ON cons.constraint_name = cols.constraint_name
            JOIN user_constraints r_cons ON cons.r_constraint_name = r_cons.constraint_name
            JOIN user_cons_columns r_cols ON r_cons.constraint_name = r_cols.constraint_name AND cols.position = r_cols.position
            WHERE cons.table_name = t.table_name 
            AND cons.constraint_type = 'R'
            ORDER BY cols.position
        ) LOOP
            DBMS_OUTPUT.PUT_LINE('  FK: ' || fk.column_name || ' -> ' || fk.ref_table || '(' || fk.ref_column || ')');
        END LOOP;
        
        -- Unique constraints
        FOR uq IN (
            SELECT cols.column_name
            FROM user_constraints cons
            JOIN user_cons_columns cols ON cons.constraint_name = cols.constraint_name
            WHERE cons.table_name = t.table_name 
            AND cons.constraint_type = 'U'
            ORDER BY cols.position
        ) LOOP
            DBMS_OUTPUT.PUT_LINE('  UK: ' || uq.column_name);
        END LOOP;
        
        -- Row count
        EXECUTE IMMEDIATE 'SELECT COUNT(*) FROM ' || t.table_name INTO v_count;
        DBMS_OUTPUT.PUT_LINE('  Row Count: ' || v_count);
    END LOOP;
END;
/

-- ============================================================
-- SECTION 3: RELATIONSHIP ANALYSIS
-- ============================================================

PROMPT
PROMPT ============================================================
PROMPT SECTION 3: RELATIONSHIP ANALYSIS
PROMPT ============================================================

SELECT 
    uc.table_name AS child_table,
    ucc.column_name AS child_column,
    r_uc.table_name AS parent_table,
    r_ucc.column_name AS parent_column,
    uc.constraint_name
FROM user_constraints uc
JOIN user_cons_columns ucc ON uc.constraint_name = ucc.constraint_name
JOIN user_constraints r_uc ON uc.r_constraint_name = r_uc.constraint_name
JOIN user_cons_columns r_ucc ON r_uc.constraint_name = r_ucc.constraint_name AND ucc.position = r_ucc.position
WHERE uc.constraint_type = 'R'
ORDER BY uc.table_name, ucc.position;

-- ============================================================
-- SECTION 4: INDEX ANALYSIS
-- ============================================================

PROMPT
PROMPT ============================================================
PROMPT SECTION 4: INDEX ANALYSIS
PROMPT ============================================================

SELECT 
    ui.index_name,
    ui.table_name,
    uic.column_name,
    uic.column_position,
    ui.index_type,
    CASE WHEN ui.uniqueness = 'UNIQUE' THEN 'Yes' ELSE 'No' END AS is_unique
FROM user_indexes ui
JOIN user_ind_columns uic ON ui.index_name = uic.index_name
WHERE ui.index_name NOT LIKE 'SYS%'
ORDER BY ui.table_name, ui.index_name, uic.column_position;

-- ============================================================
-- SECTION 5: TRIGGER ANALYSIS
-- ============================================================

PROMPT
PROMPT ============================================================
PROMPT SECTION 5: TRIGGER ANALYSIS
PROMPT ============================================================

SELECT trigger_name, table_name, triggering_event, triggering_type, status
FROM user_triggers
ORDER BY table_name, trigger_name;

-- ============================================================
-- SECTION 6: SEQUENCE ANALYSIS
-- ============================================================

PROMPT
PROMPT ============================================================
PROMPT SECTION 6: SEQUENCE ANALYSIS
PROMPT ============================================================

SELECT sequence_name, min_value, max_value, increment_by, cycle_flag, cache_size
FROM user_sequences
ORDER BY sequence_name;

-- ============================================================
-- SECTION 7: VIEW ANALYSIS
PROMPT
PROMPT ============================================================
PROMPT SECTION 7: VIEW ANALYSIS
PROMPT ============================================================

SELECT view_name, text_length
FROM user_views
ORDER BY view_name;

-- ============================================================
-- SECTION 8: TABLE ROW COUNTS (Actual)
-- ============================================================

PROMPT
PROMPT ============================================================
PROMPT SECTION 8: ACTUAL TABLE ROW COUNTS
PROMPT ============================================================

PROMPT Note: Querying each table individually...
PROMPT

DECLARE
    v_count NUMBER;
BEGIN
    FOR t IN (SELECT table_name FROM user_tables ORDER BY table_name) LOOP
        EXECUTE IMMEDIATE 'SELECT COUNT(*) FROM ' || t.table_name INTO v_count;
        DBMS_OUTPUT.PUT_LINE(RPAD(t.table_name, 25) || ' : ' || v_count || ' rows');
    END LOOP;
END;
/

PROMPT
PROMPT ============================================================
PROMPT END OF COMPLETE DATABASE ANALYSIS
PROMPT ============================================================
