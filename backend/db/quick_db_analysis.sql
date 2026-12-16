-- Quick database analysis queries
PROMPT === SECTION 1: BASIC STATISTICS ===

-- Database info
SELECT banner FROM v$version WHERE ROWNUM = 1;

-- Schema name
SELECT user FROM dual;

-- Table count
SELECT COUNT(*) AS total_tables FROM user_tables;

-- Column count
SELECT COUNT(*) AS total_columns FROM user_tab_columns;

-- Constraint counts
SELECT 'Primary Keys' AS type, COUNT(*) AS count FROM user_constraints WHERE constraint_type = 'P'
UNION ALL SELECT 'Foreign Keys', COUNT(*) FROM user_constraints WHERE constraint_type = 'R'
UNION ALL SELECT 'Unique Constraints', COUNT(*) FROM user_constraints WHERE constraint_type = 'U'
UNION ALL SELECT 'Check Constraints', COUNT(*) FROM user_constraints WHERE constraint_type = 'C'
UNION ALL SELECT 'NOT NULL Constraints', COUNT(*) FROM user_tab_columns WHERE nullable = 'N';

-- Index count
SELECT COUNT(*) AS total_indexes FROM user_indexes WHERE index_name NOT LIKE 'SYS%';

-- Other objects
SELECT 'Views' AS type, COUNT(*) AS count FROM user_views
UNION ALL SELECT 'Triggers', COUNT(*) FROM user_triggers
UNION ALL SELECT 'Sequences', COUNT(*) FROM user_sequences;

PROMPT === SECTION 2: ALL TABLES WITH COLUMN COUNT ===

SELECT t.table_name, t.num_rows AS estimated_rows,
       (SELECT COUNT(*) FROM user_tab_columns c WHERE c.table_name = t.table_name) AS column_count
FROM user_tables t
ORDER BY t.table_name;

PROMPT === SECTION 3: TABLE ROW COUNTS (Actual) ===

-- Count rows in each table
SELECT 'FARMER' AS table_name, COUNT(*) AS row_count FROM farmer
UNION ALL SELECT 'LAND_PARCEL', COUNT(*) FROM land_parcel
UNION ALL SELECT 'SOIL_PROFILE', COUNT(*) FROM soil_profile
UNION ALL SELECT 'WEATHER_DATA', COUNT(*) FROM weather_data
UNION ALL SELECT 'CROP', COUNT(*) FROM crop
UNION ALL SELECT 'CROP_SEASON', COUNT(*) FROM crop_season
UNION ALL SELECT 'CROP_YIELD', COUNT(*) FROM crop_yield
UNION ALL SELECT 'IRRIGATION', COUNT(*) FROM irrigation
UNION ALL SELECT 'PEST_OBSERVATION', COUNT(*) FROM pest_observation
UNION ALL SELECT 'DISEASE_OBSERVATION', COUNT(*) FROM disease_observation
UNION ALL SELECT 'INPUT_USAGE', COUNT(*) FROM input_usage
UNION ALL SELECT 'MARKET', COUNT(*) FROM market
UNION ALL SELECT 'MARKET_PRICE', COUNT(*) FROM market_price
UNION ALL SELECT 'SCHEME_CATALOG', COUNT(*) FROM scheme_catalog
UNION ALL SELECT 'FARMER_SCHEME', COUNT(*) FROM farmer_scheme
UNION ALL SELECT 'RECOMMENDATION', COUNT(*) FROM recommendation
UNION ALL SELECT 'DISASTER', COUNT(*) FROM disaster
UNION ALL SELECT 'REPORT', COUNT(*) FROM report
UNION ALL SELECT 'CROP_MARKET_PRICE', COUNT(*) FROM crop_market_price
ORDER BY table_name;

PROMPT === SECTION 4: FOREIGN KEY RELATIONSHIPS ===

SELECT 
    uc.table_name AS child_table,
    ucc.column_name AS child_column,
    r_uc.table_name AS parent_table,
    r_ucc.column_name AS parent_column
FROM user_constraints uc
JOIN user_cons_columns ucc ON uc.constraint_name = ucc.constraint_name
JOIN user_constraints r_uc ON uc.r_constraint_name = r_uc.constraint_name
JOIN user_cons_columns r_ucc ON r_uc.constraint_name = r_ucc.constraint_name AND ucc.position = r_ucc.position
WHERE uc.constraint_type = 'R'
ORDER BY uc.table_name, ucc.position;

PROMPT === SECTION 5: INDEXES ===

SELECT ui.index_name, ui.table_name, 
       LISTAGG(uic.column_name, ', ') WITHIN GROUP (ORDER BY uic.column_position) AS columns,
       ui.uniqueness
FROM user_indexes ui
JOIN user_ind_columns uic ON ui.index_name = uic.index_name
WHERE ui.index_name NOT LIKE 'SYS%'
GROUP BY ui.index_name, ui.table_name, ui.uniqueness
ORDER BY ui.table_name, ui.index_name;

PROMPT === SECTION 6: TRIGGERS ===

SELECT trigger_name, table_name, triggering_event, triggering_type
FROM user_triggers
ORDER BY table_name, trigger_name;

PROMPT === SECTION 7: SEQUENCES ===

SELECT sequence_name, min_value, max_value, increment_by
FROM user_sequences
ORDER BY sequence_name;

PROMPT === SECTION 8: VIEWS ===

SELECT view_name FROM user_views
ORDER BY view_name;

PROMPT === END OF ANALYSIS ===
