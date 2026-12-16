-- ============================================================================
-- GeoFarmDB - Oracle DDL for ORCLPDB / GEOFARM schema
-- 18 entities exactly as specified in the GeoFarm master specification.
-- Run: sqlplus GEOFARM/GeoFarm123@localhost:1521/ORCLPDB @db/schema.sql
-- ============================================================================
WHENEVER SQLERROR EXIT SQL.SQLCODE

PROMPT === Creating sequences (18) ===
CREATE SEQUENCE seq_farmer          START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE seq_land_parcel     START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE seq_soil_profile    START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE seq_weather_data    START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE seq_crop            START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE seq_crop_season     START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE seq_crop_yield      START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE seq_irrigation      START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE seq_pest_obs        START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE seq_disease_obs     START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE seq_input_usage     START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE seq_market          START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE seq_market_price    START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE seq_farmer_scheme   START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE seq_scheme_catalog  START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE seq_recommendation  START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE seq_disaster        START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE seq_report          START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE seq_crop_market_px  START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;

PROMPT === 1. FARMER ===
CREATE TABLE farmer (
    farmer_id   NUMBER         PRIMARY KEY,
    name        VARCHAR2(100)  NOT NULL,
    phone       VARCHAR2(20)   NOT NULL,
    email       VARCHAR2(150),
    created_at  DATE           DEFAULT SYSDATE
);

PROMPT === 2. LAND_PARCEL ===
CREATE TABLE land_parcel (
    parcel_id         NUMBER PRIMARY KEY,
    farmer_id         NUMBER NOT NULL
                        REFERENCES farmer(farmer_id) ON DELETE CASCADE,
    boundary_geometry SDO_GEOMETRY,
    area              NUMBER(12,4),              -- hectares, derived from polygon
    latitude          NUMBER(10,7),              -- centroid
    longitude         NUMBER(10,7),              -- centroid
    elevation         NUMBER(10,2),              -- metres, NULL if unavailable
    village           VARCHAR2(120),
    district          VARCHAR2(120),
    state             VARCHAR2(120),
    country           VARCHAR2(120),
    location_name     VARCHAR2(255),
    perimeter_km      NUMBER(10,4),
    location_source   VARCHAR2(40) DEFAULT 'NOT_AVAILABLE',
    elevation_source  VARCHAR2(40) DEFAULT 'NOT_AVAILABLE',
    created_at        DATE DEFAULT SYSDATE
);

PROMPT === 3. SOIL_PROFILE ===
CREATE TABLE soil_profile (
    soil_profile_id NUMBER PRIMARY KEY,
    parcel_id       NUMBER NOT NULL
                        REFERENCES land_parcel(parcel_id) ON DELETE CASCADE,
    sample_date     DATE   NOT NULL,
    soil_type       VARCHAR2(80),
    ph              NUMBER(5,2),
    organic_carbon  NUMBER(8,3),
    nitrogen        NUMBER(8,3),
    phosphorus      NUMBER(8,3),
    potassium       NUMBER(8,3),
    moisture        NUMBER(8,3),
    source          VARCHAR2(40)  DEFAULT 'NOT_AVAILABLE',
    retrieved_at    DATE          DEFAULT SYSDATE,
    is_estimated    NUMBER(1)     DEFAULT 1,
    confidence      NUMBER(4,3),
    unit_note       VARCHAR2(255),
    CONSTRAINT uq_soil_sample UNIQUE (parcel_id, sample_date)
);

PROMPT === 4. WEATHER_DATA ===
CREATE TABLE weather_data (
    weather_id   NUMBER PRIMARY KEY,
    parcel_id    NUMBER NOT NULL
                     REFERENCES land_parcel(parcel_id) ON DELETE CASCADE,
    record_date  DATE   NOT NULL,
    data_type    VARCHAR2(20) NOT NULL,         -- CURRENT | FORECAST | HISTORICAL
    temperature  NUMBER(6,2),
    rainfall     NUMBER(8,2),
    humidity     NUMBER(5,2),
    wind_speed   NUMBER(6,2),
    source       VARCHAR2(40)  DEFAULT 'NOT_AVAILABLE',
    confidence   NUMBER(4,3),
    retrieved_at DATE DEFAULT SYSDATE,
    CONSTRAINT uq_weather_record UNIQUE (parcel_id, record_date, data_type)
);

