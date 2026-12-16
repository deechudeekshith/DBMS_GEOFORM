-- Add Sample Data to GeoFarm Database
-- Run this to populate the database with test data

-- Sample Farmers
INSERT INTO farmer (farmer_id, name, phone, email, created_at) 
VALUES (seq_farmer.NEXTVAL, 'Rajesh Kumar', '9876543210', 'rajesh@gmail.com', SYSDATE);

INSERT INTO farmer (farmer_id, name, phone, email, created_at) 
VALUES (seq_farmer.NEXTVAL, 'Priya Sharma', '9876543211', 'priya@gmail.com', SYSDATE-10);

INSERT INTO farmer (farmer_id, name, phone, email, created_at) 
VALUES (seq_farmer.NEXTVAL, 'Amit Patel', '9876543212', 'amit@gmail.com', SYSDATE-20);

-- Sample Land Parcels
INSERT INTO land_parcel (parcel_id, farmer_id, area, latitude, longitude, elevation, village, district, state, country, location_name, perimeter_km, created_at)
VALUES (seq_land_parcel.NEXTVAL, 1, 2.5, 28.6139, 77.2090, 216, 'Najafgarh', 'South West Delhi', 'Delhi', 'India', 'Delhi Farm', 0.65, SYSDATE);

INSERT INTO land_parcel (parcel_id, farmer_id, area, latitude, longitude, elevation, village, district, state, country, location_name, perimeter_km, created_at)
VALUES (seq_land_parcel.NEXTVAL, 2, 3.2, 30.7333, 76.7794, 321, 'Mohali', 'S.A.S Nagar', 'Punjab', 'India', 'Punjab Farm', 0.75, SYSDATE-10);

INSERT INTO land_parcel (parcel_id, farmer_id, area, latitude, longitude, elevation, village, district, state, country, location_name, perimeter_km, created_at)
VALUES (seq_land_parcel.NEXTVAL, 3, 1.8, 23.0225, 72.5714, 53, 'Gota', 'Ahmedabad', 'Gujarat', 'India', 'Gujarat Farm', 0.55, SYSDATE-20);

-- Sample Soil Profiles
INSERT INTO soil_profile (soil_profile_id, parcel_id, soil_type, ph, organic_carbon, nitrogen, phosphorus, potassium, moisture, source, sample_date)
VALUES (seq_soil_profile.NEXTVAL, 1, 'LOAM', 6.8, 12.5, 280, 25, 180, 22, 'SoilGrids', SYSDATE-5);

INSERT INTO soil_profile (soil_profile_id, parcel_id, soil_type, ph, organic_carbon, nitrogen, phosphorus, potassium, moisture, source, sample_date)
VALUES (seq_soil_profile.NEXTVAL, 2, 'CLAY_LOAM', 7.2, 15.3, 320, 30, 220, 28, 'SoilGrids', SYSDATE-15);

INSERT INTO soil_profile (soil_profile_id, parcel_id, soil_type, ph, organic_carbon, nitrogen, phosphorus, potassium, moisture, source, sample_date)
VALUES (seq_soil_profile.NEXTVAL, 3, 'SANDY_LOAM', 6.5, 10.2, 250, 20, 150, 18, 'SoilGrids', SYSDATE-25);

-- Sample Weather Data
INSERT INTO weather_data (weather_id, parcel_id, data_type, temperature, rainfall, humidity, wind_speed, source, record_date)
VALUES (seq_weather_data.NEXTVAL, 1, 'CURRENT', 28.5, 0, 65, 12, 'Open-Meteo', SYSDATE);

INSERT INTO weather_data (weather_id, parcel_id, data_type, temperature, rainfall, humidity, wind_speed, source, record_date)
VALUES (seq_weather_data.NEXTVAL, 2, 'CURRENT', 32.0, 5, 70, 15, 'Open-Meteo', SYSDATE);

INSERT INTO weather_data (weather_id, parcel_id, data_type, temperature, rainfall, humidity, wind_speed, source, record_date)
VALUES (seq_weather_data.NEXTVAL, 3, 'CURRENT', 35.5, 0, 45, 20, 'Open-Meteo', SYSDATE);

