# GeoFarmDB - Useful Database Commands

## 🔌 **CONNECT TO DATABASE**

### Using SQL*Plus
```bash
# Connect as GEOFARM user
sqlplus GEOFARM/GeoFarm123@localhost:1521/ORCLPDB

# Connect as SYS (admin)
sqlplus "SYS/oracle@localhost:1521/ORCLPDB AS SYSDBA"
```

### Using SQL Developer
```
Username: GEOFARM
Password: GeoFarm123
Hostname: localhost
Port: 1521
Service Name: ORCLPDB
```

---

## 📊 **QUICK DATA QUERIES**

### Count Records in All Tables
```sql
SELECT 'FARMER' AS table_name, COUNT(*) AS records FROM farmer
UNION ALL SELECT 'LAND_PARCEL', COUNT(*) FROM land_parcel
UNION ALL SELECT 'SOIL_PROFILE', COUNT(*) FROM soil_profile
UNION ALL SELECT 'WEATHER_DATA', COUNT(*) FROM weather_data
UNION ALL SELECT 'CROP', COUNT(*) FROM crop
UNION ALL SELECT 'CROP_SEASON', COUNT(*) FROM crop_season
UNION ALL SELECT 'MARKET', COUNT(*) FROM market
UNION ALL SELECT 'MARKET_PRICE', COUNT(*) FROM market_price
UNION ALL SELECT 'FARMER_SCHEME', COUNT(*) FROM farmer_scheme
UNION ALL SELECT 'RECOMMENDATION', COUNT(*) FROM recommendation
UNION ALL SELECT 'DISASTER', COUNT(*) FROM disaster
UNION ALL SELECT 'REPORT', COUNT(*) FROM report
ORDER BY table_name;
```

### View All Farmers
```sql
SELECT farmer_id, name, phone, email, created_at 
FROM farmer 
ORDER BY farmer_id;
```

### View All Parcels with Farmer Names
```sql
SELECT p.parcel_id, f.name AS farmer_name, p.area, p.village, p.district, p.state
FROM land_parcel p
JOIN farmer f ON p.farmer_id = f.farmer_id
ORDER BY p.parcel_id;
```

### View Crop Seasons with Crop Names
```sql
SELECT cs.crop_season_id, f.name AS farmer_name, c.crop_name, 
       cs.season, cs.year, cs.sowing_date, cs.harvest_date
FROM crop_season cs
JOIN land_parcel p ON cs.parcel_id = p.parcel_id
JOIN farmer f ON p.farmer_id = f.farmer_id
JOIN crop c ON cs.crop_id = c.crop_id
ORDER BY cs.crop_season_id;
```

### View Market Prices (Recent 20)
```sql
SELECT mp.price_id, m.market_name, c.crop_name, 
       mp.price_date, mp.modal_price, mp.minimum_price, mp.maximum_price
FROM market_price mp
JOIN market m ON mp.market_id = m.market_id
JOIN crop c ON mp.crop_id = c.crop_id
ORDER BY mp.price_date DESC
FETCH FIRST 20 ROWS ONLY;
```

### View Farmer Schemes
```sql
SELECT f.name AS farmer_name, fs.scheme_name, fs.application_date, 
       fs.status, fs.benefit_amount
FROM farmer_scheme fs
JOIN farmer f ON fs.farmer_id = f.farmer_id
ORDER BY f.name, fs.application_date DESC;
```

---

## 🔍 **METADATA QUERIES**

### View All Tables
```sql
SELECT table_name, num_rows 
FROM user_tables 
ORDER BY table_name;
```

### View All Columns in a Table
```sql
SELECT column_name, data_type, data_length, nullable
FROM user_tab_columns
WHERE table_name = 'FARMER'
ORDER BY column_id;
```

### View All Foreign Keys
```sql
SELECT 
    uc.table_name AS child_table,
    ucc.column_name AS child_column,
    r_uc.table_name AS parent_table,
    r_ucc.column_name AS parent_column,
    uc.constraint_name
FROM user_constraints uc
JOIN user_cons_columns ucc ON uc.constraint_name = ucc.constraint_name
JOIN user_constraints r_uc ON uc.r_constraint_name = r_uc.constraint_name
JOIN user_cons_columns r_ucc ON r_uc.constraint_name = r_ucc.constraint_name
WHERE uc.constraint_type = 'R'
ORDER BY uc.table_name;
```