PROMPT === 5. CROP (master/reference) ===
CREATE TABLE crop (
    crop_id                     NUMBER PRIMARY KEY,
    crop_name                   VARCHAR2(80) NOT NULL UNIQUE,
    crop_type                   VARCHAR2(40),   -- e.g. Kharif / Rabi / Whole Year
    scientific_name             VARCHAR2(100),
    growing_duration            NUMBER(5),      -- days
    water_requirement           NUMBER(7),      -- mm per season
    temperature_requirement     VARCHAR2(60),   -- human readable range
    suitable_soil_type          VARCHAR2(120),
    min_ph                      NUMBER(4,2),
    max_ph                      NUMBER(4,2),
    rainfall_requirement        NUMBER(7),      -- mm per season
    temperature_req_suitability VARCHAR2(120),
    suitability_score           NUMBER(5,2),    -- reference baseline 0-100
    min_temp_c                  NUMBER(5,2),    -- numeric bounds used by engine
    max_temp_c                  NUMBER(5,2),
    min_rainfall_mm             NUMBER(7),
    max_rainfall_mm             NUMBER(7),
    data_source                 VARCHAR2(40) DEFAULT 'AGRICULTURAL_DATASET'
);

PROMPT === 6. CROP_SEASON ===
CREATE TABLE crop_season (
    crop_season_id NUMBER PRIMARY KEY,
    parcel_id      NUMBER NOT NULL
                       REFERENCES land_parcel(parcel_id) ON DELETE CASCADE,
    crop_id        NUMBER NOT NULL
                       REFERENCES crop(crop_id),
    season         VARCHAR2(20) NOT NULL,       -- Kharif | Rabi | Summer
    year           NUMBER(4)   NOT NULL,
    sowing_date    DATE,
    harvest_date   DATE,
    CONSTRAINT uq_crop_season UNIQUE (parcel_id, crop_id, season, year)
);

PROMPT === 7. CROP_YIELD ===
CREATE TABLE crop_yield (
    yield_id        NUMBER PRIMARY KEY,
    crop_season_id  NUMBER NOT NULL
                        REFERENCES crop_season(crop_season_id) ON DELETE CASCADE,
    quantity        NUMBER(12,3),
    unit            VARCHAR2(30),
    quality_grade   VARCHAR2(30),
    record_date     DATE DEFAULT SYSDATE,
    yield_type      VARCHAR2(20) DEFAULT 'ACTUAL',  -- ACTUAL | PREDICTED (never mixed)
    source          VARCHAR2(40) DEFAULT 'USER_ENTERED'
);

PROMPT === 8. IRRIGATION ===
CREATE TABLE irrigation (
    irrigation_id     NUMBER PRIMARY KEY,
    parcel_id         NUMBER NOT NULL
                          REFERENCES land_parcel(parcel_id) ON DELETE CASCADE,
    source_type       VARCHAR2(30),   -- Well|River|Reservoir|Borewell|Rainfed|Other
    source_availability VARCHAR2(30),
    source_capacity   NUMBER(12,2),
    water_quality     VARCHAR2(30),
    method            VARCHAR2(30),   -- Drip|Sprinkler|Flood|Furrow
    irrigation_date   DATE,
    duration          NUMBER(10,2),
    water_used        NUMBER(12,2),
    data_source       VARCHAR2(40) DEFAULT 'USER_ENTERED'
);

PROMPT === 9. PEST_OBSERVATION ===
CREATE TABLE pest_observation (
    observation_id   NUMBER PRIMARY KEY,
    parcel_id        NUMBER NOT NULL
                         REFERENCES land_parcel(parcel_id) ON DELETE CASCADE,
    pest_name        VARCHAR2(100),
    pest_type        VARCHAR2(30),    -- Insect|Fungus|Virus|Bacteria
    pest_description VARCHAR2(1000),
    observation_date DATE DEFAULT SYSDATE,
    severity         VARCHAR2(20),
    affected_area    NUMBER(12,4),
    observation_status VARCHAR2(20) DEFAULT 'OBSERVED' -- OBSERVED|PREDICTED|REGIONAL_RISK
);

PROMPT === 10. DISEASE_OBSERVATION ===
CREATE TABLE disease_observation (
    observation_id   NUMBER PRIMARY KEY,
    parcel_id        NUMBER NOT NULL
                         REFERENCES land_parcel(parcel_id) ON DELETE CASCADE,
    disease_name     VARCHAR2(100),
    symptoms         VARCHAR2(1000),
    disease_description VARCHAR2(1000),
    observation_date DATE DEFAULT SYSDATE,
    severity         VARCHAR2(20),
    affected_area    NUMBER(12,4),
    observation_status VARCHAR2(20) DEFAULT 'OBSERVED' -- OBSERVED|PREDICTED|REGIONAL_RISK
);

