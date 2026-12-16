-- ============================================================================
-- GeoFarmDB - CROP master reference data
-- Agronomic parameters from published agricultural reference ranges
-- (ICAR/AICRP crop production packages, FAO Ecocrop-style parameters).
-- source classification: AGRICULTURAL_DATASET  (reference data, not per-farmer)
-- ============================================================================
SET DEFINE OFF
WHENEVER SQLERROR EXIT SQL.SQLCODE

PROMPT === Seeding CROP master ===

INSERT INTO crop (crop_id, crop_name, crop_type, scientific_name, growing_duration,
  water_requirement, temperature_requirement, suitable_soil_type, min_ph, max_ph,
  rainfall_requirement, temperature_req_suitability, suitability_score,
  min_temp_c, max_temp_c, min_rainfall_mm, max_rainfall_mm) VALUES
 (seq_crop.NEXTVAL,'Rice','Kharif','Oryza sativa',130,1200,'20-35 C',
  'Clay, Clay loam',5.5,7.5,1100,'Optimal 22-32 C',85,20,35,900,1500);

INSERT INTO crop (crop_id, crop_name, crop_type, scientific_name, growing_duration,
  water_requirement, temperature_requirement, suitable_soil_type, min_ph, max_ph,
  rainfall_requirement, temperature_req_suitability, suitability_score,
  min_temp_c, max_temp_c, min_rainfall_mm, max_rainfall_mm) VALUES
 (seq_crop.NEXTVAL,'Wheat','Rabi','Triticum aestivum',120,550,'10-25 C',
  'Loam, Clay loam',6.0,7.5,550,'Optimal 12-23 C',82,10,25,450,650);

INSERT INTO crop (crop_id, crop_name, crop_type, scientific_name, growing_duration,
  water_requirement, temperature_requirement, suitable_soil_type, min_ph, max_ph,
  rainfall_requirement, temperature_req_suitability, suitability_score,
  min_temp_c, max_temp_c, min_rainfall_mm, max_rainfall_mm) VALUES
 (seq_crop.NEXTVAL,'Maize','Kharif','Zea mays',100,650,'18-32 C',
  'Well-drained Loam',5.8,7.0,650,'Optimal 21-30 C',80,18,32,500,800);

INSERT INTO crop (crop_id, crop_name, crop_type, scientific_name, growing_duration,
  water_requirement, temperature_requirement, suitable_soil_type, min_ph, max_ph,
  rainfall_requirement, temperature_req_suitability, suitability_score,
  min_temp_c, max_temp_c, min_rainfall_mm, max_rainfall_mm) VALUES
 (seq_crop.NEXTVAL,'Groundnut','Kharif','Arachis hypogaea',115,600,'20-35 C',
  'Sandy loam, Red loam',6.0,7.5,600,'Optimal 25-33 C',84,20,35,500,750);

INSERT INTO crop (crop_id, crop_name, crop_type, scientific_name, growing_duration,
  water_requirement, temperature_requirement, suitable_soil_type, min_ph, max_ph,
  rainfall_requirement, temperature_req_suitability, suitability_score,
  min_temp_c, max_temp_c, min_rainfall_mm, max_rainfall_mm) VALUES
 (seq_crop.NEXTVAL,'Cotton','Kharif','Gossypium hirsutum',165,950,'21-35 C',
  'Black Cotton (Vertisol)',6.0,8.0,950,'Optimal 25-32 C',78,21,35,700,1200);

INSERT INTO crop (crop_id, crop_name, crop_type, scientific_name, growing_duration,
  water_requirement, temperature_requirement, suitable_soil_type, min_ph, max_ph,
  rainfall_requirement, temperature_req_suitability, suitability_score,
  min_temp_c, max_temp_c, min_rainfall_mm, max_rainfall_mm) VALUES
 (seq_crop.NEXTVAL,'Sugarcane','Whole Year','Saccharum officinarum',330,2000,'20-35 C',
  'Deep Loam',6.0,7.5,2000,'Optimal 24-32 C',75,20,35,1500,2500);

INSERT INTO crop (crop_id, crop_name, crop_type, scientific_name, growing_duration,
  water_requirement, temperature_requirement, suitable_soil_type, min_ph, max_ph,
  rainfall_requirement, temperature_req_suitability, suitability_score,
  min_temp_c, max_temp_c, min_rainfall_mm, max_rainfall_mm) VALUES
 (seq_crop.NEXTVAL,'Soybean','Kharif','Glycine max',105,580,'15-35 C',
  'Clay loam, Loam',6.0,7.5,580,'Optimal 20-30 C',81,15,35,450,750);

