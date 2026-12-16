SET PAGESIZE 100
SELECT trigger_name, table_name, triggering_event, status FROM user_triggers ORDER BY table_name, trigger_name;
EXIT;
