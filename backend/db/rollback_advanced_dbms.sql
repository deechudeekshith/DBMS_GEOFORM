-- ============================================================================
-- GeoFarm Advanced DBMS Rollback Script
-- Removes all objects created by advanced_dbms_implementation.sql
-- Use this to cleanly uninstall the advanced DBMS features
-- ============================================================================

PROMPT
PROMPT ============================================================================
PROMPT ROLLING BACK ADVANCED DBMS IMPLEMENTATION
PROMPT ============================================================================
PROMPT

-- Drop materialized view
PROMPT Dropping materialized view...
DROP MATERIALIZED VIEW mv_daily_farm_statistics;

-- Drop views
PROMPT Dropping views...
DROP VIEW v_market_price_trends;
DROP VIEW v_soil_quality_summary;
DROP VIEW v_crop_season_performance;
DROP VIEW v_parcel_risk_analysis;
DROP VIEW v_farmer_dashboard;

-- Drop package
PROMPT Dropping package...
DROP PACKAGE pkg_farmer_management;

-- Drop functions
PROMPT Dropping functions...
DROP FUNCTION fn_get_parcel_risk_level;
DROP FUNCTION fn_count_active_recommendations;
DROP FUNCTION fn_get_crop_suitability;
DROP FUNCTION fn_get_farmer_total_area;

-- Drop procedures
PROMPT Dropping procedures...
DROP PROCEDURE sp_update_parcel_elevations;
DROP PROCEDURE sp_get_farmers_ref_cursor;
DROP PROCEDURE sp_get_parcels_by_district;
DROP PROCEDURE sp_register_farmer_safe;
DROP PROCEDURE sp_get_farmer_summary;

-- Drop triggers
PROMPT Dropping triggers...
DROP TRIGGER trg_farmer_bulk_operation;
DROP TRIGGER trg_farmer_after_delete;
DROP TRIGGER trg_recommendation_after_update;
DROP TRIGGER trg_parcel_after_update;
DROP TRIGGER trg_farmer_after_update;
DROP TRIGGER trg_parcel_prevent_geometry_change;
DROP TRIGGER trg_farmer_after_insert;
DROP TRIGGER trg_farmer_validate_phone;

-- Drop indexes
PROMPT Dropping custom indexes...
DROP INDEX idx_disaster_status_level;
DROP INDEX idx_mprice_date;
DROP INDEX idx_weather_parcel_date;
DROP INDEX idx_soil_parcel_date;
DROP INDEX idx_season_dates;
DROP INDEX idx_rec_parcel_impl;
DROP INDEX idx_parcel_farmer_area;

-- Drop audit tables and sequences
PROMPT Dropping audit infrastructure...
DROP TABLE plsql_error_log;
DROP SEQUENCE seq_error_log;

DROP TABLE recommendation_audit;
DROP SEQUENCE seq_recommendation_audit;

DROP TABLE parcel_audit;
DROP SEQUENCE seq_parcel_audit;

DROP TABLE farmer_audit;
DROP SEQUENCE seq_farmer_audit;

COMMIT;

PROMPT
PROMPT ============================================================================
PROMPT ROLLBACK COMPLETE
PROMPT ============================================================================
PROMPT All advanced DBMS objects have been removed.
PROMPT The base schema and data remain intact.
PROMPT ============================================================================

EXIT