-- Sample Crop Seasons
INSERT INTO crop_season (crop_season_id, parcel_id, crop_id, season, year, sowing_date, harvest_date)
VALUES (seq_crop_season.NEXTVAL, 1, 1, 'RABI', 2026, TO_DATE('2025-11-15', 'YYYY-MM-DD'), TO_DATE('2026-04-15', 'YYYY-MM-DD'));

INSERT INTO crop_season (crop_season_id, parcel_id, crop_id, season, year, sowing_date, harvest_date)
VALUES (seq_crop_season.NEXTVAL, 2, 2, 'KHARIF', 2026, TO_DATE('2026-06-15', 'YYYY-MM-DD'), TO_DATE('2026-11-15', 'YYYY-MM-DD'));

INSERT INTO crop_season (crop_season_id, parcel_id, crop_id, season, year, sowing_date, harvest_date)
VALUES (seq_crop_season.NEXTVAL, 3, 5, 'RABI', 2026, TO_DATE('2025-10-15', 'YYYY-MM-DD'), TO_DATE('2026-03-15', 'YYYY-MM-DD'));

-- Sample Crop Yield
INSERT INTO crop_yield (crop_yield_id, parcel_id, crop_season_id, expected_yield, actual_yield, yield_unit, yield_date)
VALUES (seq_crop_yield.NEXTVAL, 1, 1, 3500, 3800, 'kg/ha', TO_DATE('2026-04-15', 'YYYY-MM-DD'));

INSERT INTO crop_yield (crop_yield_id, parcel_id, crop_season_id, expected_yield, actual_yield, yield_unit, yield_date)
VALUES (seq_crop_yield.NEXTVAL, 2, 2, 4200, 4000, 'kg/ha', TO_DATE('2026-11-15', 'YYYY-MM-DD'));

-- Sample Irrigation
INSERT INTO irrigation (irrigation_id, parcel_id, irrigation_source, irrigation_method, water_consumption, irrigation_frequency, cost_per_session, installation_date)
VALUES (seq_irrigation.NEXTVAL, 1, 'BOREWELL', 'DRIP', 15000, 3, 500, TO_DATE('2025-01-15', 'YYYY-MM-DD'));

INSERT INTO irrigation (irrigation_id, parcel_id, irrigation_source, irrigation_method, water_consumption, irrigation_frequency, cost_per_session, installation_date)
VALUES (seq_irrigation.NEXTVAL, 2, 'CANAL', 'FLOOD', 25000, 2, 300, TO_DATE('2024-06-20', 'YYYY-MM-DD'));

-- Sample Input Usage
INSERT INTO input_usage (input_usage_id, parcel_id, input_type, input_name, quantity_used, unit, cost_per_unit, total_cost, application_date, supplier)
VALUES (seq_input_usage.NEXTVAL, 1, 'FERTILIZER', 'Urea', 50, 'kg', 20, 1000, SYSDATE-30, 'Agrochemical Store');

INSERT INTO input_usage (input_usage_id, parcel_id, input_type, input_name, quantity_used, unit, cost_per_unit, total_cost, application_date, supplier)
VALUES (seq_input_usage.NEXTVAL, 2, 'PESTICIDE', 'Chlorpyrifos', 2, 'liter', 500, 1000, SYSDATE-15, 'Farm Supply Co');

-- Sample Pest Observations
INSERT INTO pest_observation (pest_obs_id, parcel_id, pest_name, severity_level, affected_area, control_method, observation_date, notes)
VALUES (seq_pest_obs.NEXTVAL, 1, 'Aphids', 'MEDIUM', 15, 'Neem Oil Spray', SYSDATE-10, 'Regular monitoring required');

-- Sample Disease Observations
INSERT INTO disease_observation (disease_obs_id, parcel_id, disease_name, severity_level, affected_area, treatment_method, observation_date, notes)
VALUES (seq_disease_obs.NEXTVAL, 2, 'Leaf Blight', 'LOW', 5, 'Fungicide Application', SYSDATE-8, 'Early detection, treated immediately');

