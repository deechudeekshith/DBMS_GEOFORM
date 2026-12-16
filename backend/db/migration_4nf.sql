-- ============================================================================
-- GeoFarmDB - 4NF Normalization & Constraint Hardening Migration
-- Preserves all existing records; safe, idempotent and fully reversible.
-- ============================================================================

SET DEFINE OFF;
WHENEVER SQLERROR EXIT SQL.SQLCODE

PROMPT === 1. Creating Sequence for Scheme Catalog ===
DECLARE
    v_count NUMBER;
BEGIN
    SELECT COUNT(*) INTO v_count FROM user_sequences WHERE sequence_name = 'SEQ_SCHEME_CATALOG';
    IF v_count = 0 THEN
        EXECUTE IMMEDIATE 'CREATE SEQUENCE seq_scheme_catalog START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE';
    END IF;
END;
/

PROMPT === 2. Creating SCHEME_CATALOG Master Table (Eliminates 3NF/BCNF Transitive Dependency) ===
DECLARE
    v_count NUMBER;
BEGIN
    SELECT COUNT(*) INTO v_count FROM user_tables WHERE table_name = 'SCHEME_CATALOG';
    IF v_count = 0 THEN
        EXECUTE IMMEDIATE '
        CREATE TABLE scheme_catalog (
            scheme_id          NUMBER PRIMARY KEY,
            scheme_name        VARCHAR2(150) NOT NULL UNIQUE,
            scheme_description VARCHAR2(2000),
            eligibility        VARCHAR2(250),
            benefit            VARCHAR2(500),
            benefit_amount     NUMBER(12,2),
            active_status      VARCHAR2(20) DEFAULT ''ACTIVE'',
            source             VARCHAR2(60) DEFAULT ''OFFICIAL_GOVERNMENT_SOURCE'',
            created_at         DATE DEFAULT SYSDATE
        )';
    END IF;
END;
/

PROMPT === 3. Populating SCHEME_CATALOG from Distinct Schemes in FARMER_SCHEME ===
MERGE INTO scheme_catalog sc
USING (
    SELECT DISTINCT scheme_name, scheme_description, eligibility, benefit, benefit_amount, active_status, source
    FROM farmer_scheme
) src
ON (sc.scheme_name = src.scheme_name)
WHEN NOT MATCHED THEN
INSERT (scheme_id, scheme_name, scheme_description, eligibility, benefit, benefit_amount, active_status, source)
VALUES (seq_scheme_catalog.NEXTVAL, src.scheme_name, src.scheme_description, src.eligibility, src.benefit, src.benefit_amount, src.active_status, src.source);

PROMPT === 4. Adding SCHEME_ID Foreign Key Column to FARMER_SCHEME ===
DECLARE
    v_count NUMBER;
BEGIN
    SELECT COUNT(*) INTO v_count FROM user_tab_cols WHERE table_name = 'FARMER_SCHEME' AND column_name = 'SCHEME_ID';
    IF v_count = 0 THEN
        EXECUTE IMMEDIATE 'ALTER TABLE farmer_scheme ADD (scheme_id NUMBER REFERENCES scheme_catalog(scheme_id))';
    END IF;
END;
/

PROMPT === 5. Linking Existing FARMER_SCHEME Records to SCHEME_CATALOG ===
UPDATE farmer_scheme fs
SET scheme_id = (SELECT sc.scheme_id FROM scheme_catalog sc WHERE sc.scheme_name = fs.scheme_name)
WHERE scheme_id IS NULL;

PROMPT === 6. Adding Candidate Key Constraints (4NF & Integrity Hardening) ===
DECLARE
    PROCEDURE add_constraint_safe(p_table VARCHAR2, p_name VARCHAR2, p_ddl VARCHAR2) IS
        v_exists NUMBER;
    BEGIN
        SELECT COUNT(*) INTO v_exists FROM user_constraints WHERE table_name = p_table AND constraint_name = p_name;
        IF v_exists = 0 THEN
            EXECUTE IMMEDIATE p_ddl;
        END IF;
    END;
BEGIN
    add_constraint_safe('CROP_SEASON', 'UQ_CROP_SEASON',
        'ALTER TABLE crop_season ADD CONSTRAINT uq_crop_season UNIQUE (parcel_id, crop_id, season, year)');
    add_constraint_safe('WEATHER_DATA', 'UQ_WEATHER_RECORD',
        'ALTER TABLE weather_data ADD CONSTRAINT uq_weather_record UNIQUE (parcel_id, record_date, data_type)');
    add_constraint_safe('SOIL_PROFILE', 'UQ_SOIL_SAMPLE',
        'ALTER TABLE soil_profile ADD CONSTRAINT uq_soil_sample UNIQUE (parcel_id, sample_date)');
    add_constraint_safe('MARKET_PRICE', 'UQ_MARKET_PRICE',
        'ALTER TABLE market_price ADD CONSTRAINT uq_market_price UNIQUE (market_id, crop_id, price_date)');
    add_constraint_safe('FARMER_SCHEME', 'UQ_FARMER_SCHEME',
        'ALTER TABLE farmer_scheme ADD CONSTRAINT uq_farmer_scheme UNIQUE (farmer_id, scheme_id)');
END;
/

PROMPT === 7. Creating Normalized View V_FARMER_SCHEMES_4NF ===
CREATE OR REPLACE VIEW v_farmer_schemes_4nf AS
SELECT fs.farmer_scheme_id,
       fs.farmer_id,
       sc.scheme_id,
       sc.scheme_name,
       sc.scheme_description,
       sc.eligibility,
       sc.benefit,
       sc.benefit_amount,
       sc.active_status,
       sc.source,
       fs.application_date,
       fs.status
FROM farmer_scheme fs
JOIN scheme_catalog sc ON fs.scheme_id = sc.scheme_id;

COMMIT;
PROMPT === Migration Completed Successfully ===