INSERT INTO crop (crop_id, crop_name, crop_type, scientific_name, growing_duration,
  water_requirement, temperature_requirement, suitable_soil_type, min_ph, max_ph,
  rainfall_requirement, temperature_req_suitability, suitability_score,
  min_temp_c, max_temp_c, min_rainfall_mm, max_rainfall_mm) VALUES
 (seq_crop.NEXTVAL,'Chickpea (Gram)','Rabi','Cicer arietinum',115,380,'10-25 C',
  'Sandy loam, Loam',6.0,8.0,380,'Optimal 15-22 C',79,10,25,250,450);

INSERT INTO crop (crop_id, crop_name, crop_type, scientific_name, growing_duration,
  water_requirement, temperature_requirement, suitable_soil_type, min_ph, max_ph,
  rainfall_requirement, temperature_req_suitability, suitability_score,
  min_temp_c, max_temp_c, min_rainfall_mm, max_rainfall_mm) VALUES
 (seq_crop.NEXTVAL,'Mustard','Rabi','Brassica juncea',125,420,'10-25 C',
  'Loam, Clay loam',6.0,7.5,420,'Optimal 15-22 C',77,10,25,300,500);

INSERT INTO crop (crop_id, crop_name, crop_type, scientific_name, growing_duration,
  water_requirement, temperature_requirement, suitable_soil_type, min_ph, max_ph,
  rainfall_requirement, temperature_req_suitability, suitability_score,
  min_temp_c, max_temp_c, min_rainfall_mm, max_rainfall_mm) VALUES
 (seq_crop.NEXTVAL,'Pigeon Pea (Tur)','Kharif','Cajanus cajan',165,750,'20-35 C',
  'Red loam, Clay loam',5.0,7.0,750,'Optimal 25-30 C',76,20,35,600,900);

INSERT INTO crop (crop_id, crop_name, crop_type, scientific_name, growing_duration,
  water_requirement, temperature_requirement, suitable_soil_type, min_ph, max_ph,
  rainfall_requirement, temperature_req_suitability, suitability_score,
  min_temp_c, max_temp_c, min_rainfall_mm, max_rainfall_mm) VALUES
 (seq_crop.NEXTVAL,'Onion','Rabi','Allium cepa',110,700,'10-30 C',
  'Well-drained Loam',6.0,7.0,700,'Optimal 15-25 C',80,10,30,550,850);

INSERT INTO crop (crop_id, crop_name, crop_type, scientific_name, growing_duration,
  water_requirement, temperature_requirement, suitable_soil_type, min_ph, max_ph,
  rainfall_requirement, temperature_req_suitability, suitability_score,
  min_temp_c, max_temp_c, min_rainfall_mm, max_rainfall_mm) VALUES
 (seq_crop.NEXTVAL,'Tomato','Whole Year','Solanum lycopersicum',105,700,'15-30 C',
  'Loam, Sandy loam',5.5,7.5,700,'Optimal 20-27 C',83,15,30,550,850);

INSERT INTO crop (crop_id, crop_name, crop_type, scientific_name, growing_duration,
  water_requirement, temperature_requirement, suitable_soil_type, min_ph, max_ph,
  rainfall_requirement, temperature_req_suitability, suitability_score,
  min_temp_c, max_temp_c, min_rainfall_mm, max_rainfall_mm) VALUES
 (seq_crop.NEXTVAL,'Pearl Millet (Bajra)','Kharif','Pennisetum glaucum',85,380,'20-35 C',
  'Sandy loam, Low fertility',5.0,7.5,380,'Optimal 25-33 C',74,20,35,250,450);

INSERT INTO crop (crop_id, crop_name, crop_type, scientific_name, growing_duration,
  water_requirement, temperature_requirement, suitable_soil_type, min_ph, max_ph,
  rainfall_requirement, temperature_req_suitability, suitability_score,
  min_temp_c, max_temp_c, min_rainfall_mm, max_rainfall_mm) VALUES
 (seq_crop.NEXTVAL,'Potato','Rabi','Solanum tuberosum',100,600,'15-25 C',
  'Sandy loam, Loam',4.5,6.5,600,'Optimal 18-22 C',78,15,25,500,700);

COMMIT;
SELECT COUNT(*) AS crop_count FROM crop;
EXIT