PROMPT === 11. INPUT_USAGE ===
CREATE TABLE input_usage (
    usage_id        NUMBER PRIMARY KEY,
    parcel_id       NUMBER NOT NULL
                        REFERENCES land_parcel(parcel_id) ON DELETE CASCADE,
    crop_season_id  NUMBER
                        REFERENCES crop_season(crop_season_id) ON DELETE CASCADE,
    input_name      VARCHAR2(120),
    input_type      VARCHAR2(40),     -- Seed|Fertilizer|Pesticide|Other
    unit            VARCHAR2(30),
    quantity        NUMBER(12,3),
    usage_date      DATE DEFAULT SYSDATE,
    cost            NUMBER(12,2),
    data_source     VARCHAR2(40) DEFAULT 'USER_ENTERED'
);

PROMPT === 12. MARKET ===
CREATE TABLE market (
    market_id    NUMBER PRIMARY KEY,
    parcel_id    NUMBER NOT NULL
                     REFERENCES land_parcel(parcel_id) ON DELETE CASCADE,
    market_name  VARCHAR2(150) NOT NULL,
    latitude     NUMBER(10,7),
    longitude    NUMBER(10,7),
    district     VARCHAR2(120),
    state        VARCHAR2(120),
    distance_km  NUMBER(10,3),
    travel_time  NUMBER(10,2),        -- minutes; NULL when no routing source
    distance_source VARCHAR2(40) DEFAULT 'NOT_AVAILABLE',
    place_source VARCHAR2(40) DEFAULT 'NOT_AVAILABLE'
);

PROMPT === 13. MARKET_PRICE ===
CREATE TABLE market_price (
    price_id      NUMBER PRIMARY KEY,
    market_id     NUMBER NOT NULL
                      REFERENCES market(market_id) ON DELETE CASCADE,
    crop_id       NUMBER NOT NULL
                      REFERENCES crop(crop_id),
    price_date    DATE NOT NULL,
    minimum_price NUMBER(12,2),
    maximum_price NUMBER(12,2),
    modal_price   NUMBER(12,2),
    source        VARCHAR2(40) DEFAULT 'NOT_AVAILABLE',
    CONSTRAINT uq_market_price UNIQUE (market_id, crop_id, price_date)
);

PROMPT === 14a. SCHEME_CATALOG (Master Government Scheme Reference - 4NF) ===
CREATE TABLE scheme_catalog (
    scheme_id          NUMBER PRIMARY KEY,
    scheme_name        VARCHAR2(150) NOT NULL UNIQUE,
    scheme_description VARCHAR2(2000),
    eligibility        VARCHAR2(250),
    benefit            VARCHAR2(500),
    benefit_amount     NUMBER(12,2),
    active_status      VARCHAR2(20) DEFAULT 'ACTIVE',
    source             VARCHAR2(60) DEFAULT 'OFFICIAL_GOVERNMENT_SOURCE',
    created_at         DATE DEFAULT SYSDATE
);

PROMPT === 14b. FARMER_SCHEME ===
CREATE TABLE farmer_scheme (
    farmer_scheme_id NUMBER PRIMARY KEY,
    farmer_id        NUMBER NOT NULL
                         REFERENCES farmer(farmer_id) ON DELETE CASCADE,
    scheme_id        NUMBER
                         REFERENCES scheme_catalog(scheme_id) ON DELETE CASCADE,
    scheme_name      VARCHAR2(150) NOT NULL,
    scheme_description VARCHAR2(2000),
    eligibility      VARCHAR2(250),  -- AVAILABLE vs ELIGIBILITY CONFIRMED wording
    benefit          VARCHAR2(500),
    application_date DATE,
    status           VARCHAR2(30) DEFAULT 'AVAILABLE',
    benefit_amount   NUMBER(12,2),
    active_status    VARCHAR2(20) DEFAULT 'ACTIVE',
    source           VARCHAR2(40) DEFAULT 'OFFICIAL_GOVERNMENT_SOURCE',
    CONSTRAINT uq_farmer_scheme UNIQUE (farmer_id, scheme_id)
);

PROMPT === 15. RECOMMENDATION ===
CREATE TABLE recommendation (
    recommendation_id   NUMBER PRIMARY KEY,
    parcel_id           NUMBER NOT NULL
                            REFERENCES land_parcel(parcel_id) ON DELETE CASCADE,
    recommendation_type VARCHAR2(50) NOT NULL,  -- CROP_RECOMMENDATION | ...
    recommendation_date DATE DEFAULT SYSDATE,
    recommendation_text VARCHAR2(4000),
    confidence_score    NUMBER(6,3),
    factors             CLOB,                  -- JSON of actual factors used
    is_implemented      NUMBER(1) DEFAULT 0,
    feedback            VARCHAR2(2000),
    feedback_date       DATE
);

