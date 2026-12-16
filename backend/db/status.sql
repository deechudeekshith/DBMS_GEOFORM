SET HEADING ON FEEDBACK OFF LINES 200
SELECT COUNT(*) AS tables_cnt FROM user_tables WHERE table_name NOT LIKE 'MDRT%';
SELECT COUNT(*) AS seqs FROM user_sequences;
SELECT (SELECT COUNT(*) FROM farmer) farmer, (SELECT COUNT(*) FROM land_parcel) parcel,
       (SELECT COUNT(*) FROM soil_profile) soil, (SELECT COUNT(*) FROM weather_data) weather,
       (SELECT COUNT(*) FROM crop) crop, (SELECT COUNT(*) FROM crop_season) season,
       (SELECT COUNT(*) FROM irrigation) irr, (SELECT COUNT(*) FROM pest_observation) pest,
       (SELECT COUNT(*) FROM input_usage) inp, (SELECT COUNT(*) FROM market) market,
       (SELECT COUNT(*) FROM farmer_scheme) scheme, (SELECT COUNT(*) FROM recommendation) rec,
       (SELECT COUNT(*) FROM report) report FROM dual;
EXIT
