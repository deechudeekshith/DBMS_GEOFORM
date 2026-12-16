SET HEADING ON FEEDBACK OFF LINES 200 PAGES 100
SELECT table_name FROM user_tables ORDER BY table_name;
SELECT sequence_name FROM user_sequences ORDER BY sequence_name;
SELECT view_name FROM user_views ORDER BY view_name;
SELECT object_name, object_type FROM user_objects WHERE object_type IN ('PROCEDURE','FUNCTION','PACKAGE','TRIGGER') ORDER BY object_type, object_name;
EXIT