### View All Indexes
```sql
SELECT index_name, table_name, uniqueness
FROM user_indexes
WHERE index_name NOT LIKE 'SYS%'
ORDER BY table_name, index_name;
```

### View All Triggers
```sql
SELECT trigger_name, table_name, triggering_event, status
FROM user_triggers
ORDER BY table_name, trigger_name;
```

### View All Views
```sql
SELECT view_name, text_length
FROM user_views
ORDER BY view_name;
```

---

## 📈 **ANALYTICAL QUERIES**

### Dashboard Statistics
```sql
SELECT 
    (SELECT COUNT(*) FROM farmer) AS total_farmers,
    (SELECT COUNT(*) FROM land_parcel) AS total_parcels,
    (SELECT SUM(area) FROM land_parcel) AS total_area_hectares,
    (SELECT COUNT(*) FROM crop_season) AS total_crop_seasons,
    (SELECT COUNT(*) FROM market_price) AS total_price_records,
    (SELECT COUNT(*) FROM recommendation) AS total_recommendations
FROM dual;
```

### Farmer Summary
```sql
SELECT 
    f.farmer_id,
    f.name,
    COUNT(DISTINCT p.parcel_id) AS total_parcels,
    ROUND(SUM(p.area), 2) AS total_area_ha,
    COUNT(DISTINCT cs.crop_season_id) AS total_seasons,
    COUNT(DISTINCT r.recommendation_id) AS total_recommendations
FROM farmer f
LEFT JOIN land_parcel p ON f.farmer_id = p.farmer_id
LEFT JOIN crop_season cs ON p.parcel_id = cs.parcel_id
LEFT JOIN recommendation r ON p.parcel_id = r.parcel_id
GROUP BY f.farmer_id, f.name
ORDER BY total_area_ha DESC;
```

### Crop Season Performance
```sql
SELECT 
    c.crop_name,
    cs.season,
    COUNT(*) AS total_seasons,
    AVG(p.area) AS avg_area_ha
FROM crop_season cs
JOIN crop c ON cs.crop_id = c.crop_id
JOIN land_parcel p ON cs.parcel_id = p.parcel_id
GROUP BY c.crop_name, cs.season
ORDER BY c.crop_name, cs.season;
```

### Market Price Trends
```sql
SELECT 
    c.crop_name,
    ROUND(AVG(mp.modal_price), 2) AS avg_price,
    ROUND(MIN(mp.modal_price), 2) AS min_price,
    ROUND(MAX(mp.modal_price), 2) AS max_price,
    COUNT(*) AS price_records
FROM market_price mp
JOIN crop c ON mp.crop_id = c.crop_id
GROUP BY c.crop_name
ORDER BY avg_price DESC;
```

---

## 🛠️ **UTILITY COMMANDS**

### Check Database Status
```sql
SELECT status FROM v$instance;
```

### Check Current User
```sql
SELECT user FROM dual;
```

### Check Database Version
```sql
SELECT banner FROM v$version WHERE ROWNUM = 1;
```

### View Current Date/Time
```sql
SELECT SYSDATE FROM dual;
```

### Gather Statistics (for performance)
```sql
BEGIN
    DBMS_STATS.GATHER_SCHEMA_STATS('GEOFARM');
END;
/
```

### Analyze Table
```sql
ANALYZE TABLE farmer COMPUTE STATISTICS;
```

---

## 🔧 **DATA MANIPULATION**

### Insert New Farmer
```sql
INSERT INTO farmer (farmer_id, name, phone, email)
VALUES (seq_farmer.NEXTVAL, 'John Doe', '9876543210', 'john@example.com');
COMMIT;
```

### Update Farmer Phone
```sql
UPDATE farmer 
SET phone = '9999999999' 
WHERE farmer_id = 1;
COMMIT;
```

### Delete a Record (with cascade)
```sql
DELETE FROM farmer WHERE farmer_id = 999;
COMMIT;
```

