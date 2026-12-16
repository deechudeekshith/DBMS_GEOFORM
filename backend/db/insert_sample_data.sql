-- Insert Sample Data for GeoFarm Database
-- This will populate the database with test data so all pages show information

-- Insert Sample Farmers
INSERT INTO farmer (farmer_id, name, phone, email, created_at) 
VALUES (seq_farmer.NEXTVAL, 'Rajesh Kumar', '9876543210', 'rajesh@example.com', SYSDATE);

INSERT INTO farmer (farmer_id, name, phone, email, created_at) 
VALUES (seq_farmer.NEXTVAL, 'Priya Sharma', '9876543211', 'priya@example.com', SYSDATE);

INSERT INTO farmer (farmer_id, name, phone, email, created_at) 
VALUES (seq_farmer.NEXTVAL, 'Amit Patel', '9876543212', 'amit@example.com', SYSDATE);

-- Insert Sample Land Parcels
INSERT INTO land_parcel (parcel_id, farmer_id, area, latitude, longitude, elevation, village, district, state, country, location_name, perimeter_km, created_at)
VALUES (seq_land_parcel.NEXTVAL, 1, 2.5, 28.6139, 77.2090, 216, 'Khadar', 'New Delhi', 'Delhi', 'India', 'Delhi NCR', 0.65, SYSDATE);

INSERT INTO land_parcel (parcel_id, farmer_id, area, latitude, longitude, elevation, village, district, state, country, location_name, perimeter_km, created_at)
VALUES (seq_land_parcel.NEXTVAL, 2, 5.0, 23.0225, 72.5714, 53, 'Naroda', 'Ahmedabad', 'Gujarat', 'India', 'Ahmedabad Rural', 0.95, SYSDATE);

INSERT INTO land_parcel (parcel_id, farmer_id, area, latitude, longitude, elevation, village, district, state, country, location_name, perimeter_km, created_at)
VALUES (seq_land_parcel.NEXTVAL, 3, 3.8, 19.0760, 72.8777, 14, 'Goregaon', 'Mumbai', 'Maharashtra', 'India', 'Mumbai Suburban', 0.82, SYSDATE);

-- Insert Sample Soil Profiles
INSERT INTO soil_profile (soil_profile_id, parcel_id, soil_type, ph, organic_carbon, nitrogen, phosphorus, potassium, moisture, source, sample_date)
VALUES (seq_soil_profile.NEXTVAL, 1, 'LOAM', 6.5, 12.5, 250, 45, 180, 22, 'SoilGrids', SYSDATE - 10);

INSERT INTO soil_profile (soil_profile_id, parcel_id, soil_type, ph, organic_carbon, nitrogen, phosphorus, potassium, moisture, source, sample_date)
VALUES (seq_soil_profile.NEXTVAL, 2, 'CLAY', 7.2, 18.3, 320, 52, 210, 28, 'SoilGrids', SYSDATE - 15);

INSERT INTO soil_profile (soil_profile_id, parcel_id, soil_type, ph, organic_carbon, nitrogen, phosphorus, potassium, moisture, source, sample_date)
VALUES (seq_soil_profile.NEXTVAL, 3, 'SANDY_LOAM', 6.8, 10.2, 180, 38, 150, 18, 'SoilGrids', SYSDATE - 8);

-- Insert Sample Weather Data
INSERT INTO weather_data (weather_id, parcel_id, data_type, temperature, rainfall, humidity, wind_speed, source, record_date)
VALUES (seq_weather_data.NEXTVAL, 1, 'CURRENT', 28.5, 0, 65, 12.5, 'Open-Meteo', SYSDATE);

INSERT INTO weather_data (weather_id, parcel_id, data_type, temperature, rainfall, humidity, wind_speed, source, record_date)
VALUES (seq_weather_data.NEXTVAL, 2, 'CURRENT', 32.8, 0, 45, 8.3, 'Open-Meteo', SYSDATE);

INSERT INTO weather_data (weather_id, parcel_id, data_type, temperature, rainfall, humidity, wind_speed, source, record_date)
VALUES (seq_weather_data.NEXTVAL, 3, 'CURRENT', 30.2, 2.5, 78, 15.8, 'Open-Meteo', SYSDATE);

