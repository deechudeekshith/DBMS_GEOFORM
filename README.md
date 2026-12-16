# 🌾 GeoFarm - Intelligent Geospatial Agricultural Decision Support Platform

A full-stack agricultural intelligence platform built with FastAPI, React, and Oracle Database.

---

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Quick Start](#quick-start)
- [Project Structure](#project-structure)
- [API Documentation](#api-documentation)
- [Documentation](#documentation)

---

## ✨ Features

- **Farm Management**: Manage farmers and agricultural land parcels
- **Soil Analysis**: Track soil profiles with NPK values and pH levels
- **Weather Integration**: Real-time weather data and forecasts
- **Crop Management**: 15 pre-loaded crops with complete master data
- **Smart Recommendations**: AI-powered crop recommendations based on multiple factors
- **Market Intelligence**: Nearby markets and commodity pricing
- **Risk Assessment**: Disaster prediction and risk management
- **Comprehensive Reporting**: Generate detailed farm assessment reports
- **Spatial Data**: Oracle Spatial support for land parcel boundaries
- **Complete Dashboard**: Analytics and statistics visualization

---

## 🛠️ Tech Stack

### Backend
- **FastAPI** - Modern Python web framework
- **Oracle Database 19c** - Enterprise database with spatial support
- **Python 3.8+** - Programming language
- **Uvicorn** - ASGI server

### Frontend
- **React 18** - JavaScript library
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Lucide React** - Icon library

### Database
- **Oracle 19c** - 18 normalized tables
- **Oracle Spatial** - SDO_GEOMETRY support
- **15 pre-seeded crops**

---

## 🚀 Quick Start

> **📖 For detailed setup instructions, see [HOW_TO_RUN.md](HOW_TO_RUN.md)**

```powershell
# 1. Clone repository
git clone <your-repo-url>
cd Geoform

# 2. Setup database (Oracle 19c)
cd backend/db
# Execute: schema.sql, seed_crops.sql, advanced_dbms_implementation.sql

# 3. Setup backend
cd ../backend
copy .env.example .env  # Edit with your credentials
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

# 4. Setup frontend (new terminal)
cd frontend/geofarm-frontend
copy .env.example .env  # Edit with your API keys
npm install
npm run dev

# 5. Open http://localhost:5173
```

**Access Points:**
- Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

---

## 📁 Project Structure

```
Geoform/
├── backend/
│   ├── backend/
│   │   ├── app/
│   │   │   ├── main.py              # FastAPI application & routes
│   │   │   ├── config.py            # Configuration settings
│   │   │   ├── db.py                # Database connection
│   │   │   ├── schemas.py           # Pydantic models
│   │   │   ├── pipeline.py          # Onboarding workflow
│   │   │   ├── geometry.py          # Spatial calculations
│   │   │   ├── provenance.py        # Data source tracking
│   │   │   └── services/            # External service integrations
│   │   │       ├── location.py      # Geocoding & elevation
│   │   │       ├── soil.py          # Soil data (SoilGrids)
│   │   │       ├── weather.py       # Weather (Open-Meteo)
│   │   │       ├── markets.py       # Market discovery
│   │   │       ├── prices.py        # Price data (AGMARKNET)
│   │   │       ├── risk.py          # Risk assessment
│   │   │       ├── schemes.py       # Government schemes
│   │   │       ├── season.py        # Season calculations
│   │   │       └── recommender.py   # Crop recommendations
│   │   ├── requirements.txt         # Python dependencies
│   │   └── .env                     # Environment variables
│   └── db/
│       ├── schema.sql               # Database schema (18 tables)
│       ├── seed_crops.sql           # Crop master data
│       ├── dbms_enhancements.sql    # Optional enhancements
│       └── inspect.sql              # Schema inspection
│
├── frontend/
│   └── geofarm-frontend/
│       ├── src/
│       │   ├── pages/               # 25 page components
│       │   │   ├── Dashboard.jsx
│       │   │   ├── Farmers.jsx
│       │   │   ├── Parcels.jsx
│       │   │   ├── Soil.jsx
│       │   │   ├── Weather.jsx
│       │   │   ├── Crops.jsx
│       │   │   └── ... (20 more)
│       │   ├── components/
│       │   │   ├── layout/          # Layout components
│       │   │   └── maps/            # Map components
│       │   ├── services/
│       │   │   ├── api.js           # Axios configuration
│       │   │   ├── onboardingService.js
│       │   │   └── reportService.js
│       │   ├── App.jsx              # Main app & routing
│       │   ├── main.jsx             # React entry point
│       │   └── index.css            # Global styles
│       ├── package.json             # Node dependencies
│       ├── vite.config.js           # Vite configuration
│       ├── tailwind.config.js       # Tailwind CSS config
│       └── index.html               # HTML template
│
├── docs/
│   ├── GeoFarm_DBMS_Concepts_Report.md
│   └── GeoFarm_DBMS_Viva_Cheat_Sheet.md
│
├── run.py                           # Application launcher
├── README.md                        # This file
├── START_HERE.md                    # Quick start guide
├── DATABASE_SETUP_GUIDE.md          # Database instructions
└── PROJECT_STATUS.md                # Complete project status
```

---

## 📊 Database Schema

The application uses **18 Oracle tables**:

### Core Tables
- `FARMER` - Farmer profiles
- `LAND_PARCEL` - Land parcels with spatial data
- `CROP` - Crop master data (15 crops)

### Agricultural Data
- `SOIL_PROFILE` - Soil analysis
- `WEATHER_DATA` - Weather observations
- `CROP_SEASON` - Planting seasons
- `CROP_YIELD` - Yield measurements
- `IRRIGATION` - Irrigation systems

### Management
- `INPUT_USAGE` - Fertilizers, pesticides
- `PEST_OBSERVATION` - Pest monitoring
- `DISEASE_OBSERVATION` - Disease tracking

### Market & Intelligence
- `MARKET` - Nearby markets
- `MARKET_PRICE` - Commodity prices
- `FARMER_SCHEME` - Government schemes
- `RECOMMENDATION` - AI recommendations
- `DISASTER` - Risk assessments
- `REPORT` - Generated reports
- `CROP_MARKET_PRICE` - Historical prices

---

## 📚 API Documentation

### Available Endpoints

#### System
- `GET /api/health` - System health check
- `GET /api/time` - Server timestamp

#### Core
- `GET /api/crops` - List all crops
- `POST /api/onboarding` - Create farm profile (28-step pipeline)

#### Farmers & Parcels
- `GET /api/farmers` - List all farmers
- `GET /api/farmers/{id}/parcels` - Get farmer's parcels
- `GET /api/parcels` - List all parcels
- `GET /api/parcels/{id}` - Get parcel details

#### Agricultural Data
- `GET /api/soil-profiles` - Soil data
- `GET /api/weather-data` - Weather data
- `GET /api/crop-seasons` - Planting seasons
- `GET /api/crop-yield` - Yield measurements
- `GET /api/irrigation` - Irrigation systems
- `GET /api/input-usage` - Input tracking
- `GET /api/pest-observations` - Pest monitoring
- `GET /api/disease-observations` - Disease tracking

#### Market & Intelligence
- `GET /api/markets` - Nearby markets
- `GET /api/market-prices` - Commodity prices
- `GET /api/schemes` - Government schemes
- `GET /api/recommendations` - AI recommendations
- `GET /api/disasters` - Risk assessments

#### Reports & Analytics
- `GET /api/reports/{id}` - Get report
- `GET /api/reports/{id}/export` - Download HTML report
- `GET /api/analytics/dashboard` - Dashboard statistics

**Interactive Documentation**: Visit http://localhost:8000/docs when the server is running

---

## 📚 Documentation

- **[HOW_TO_RUN.md](HOW_TO_RUN.md)** - Complete setup and troubleshooting guide
- **[ADVANCED_DBMS_COMPLETE.md](ADVANCED_DBMS_COMPLETE.md)** - Database analysis (24 tables, 2,712+ records)
- **[PROJECT_STATUS.md](PROJECT_STATUS.md)** - Implementation status
- **[backend/docs/ER_DIAGRAM.md](backend/docs/ER_DIAGRAM.md)** - Entity-Relationship diagram
- **[backend/docs/GeoFarm_DBMS_Concepts_Report.md](backend/docs/GeoFarm_DBMS_Concepts_Report.md)** - Technical concepts
- **[backend/docs/GeoFarm_DBMS_Viva_Cheat_Sheet.md](backend/docs/GeoFarm_DBMS_Viva_Cheat_Sheet.md)** - Quick reference

---

## 🔒 Security Notes

1. **Never commit `.env` files** - Already in `.gitignore`
2. **Use separate API keys** - Server key for backend, client key for frontend
3. **Change default passwords** in production
4. **Restrict CORS and API key referrers** in production
5. **Keep dependencies updated** - Run `pip list --outdated` and `npm outdated`

---

## 📄 License

This is an educational project for Database Management Systems coursework.

---

## 👥 Credits

**GeoFarm Development Team**  
Database Management Systems Project  
Semester 5