### Rollback Changes
```sql
ROLLBACK;
```

---

## 📋 **VIEW DATA FROM VIEWS**

### Farmer Dashboard View
```sql
SELECT * FROM v_farmer_dashboard;
```

### Parcel Risk Analysis
```sql
SELECT * FROM v_parcel_risk_analysis;
```

### Crop Season Performance
```sql
SELECT * FROM v_crop_season_performance;
```

### Market Price Trends
```sql
SELECT * FROM v_market_price_trends;
```

---

## 🔐 **AUDIT QUERIES**

### View Farmer Audit Trail
```sql
SELECT audit_id, farmer_id, operation, old_name, new_name, 
       changed_by, changed_at
FROM farmer_audit
ORDER BY changed_at DESC;
```

### View Recent Changes
```sql
SELECT 'FARMER' AS table_name, operation, changed_at 
FROM farmer_audit
UNION ALL
SELECT 'PARCEL', operation, changed_at 
FROM parcel_audit
ORDER BY changed_at DESC
FETCH FIRST 20 ROWS ONLY;
```

---

## 🚀 **PERFORMANCE QUERIES**

### Check Table Sizes
```sql
SELECT 
    segment_name AS table_name,
    ROUND(bytes/1024/1024, 2) AS size_mb
FROM user_segments
WHERE segment_type = 'TABLE'
ORDER BY bytes DESC;
```

### Check Index Usage
```sql
SELECT 
    i.index_name,
    i.table_name,
    i.uniqueness,
    i.status
FROM user_indexes i
WHERE i.table_name IN ('FARMER', 'LAND_PARCEL', 'CROP_SEASON')
ORDER BY i.table_name, i.index_name;
```

---

## 📊 **EXPORT DATA**

### Export to CSV (SQL*Plus)
```sql
SET COLSEP ','
SET PAGESIZE 0
SET TRIMSPOOL ON
SET HEADSEP OFF
SET LINESIZE 1000
SPOOL farmers.csv
SELECT farmer_id, name, phone, email FROM farmer;
SPOOL OFF
```

---

## 🔄 **SEQUENCE OPERATIONS**

### Get Next Sequence Value
```sql
SELECT seq_farmer.NEXTVAL FROM dual;
```

### Get Current Sequence Value
```sql
SELECT seq_farmer.CURRVAL FROM dual;
```

### View All Sequences
```sql
SELECT sequence_name, min_value, max_value, increment_by
FROM user_sequences
ORDER BY sequence_name;
```

---

## 🎯 **QUICK COMMANDS**

### Show All Tables
```sql
SELECT table_name FROM user_tables ORDER BY table_name;
```

### Show Table Structure
```sql
DESCRIBE farmer;
```

### Count All Records
```sql
SELECT 
    (SELECT COUNT(*) FROM farmer) + 
    (SELECT COUNT(*) FROM land_parcel) +
    (SELECT COUNT(*) FROM crop_season) +
    (SELECT COUNT(*) FROM market_price)
    AS total_records
FROM dual;
```

---

## 🔌 **CONNECTION SHORTCUTS**

### Quick Connect
```bash
# Windows
sqlplus GEOFARM/GeoFarm123@localhost:1521/ORCLPDB

# Linux/Mac
sqlplus GEOFARM/GeoFarm123@localhost:1521/ORCLPDB
```

### Connect and Run Script
```bash
sqlplus GEOFARM/GeoFarm123@localhost:1521/ORCLPDB @query.sql
```

### Silent Mode
```bash
sqlplus -S GEOFARM/GeoFarm123@localhost:1521/ORCLPDB @query.sql
```

---

## 💡 **TIPS**

1. **Always COMMIT after INSERT/UPDATE/DELETE**
2. **Use ROLLBACK if you make a mistake**
3. **Use FETCH FIRST N ROWS ONLY for large results**
4. **Use EXPLAIN PLAN to check query performance**
5. **Gather statistics regularly for better performance**

---

**File Location:** `USEFUL_DATABASE_COMMANDS.md`  
**Database:** GeoFarmDB (GEOFARM schema)  
**Oracle Version:** 19c Enterprise Edition
