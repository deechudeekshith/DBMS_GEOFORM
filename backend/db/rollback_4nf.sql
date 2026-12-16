-- ============================================================================
-- GeoFarmDB - Rollback Script for 4NF Migration
-- Restores original constraint state safely without data loss
-- ============================================================================

WHENEVER SQLERROR CONTINUE

PROMPT === 1. Dropping View V_FARMER_SCHEMES_4NF ===
DROP VIEW v_farmer_schemes_4nf;

PROMPT === 2. Dropping Unique Constraints ===
ALTER TABLE farmer_scheme DROP CONSTRAINT uq_farmer_scheme;
ALTER TABLE market_price DROP CONSTRAINT uq_market_price;
ALTER TABLE soil_profile DROP CONSTRAINT uq_soil_sample;
ALTER TABLE weather_data DROP CONSTRAINT uq_weather_record;
ALTER TABLE crop_season DROP CONSTRAINT uq_crop_season;

PROMPT === 3. Dropping Foreign Key Column on FARMER_SCHEME ===
ALTER TABLE farmer_scheme DROP COLUMN scheme_id;

PROMPT === 4. Dropping SCHEME_CATALOG Table and Sequence ===
DROP TABLE scheme_catalog CASCADE CONSTRAINTS;
DROP SEQUENCE seq_scheme_catalog;

COMMIT;
PROMPT === Rollback Completed ===

