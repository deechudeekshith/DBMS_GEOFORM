# GeoFarmDB - Entity Relationship Diagram

## Complete ER Diagram (Mermaid Code)

Copy this code to any Mermaid editor (like mermaid.live) to generate the visual diagram.

```mermaid
erDiagram

    %% CORE RELATIONSHIPS
    FARMER ||--o{ LAND_PARCEL : "owns"
    FARMER ||--o{ REPORT : "generates"
    FARMER ||--o{ FARMER_SCHEME : "applies_for"
    
    LAND_PARCEL ||--o{ SOIL_PROFILE : "has"
    LAND_PARCEL ||--o{ WEATHER_DATA : "has"
    LAND_PARCEL ||--o{ CROP_SEASON : "cultivates"
    LAND_PARCEL ||--o{ IRRIGATION : "uses"
    LAND_PARCEL ||--o{ PEST_OBSERVATION : "observes"
    LAND_PARCEL ||--o{ DISEASE_OBSERVATION : "observes"
    LAND_PARCEL ||--o{ INPUT_USAGE : "uses"
    LAND_PARCEL ||--o{ MARKET : "serves"
    LAND_PARCEL ||--o{ RECOMMENDATION : "receives"
    LAND_PARCEL ||--o{ DISASTER : "faces"
    
    CROP ||--o{ CROP_SEASON : "in_season"
    CROP ||--o{ MARKET_PRICE : "priced_at"
    
    CROP_SEASON ||--o{ CROP_YIELD : "yields"
    CROP_SEASON ||--o{ INPUT_USAGE : "uses"
    
    MARKET ||--o{ MARKET_PRICE : "prices"
    
    SCHEME_CATALOG ||--o{ FARMER_SCHEME : "offered_to"
    
    %% TABLE STRUCTURES
    
    FARMER {
        NUMBER farmer_id PK
        VARCHAR2(100) name
        VARCHAR2(20) phone
        VARCHAR2(150) email
        DATE created_at
    }
    
    LAND_PARCEL {
        NUMBER parcel_id PK
        NUMBER farmer_id FK
        SDO_GEOMETRY boundary_geometry
        NUMBER area
        NUMBER latitude
        NUMBER longitude
        NUMBER elevation
        VARCHAR2 village
        VARCHAR2 district
        VARCHAR2 state
        VARCHAR2 country
        VARCHAR2 location_name
        NUMBER perimeter_km
        VARCHAR2 location_source
        VARCHAR2 elevation_source
        DATE created_at
    }
    
    CROP {
        NUMBER crop_id PK
        VARCHAR2 crop_name UK
        VARCHAR2 crop_type
        VARCHAR2 scientific_name
        NUMBER growing_duration
        NUMBER water_requirement
        VARCHAR2 temperature_requirement
        VARCHAR2 suitable_soil_type
        NUMBER min_ph
        NUMBER max_ph
        NUMBER rainfall_requirement
        VARCHAR2 temperature_req_suitability
        NUMBER suitability_score
        NUMBER min_temp_c
        NUMBER max_temp_c
        NUMBER min_rainfall_mm
        NUMBER max_rainfall_mm
        VARCHAR2 data_source
    }
    
    CROP_SEASON {
        NUMBER crop_season_id PK
        NUMBER parcel_id FK
        NUMBER crop_id FK
        VARCHAR2 season
        NUMBER year
        DATE sowing_date
        DATE harvest_date
    }
    
    MARKET {
        NUMBER market_id PK
        NUMBER parcel_id FK
        VARCHAR2 market_name
        NUMBER latitude
        NUMBER longitude
        VARCHAR2 district
        VARCHAR2 state
        NUMBER distance_km
        NUMBER travel_time
        VARCHAR2 distance_source
        VARCHAR2 place_source
    }
    
    MARKET_PRICE {
        NUMBER price_id PK
        NUMBER market_id FK
        NUMBER crop_id FK
        DATE price_date
        NUMBER minimum_price
        NUMBER maximum_price
        NUMBER modal_price
        VARCHAR2 source
    }
    
    SOIL_PROFILE {
        NUMBER soil_profile_id PK
        NUMBER parcel_id FK
        DATE sample_date
        VARCHAR2 soil_type
        NUMBER ph
        NUMBER organic_carbon
        NUMBER nitrogen
        NUMBER phosphorus
        NUMBER potassium
        NUMBER moisture
        VARCHAR2 source
        DATE retrieved_at
        NUMBER is_estimated
        NUMBER confidence
        VARCHAR2 unit_note
    }
    
    WEATHER_DATA {
        NUMBER weather_id PK
        NUMBER parcel_id FK
        DATE record_date
        VARCHAR2 data_type
        NUMBER temperature
        NUMBER rainfall
        NUMBER humidity
        NUMBER wind_speed
        VARCHAR2 source
        NUMBER confidence
        DATE retrieved_at
    }
    
    IRRIGATION {
        NUMBER irrigation_id PK
        NUMBER parcel_id FK
        VARCHAR2 source_type
        VARCHAR2 source_availability
        NUMBER source_capacity
        VARCHAR2 water_quality
        VARCHAR2 method
        DATE irrigation_date
        NUMBER duration
        NUMBER water_used
        VARCHAR2 data_source
    }
    
    PEST_OBSERVATION {
        NUMBER observation_id PK
        NUMBER parcel_id FK
        VARCHAR2 pest_name
        VARCHAR2 pest_type
        VARCHAR2 pest_description
        DATE observation_date
        VARCHAR2 severity
        NUMBER affected_area
        VARCHAR2 observation_status
    }
    
    DISEASE_OBSERVATION {
        NUMBER observation_id PK
        NUMBER parcel_id FK
        VARCHAR2 disease_name
        VARCHAR2 symptoms
        VARCHAR2 disease_description
        DATE observation_date
        VARCHAR2 severity
        NUMBER affected_area
        VARCHAR2 observation_status
    }
    
    INPUT_USAGE {
        NUMBER usage_id PK
        NUMBER parcel_id FK
        NUMBER crop_season_id FK
        VARCHAR2 input_name
        VARCHAR2 input_type
        VARCHAR2 unit
        NUMBER quantity
        DATE usage_date
        NUMBER cost
        VARCHAR2 data_source
    }
    
    RECOMMENDATION {
        NUMBER recommendation_id PK
        NUMBER parcel_id FK
        VARCHAR2 recommendation_type
        DATE recommendation_date
        VARCHAR2 recommendation_text
        NUMBER confidence_score
        CLOB factors
        NUMBER is_implemented
        VARCHAR2 feedback
        DATE feedback_date
    }
    
    DISASTER {
        NUMBER disaster_id PK
        NUMBER parcel_id FK
        VARCHAR2 disaster_name
        VARCHAR2 disaster_category
        VARCHAR2 disaster_severity
        DATE prediction_date
        DATE expected_date
        NUMBER probability
        VARCHAR2 risk_level
        DATE event_date
        NUMBER affected_area
        VARCHAR2 damage_description
        VARCHAR2 warning_message
        VARCHAR2 event_status
    }
    
    REPORT {
        NUMBER report_id PK
        NUMBER farmer_id FK
        NUMBER parcel_id FK
        VARCHAR2 report_type
        DATE generated_date
        CLOB report_data
    }
    
    SCHEME_CATALOG {
        NUMBER scheme_id PK
        VARCHAR2 scheme_name UK
        VARCHAR2 scheme_description
        VARCHAR2 eligibility
        VARCHAR2 benefit
        NUMBER benefit_amount
        VARCHAR2 active_status
        VARCHAR2 source
        DATE created_at
    }
    
    FARMER_SCHEME {
        NUMBER farmer_scheme_id PK
        NUMBER farmer_id FK
        NUMBER scheme_id FK
        VARCHAR2 scheme_name
        VARCHAR2 scheme_description
        VARCHAR2 eligibility
        VARCHAR2 benefit
        DATE application_date
        VARCHAR2 status
        NUMBER benefit_amount
        VARCHAR2 active_status
        VARCHAR2 source
    }
    
    CROP_YIELD {
        NUMBER yield_id PK
        NUMBER crop_season_id FK
        NUMBER quantity
        VARCHAR2 unit
        VARCHAR2 quality_grade
        DATE record_date
        VARCHAR2 yield_type
        VARCHAR2 source
    }
```

## How to Generate the Image:

1. **Online (Recommended):**
   - Go to: https://mermaid.live/
   - Copy the code above
   - Paste it in the editor
   - Click "Download PNG" or "Download SVG"

2. **Using VS Code:**
   - Install extension: "Markdown Preview Mermaid Support"
   - Open this file in VS Code
   - Right-click and select "Preview"
   - Right-click the diagram and "Save Image As"

3. **Using Command Line:**
   ```bash
   npm install -g @mermaid-js/mermaid-cli
   mmdc -i ER_DIAGRAM.md -o ER_DIAGRAM.png
   ```

## ER Diagram Statistics

- **Total Entities:** 17
- **Total Relationships:** 22
- **Primary Keys:** 23
- **Foreign Keys:** 22
- **Cardinality:** All One-to-Many (1:N)

## Legend

- **PK** = Primary Key
- **FK** = Foreign Key
- **UK** = Unique Key
- **||--o{** = One-to-Many relationship
- **||--||** = One-to-One relationship
- **}o--o{** = Many-to-Many relationship

---

**File Location:** `backend/docs/ER_DIAGRAM.md`