PROMPT === 16. DISASTER ===
CREATE TABLE disaster (
    disaster_id        NUMBER PRIMARY KEY,
    parcel_id          NUMBER NOT NULL
                           REFERENCES land_parcel(parcel_id) ON DELETE CASCADE,
    disaster_name      VARCHAR2(120),
    disaster_category  VARCHAR2(40),   -- Flood|Drought|Cyclone|Extreme Weather|Other
    disaster_severity  VARCHAR2(20),
    prediction_date    DATE,
    expected_date      DATE,
    probability        NUMBER(5,2),
    risk_level         VARCHAR2(20),
    event_date         DATE,
    affected_area      NUMBER(12,4),
    damage_description VARCHAR2(1000),
    warning_message    VARCHAR2(1000),
    event_status       VARCHAR2(20) DEFAULT 'PREDICTED_RISK' -- PREDICTED_RISK|ACTUAL_EVENT
);

PROMPT === 17. REPORT ===
CREATE TABLE report (
    report_id      NUMBER PRIMARY KEY,
    farmer_id      NUMBER NOT NULL
                       REFERENCES farmer(farmer_id) ON DELETE CASCADE,
    parcel_id      NUMBER NOT NULL
                       REFERENCES land_parcel(parcel_id) ON DELETE CASCADE,
    report_type    VARCHAR2(60) NOT NULL,  -- INITIAL_FARM_ASSESSMENT
    generated_date DATE DEFAULT SYSDATE,
    report_data    CLOB                    -- structured JSON snapshot
);

PROMPT === 18. CROP_MARKET_PRICE ===
CREATE TABLE crop_market_price (
    crop_market_id NUMBER PRIMARY KEY,
    crop_id        NUMBER NOT NULL
                       REFERENCES crop(crop_id),
    market_id      NUMBER NOT NULL
                       REFERENCES market(market_id) ON DELETE CASCADE,
    price_date     DATE NOT NULL,
    price          NUMBER(12,2),
    quality_grade  VARCHAR2(40),
    source         VARCHAR2(40) DEFAULT 'NOT_AVAILABLE',
    CONSTRAINT uq_crop_mkt UNIQUE (crop_id, market_id, price_date)
);

PROMPT === Spatial metadata + index for LAND_PARCEL boundary ===
INSERT INTO user_sdo_geom_metadata (table_name, column_name, diminfo, srid)
VALUES ('LAND_PARCEL', 'BOUNDARY_GEOMETRY',
       SDO_DIM_ARRAY(
           SDO_DIM_ELEMENT('LONGITUDE', -180, 180, 0.00000005),
           SDO_DIM_ELEMENT('LATITUDE', -90, 90, 0.00000005)),
       4326);
COMMIT;

CREATE INDEX idx_land_parcel_geom
    ON land_parcel(boundary_geometry)
    INDEXTYPE IS MDSYS.SPATIAL_INDEX_V2;

PROMPT === Useful indexes ===
CREATE INDEX idx_parcel_farmer   ON land_parcel(farmer_id);
CREATE INDEX idx_soil_parcel     ON soil_profile(parcel_id);
CREATE INDEX idx_weather_parcel  ON weather_data(parcel_id);
CREATE INDEX idx_season_parcel   ON crop_season(parcel_id);
CREATE INDEX idx_season_crop     ON crop_season(crop_id);
CREATE INDEX idx_irrig_parcel    ON irrigation(parcel_id);
CREATE INDEX idx_pest_parcel     ON pest_observation(parcel_id);
CREATE INDEX idx_disease_parcel  ON disease_observation(parcel_id);
CREATE INDEX idx_input_parcel    ON input_usage(parcel_id);
CREATE INDEX idx_market_parcel   ON market(parcel_id);
CREATE INDEX idx_mprice_market   ON market_price(market_id);
CREATE INDEX idx_mprice_crop     ON market_price(crop_id);
CREATE INDEX idx_scheme_farmer   ON farmer_scheme(farmer_id);
CREATE INDEX idx_rec_parcel      ON recommendation(parcel_id);
CREATE INDEX idx_disaster_parcel ON disaster(parcel_id);
CREATE INDEX idx_report_farmer   ON report(farmer_id);
CREATE INDEX idx_cmp_crop        ON crop_market_price(crop_id);
CREATE INDEX idx_cmp_market      ON crop_market_price(market_id);

PROMPT === GeoFarm schema created successfully ===
EXIT