INSERT INTO weather_data (weather_id, parcel_id, data_type, temperature, rainfall, humidity, wind_speed, source, record_date)
VALUES (seq_weather_data.NEXTVAL, 1, 'FORECAST', 29.0, 5.2, 70, 10.0, 'Open-Meteo', SYSDATE + 1);

INSERT INTO weather_data (weather_id, parcel_id, data_type, temperature, rainfall, humidity, wind_speed, source, record_date)
VALUES (seq_weather_data.NEXTVAL, 2, 'FORECAST', 33.5, 0, 42, 7.5, 'Open-Meteo', SYSDATE + 1);

-- Insert Sample Crop Seasons
INSERT INTO crop_season (crop_season_id, parcel_id, crop_id, season, year, sowing_date, harvest_date)
VALUES (seq_crop_season.NEXTVAL, 1, 1, 'Rabi', 2026, TO_DATE('2026-11-15', 'YYYY-MM-DD'), TO_DATE('2027-04-20', 'YYYY-MM-DD'));

INSERT INTO crop_season (crop_season_id, parcel_id, crop_id, season, year, sowing_date, harvest_date)
VALUES (seq_crop_season.NEXTVAL, 2, 2, 'Kharif', 2026, TO_DATE('2026-07-10', 'YYYY-MM-DD'), TO_DATE('2026-11-30', 'YYYY-MM-DD'));

INSERT INTO crop_season (crop_season_id, parcel_id, crop_id, season, year, sowing_date, harvest_date)
VALUES (seq_crop_season.NEXTVAL, 3, 5, 'Kharif', 2026, TO_DATE('2026-06-20', 'YYYY-MM-DD'), TO_DATE('2026-10-15', 'YYYY-MM-DD'));

-- Insert Sample Crop Yield
INSERT INTO crop_yield (crop_yield_id, parcel_id, crop_season_id, expected_yield, actual_yield, yield_unit, yield_date)
VALUES (seq_crop_yield.NEXTVAL, 1, 1, 4500, 4850, 'kg/ha', TO_DATE('2027-04-20', 'YYYY-MM-DD'));

INSERT INTO crop_yield (crop_yield_id, parcel_id, crop_season_id, expected_yield, actual_yield, yield_unit, yield_date)
VALUES (seq_crop_yield.NEXTVAL, 2, 2, 5200, 4980, 'kg/ha', TO_DATE('2026-11-30', 'YYYY-MM-DD'));

-- Insert Sample Irrigation
INSERT INTO irrigation (irrigation_id, parcel_id, irrigation_source, irrigation_method, water_consumption, irrigation_frequency, cost_per_session, installation_date)
VALUES (seq_irrigation.NEXTVAL, 1, 'BOREWELL', 'DRIP', 1500, 3, 250, TO_DATE('2025-05-10', 'YYYY-MM-DD'));

INSERT INTO irrigation (irrigation_id, parcel_id, irrigation_source, irrigation_method, water_consumption, irrigation_frequency, cost_per_session, installation_date)
VALUES (seq_irrigation.NEXTVAL, 2, 'WELL', 'SPRINKLER', 2500, 2, 400, TO_DATE('2024-08-15', 'YYYY-MM-DD'));

INSERT INTO irrigation (irrigation_id, parcel_id, irrigation_source, irrigation_method, water_consumption, irrigation_frequency, cost_per_session, installation_date)
VALUES (seq_irrigation.NEXTVAL, 3, 'RIVER', 'FLOOD', 3000, 4, 150, TO_DATE('2023-03-20', 'YYYY-MM-DD'));

-- Insert Sample Input Usage
INSERT INTO input_usage (input_usage_id, parcel_id, input_type, input_name, quantity_used, unit, cost_per_unit, total_cost, application_date, supplier)
VALUES (seq_input_usage.NEXTVAL, 1, 'FERTILIZER', 'NPK 20:20:20', 50, 'kg', 35, 1750, SYSDATE - 30, 'AgriSupply Co');

