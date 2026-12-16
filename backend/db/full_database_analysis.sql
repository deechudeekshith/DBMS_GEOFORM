-- ============================================================
-- COMPLETE DATABASE ANALYSIS SCRIPT - GeoFarmDB
-- ============================================================

PROMPT ============================================================
PROMPT SECTION 1: DATABASE OVERVIEW
PROMPT ============================================================

PROMPT Database: Oracle 19c Express Edition
PROMPT Schema: GEOFARM

-- Get database version
SELECT banner AS database_version FROM v$version WHERE ROWNUM = 1;

-- Get schema user
SELECT user AS schema_name FROM dual;

-- Total tables
SELECT COUNT(*) AS total_tables FROM user_tables;

-- Total columns (across all tables)
SELECT SUM(column_count) AS total_columns
FROM (
    SELECT table_name, COUNT(*) AS column_count
    FROM user_tab_columns
    GROUP BY table_name
);

-- Primary keys
SELECT COUNT(*) AS total_primary_keys FROM user_constraints WHERE constraint_type = 'P';

-- Foreign keys
SELECT COUNT(*) AS total_foreign_keys FROM user_constraints WHERE constraint_type = 'R';

-- Unique constraints
SELECT COUNT(*) AS total_unique_constraints FROM user_constraints WHERE constraint_type = 'U';

-- Check constraints
SELECT COUNT(*) AS total_check_constraints FROM user_constraints WHERE constraint_type = 'C';

-- NOT NULL constraints (count from user_tab_columns where nullable = 'N')
SELECT COUNT(*) AS total_not_null_constraints
FROM user_tab_columns
WHERE nullable = 'N';

-- Indexes (non-system)
SELECT COUNT(*) AS total_indexes FROM user_indexes WHERE index_name NOT LIKE 'SYS%';

-- Views
SELECT COUNT(*) AS total_views FROM user_views;

-- Triggers
SELECT COUNT(*) AS total_triggers FROM user_triggers;

-- Sequences
SELECT COUNT(*) AS total_sequences FROM user_sequences;

-- Procedures, Functions, Packages
SELECT object_type, COUNT(*) AS count
FROM user_objects
WHERE object_type IN ('PROCEDURE', 'FUNCTION', 'PACKAGE')
GROUP BY object_type;

-- Row counts for all tables
SELECT table_name, 
       TO_NUMBER(EXTRACTVALUE(XMLTYPE(DBMS_XMLGEN.GETXML('SELECT COUNT(*) AS cnt FROM ' || table_name)), '/ROWSET/ROW/CNT')) AS row_count
FROM user_tables
ORDER BY table_name;

PROMPT ============================================================
PROMPT END SECTION 1: DATABASE OVERVIEW
PROMPT ============================================================