-- Sample Markets
INSERT INTO market (market_id, parcel_id, market_name, district, state, distance_km, travel_time, latitude, longitude, distance_source)
VALUES (seq_market.NEXTVAL, 1, 'Azadpur Mandi', 'North Delhi', 'Delhi', 25, 45, 28.7041, 77.1025, 'Google Maps');

INSERT INTO market (market_id, parcel_id, market_name, district, state, distance_km, travel_time, latitude, longitude, distance_source)
VALUES (seq_market.NEXTVAL, 2, 'Chandigarh Grain Market', 'Chandigarh', 'Chandigarh', 12, 25, 30.7333, 76.7794, 'Google Maps');

-- Sample Market Prices
INSERT INTO market_price (market_price_id, market_id, crop_id, price_date, minimum_price, maximum_price, modal_price, price_unit, source)
VALUES (seq_market_price.NEXTVAL, 1, 1, SYSDATE, 1800, 2200, 2000, 'Rs/quintal', 'AGMARKNET');

INSERT INTO market_price (market_price_id, market_id, crop_id, price_date, minimum_price, maximum_price, modal_price, price_unit, source)
VALUES (seq_market_price.NEXTVAL, 2, 2, SYSDATE, 2500, 2900, 2700, 'Rs/quintal', 'AGMARKNET');

-- Sample Recommendations
INSERT INTO recommendation (recommendation_id, parcel_id, recommendation_type, recommendation_text, confidence_score, recommendation_date, factors, is_implemented)
VALUES (seq_recommendation.NEXTVAL, 1, 'CROP_RECOMMENDATION', 'Wheat is highly recommended for this soil type and climate conditions', 0.89, SYSDATE-5, '{"soil_ph":6.8,"temperature":28,"rainfall":500}', 'Y');

INSERT INTO recommendation (recommendation_id, parcel_id, recommendation_type, recommendation_text, confidence_score, recommendation_date, factors, is_implemented)
VALUES (seq_recommendation.NEXTVAL, 2, 'CROP_RECOMMENDATION', 'Rice cultivation is ideal for this region during Kharif season', 0.92, SYSDATE-15, '{"soil_type":"CLAY_LOAM","water_availability":"HIGH"}', 'Y');

-- Sample Disasters
INSERT INTO disaster (disaster_id, parcel_id, disaster_name, disaster_category, risk_level, probability, warning_message, event_status, prediction_date)
VALUES (seq_disaster.NEXTVAL, 1, 'Heat Wave', 'WEATHER', 'MEDIUM', 65, 'High temperatures expected next week. Ensure adequate irrigation', 'PREDICTED', SYSDATE);

INSERT INTO disaster (disaster_id, parcel_id, disaster_name, disaster_category, risk_level, probability, warning_message, event_status, prediction_date)
VALUES (seq_disaster.NEXTVAL, 3, 'Drought Risk', 'WEATHER', 'HIGH', 78, 'Low rainfall predicted. Consider drought-resistant crops', 'MONITORING', SYSDATE-5);

-- Sample Farmer Schemes
INSERT INTO farmer_scheme (farmer_scheme_id, farmer_id, scheme_name, scheme_type, eligibility, benefits, application_date, approval_status)
VALUES (seq_farmer_scheme.NEXTVAL, 1, 'PM-KISAN', 'SUBSIDY', 'Small farmers with land up to 2 hectares', 'Rs 6000 per year in 3 installments', SYSDATE-60, 'APPROVED');

INSERT INTO farmer_scheme (farmer_scheme_id, farmer_id, scheme_name, scheme_type, eligibility, benefits, application_date, approval_status)
VALUES (seq_farmer_scheme.NEXTVAL, 2, 'Crop Insurance Scheme', 'INSURANCE', 'All farmers', 'Crop loss protection up to 100%', SYSDATE-45, 'APPROVED');

-- Commit all changes
COMMIT;

SELECT 'Sample data added successfully!' FROM DUAL;
SELECT 'Farmers: ' || COUNT(*) FROM farmer;
SELECT 'Parcels: ' || COUNT(*) FROM land_parcel;
SELECT 'Soil Profiles: ' || COUNT(*) FROM soil_profile;
SELECT 'Weather Records: ' || COUNT(*) FROM weather_data;