INSERT INTO input_usage (input_usage_id, parcel_id, input_type, input_name, quantity_used, unit, cost_per_unit, total_cost, application_date, supplier)
VALUES (seq_input_usage.NEXTVAL, 2, 'PESTICIDE', 'Chlorpyrifos', 2, 'liters', 450, 900, SYSDATE - 20, 'FarmCare Ltd');

INSERT INTO input_usage (input_usage_id, parcel_id, input_type, input_name, quantity_used, unit, cost_per_unit, total_cost, application_date, supplier)
VALUES (seq_input_usage.NEXTVAL, 3, 'SEED', 'Hybrid Cotton Seeds', 5, 'kg', 800, 4000, SYSDATE - 90, 'Seed Mart');

-- Insert Sample Pest Observations
INSERT INTO pest_observation (pest_obs_id, parcel_id, pest_name, severity_level, affected_area, control_method, observation_date, notes)
VALUES (seq_pest_obs.NEXTVAL, 1, 'Aphids', 'LOW', 5, 'Neem Oil Spray', SYSDATE - 5, 'Minor infestation on young leaves');

INSERT INTO pest_observation (pest_obs_id, parcel_id, pest_name, severity_level, affected_area, control_method, observation_date, notes)
VALUES (seq_pest_obs.NEXTVAL, 2, 'Bollworm', 'MEDIUM', 15, 'Chemical Pesticide', SYSDATE - 12, 'Affecting cotton bolls');

-- Insert Sample Disease Observations
INSERT INTO disease_observation (disease_obs_id, parcel_id, disease_name, severity_level, affected_area, treatment_method, observation_date, notes)
VALUES (seq_disease_obs.NEXTVAL, 1, 'Powdery Mildew', 'LOW', 8, 'Fungicide Application', SYSDATE - 7, 'White powdery spots on leaves');

INSERT INTO disease_observation (disease_obs_id, parcel_id, disease_name, severity_level, affected_area, treatment_method, observation_date, notes)
VALUES (seq_disease_obs.NEXTVAL, 3, 'Leaf Spot', 'MEDIUM', 20, 'Copper-based Fungicide', SYSDATE - 10, 'Brown spots spreading on lower leaves');

-- Insert Sample Markets
INSERT INTO market (market_id, parcel_id, market_name, district, state, distance_km, travel_time, latitude, longitude, distance_source)
VALUES (seq_market.NEXTVAL, 1, 'Azadpur Mandi', 'North Delhi', 'Delhi', 12.5, 25, 28.7041, 77.1025, 'Google Maps');

INSERT INTO market (market_id, parcel_id, market_name, district, state, distance_km, travel_time, latitude, longitude, distance_source)
VALUES (seq_market.NEXTVAL, 2, 'Jamalpur APMC Market', 'Ahmedabad', 'Gujarat', 8.3, 18, 23.0354, 72.6228, 'Google Maps');

INSERT INTO market (market_id, parcel_id, market_name, district, state, distance_km, travel_time, latitude, longitude, distance_source)
VALUES (seq_market.NEXTVAL, 3, 'Vashi APMC Market', 'Navi Mumbai', 'Maharashtra', 15.2, 35, 19.0638, 73.0047, 'Google Maps');

-- Insert Sample Market Prices
INSERT INTO market_price (market_price_id, market_id, crop_id, price_date, minimum_price, maximum_price, modal_price, price_unit, source)
VALUES (seq_market_price.NEXTVAL, 1, 1, SYSDATE, 2800, 3200, 3000, 'Rs/quintal', 'AGMARKNET');

INSERT INTO market_price (market_price_id, market_id, crop_id, price_date, minimum_price, maximum_price, modal_price, price_unit, source)
VALUES (seq_market_price.NEXTVAL, 2, 2, SYSDATE, 2200, 2600, 2400, 'Rs/quintal', 'AGMARKNET');

INSERT INTO market_price (market_price_id, market_id, crop_id, price_date, minimum_price, maximum_price, modal_price, price_unit, source)
VALUES (seq_market_price.NEXTVAL, 3, 5, SYSDATE, 6500, 7500, 7000, 'Rs/quintal', 'AGMARKNET');

-- Insert Sample Farmer Schemes
INSERT INTO farmer_scheme (farmer_scheme_id, farmer_id, scheme_name, scheme_type, eligibility, benefits, application_date, approval_status)
VALUES (seq_farmer_scheme.NEXTVAL, 1, 'PM-KISAN', 'SUBSIDY', 'Small & Marginal Farmers', '₹6000 per year in 3 installments', SYSDATE - 45, 'APPROVED');

INSERT INTO farmer_scheme (farmer_scheme_id, farmer_id, scheme_name, scheme_type, eligibility, benefits, application_date, approval_status)
VALUES (seq_farmer_scheme.NEXTVAL, 2, 'Crop Insurance Scheme', 'INSURANCE', 'All Farmers', 'Coverage against crop loss', SYSDATE - 30, 'APPROVED');

INSERT INTO farmer_scheme (farmer_scheme_id, farmer_id, scheme_name, scheme_type, eligibility, benefits, application_date, approval_status)
VALUES (seq_farmer_scheme.NEXTVAL, 3, 'Kisan Credit Card', 'LOAN', 'Active Farmers', 'Low interest agricultural loans', SYSDATE - 20, 'PENDING');

-- Insert Sample Recommendations
INSERT INTO recommendation (recommendation_id, parcel_id, recommendation_type, recommendation_text, confidence_score, recommendation_date, is_implemented, factors)
VALUES (seq_recommendation.NEXTVAL, 1, 'CROP_RECOMMENDATION', 'Recommended crop: Wheat (Triticum aestivum) with 85% suitability', 0.85, SYSDATE - 60, 'Y', '{"soil_ph":6.5,"temperature":28,"rainfall":650}');

INSERT INTO recommendation (recommendation_id, parcel_id, recommendation_type, recommendation_text, confidence_score, recommendation_date, is_implemented, factors)
VALUES (seq_recommendation.NEXTVAL, 2, 'CROP_RECOMMENDATION', 'Recommended crop: Rice (Oryza sativa) with 78% suitability', 0.78, SYSDATE - 90, 'Y', '{"soil_ph":7.2,"temperature":32,"rainfall":1200}');

INSERT INTO recommendation (recommendation_id, parcel_id, recommendation_type, recommendation_text, confidence_score, recommendation_date, is_implemented, factors)
VALUES (seq_recommendation.NEXTVAL, 3, 'IRRIGATION_RECOMMENDATION', 'Increase irrigation frequency during dry season', 0.72, SYSDATE - 15, 'N', '{"current_moisture":18,"optimal_moisture":25}');

-- Insert Sample Disaster Predictions
INSERT INTO disaster (disaster_id, parcel_id, disaster_name, disaster_category, risk_level, probability, warning_message, event_status, prediction_date)
VALUES (seq_disaster.NEXTVAL, 1, 'Drought Risk', 'WEATHER', 'MEDIUM', 45, 'Below-normal rainfall predicted. Consider drought-resistant crops.', 'PREDICTED', SYSDATE + 30);

INSERT INTO disaster (disaster_id, parcel_id, disaster_name, disaster_category, risk_level, probability, warning_message, event_status, prediction_date)
VALUES (seq_disaster.NEXTVAL, 2, 'Flood Risk', 'WEATHER', 'LOW', 25, 'Heavy rainfall possible in monsoon. Ensure proper drainage.', 'MONITORING', SYSDATE + 60);

INSERT INTO disaster (disaster_id, parcel_id, disaster_name, disaster_category, risk_level, probability, warning_message, event_status, prediction_date)
VALUES (seq_disaster.NEXTVAL, 3, 'Pest Outbreak', 'PEST', 'HIGH', 65, 'High risk of pest infestation. Apply preventive measures.', 'ACTIVE', SYSDATE);

COMMIT;

-- Display summary
SELECT 'Sample data inserted successfully!' AS status FROM DUAL;
SELECT 'Farmers: ' || COUNT(*) AS count FROM farmer;
SELECT 'Parcels: ' || COUNT(*) AS count FROM land_parcel;
SELECT 'Soil Profiles: ' || COUNT(*) AS count FROM soil_profile;
SELECT 'Weather Data: ' || COUNT(*) AS count FROM weather_data;
SELECT 'Crop Seasons: ' || COUNT(*) AS count FROM crop_season;
