# 🌾 GeoFarm: How to Run This Project

A comprehensive agricultural decision support system using **Oracle 19c**, **Python FastAPI**, and **React + Vite**.

---

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Quick Start](#quick-start)
3. [Detailed Setup](#detailed-setup)
4. [Project Structure](#project-structure)
5. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required Software

| Software | Version | Download |
|----------|---------|----------|
| **Oracle Database** | 19c or later | [Oracle Downloads](https://www.oracle.com/database/technologies/) |
| **Python** | 3.11+ | [Python.org](https://www.python.org/downloads/) |
| **Node.js** | 18+ | [NodeJS.org](https://nodejs.org/) |
| **npm** | 9+ | Included with Node.js |
| **Git** | Latest | [Git-SCM.com](https://git-scm.com/) |

### Required Accounts (for full functionality)

- **Oracle Database** - Local installation or cloud
- **Google Cloud Platform** - For Maps API (server + client keys)
- **data.gov.in** - For AGMARKNET market prices API (free)

---

## Quick Start

```powershell
# 1. Clone the repository
git clone <your-repo-url>
cd Geoform

# 2. Setup Database
# Start Oracle Database and ensure it's running on localhost:1521/ORCLPDB
cd backend/db
# Execute schema.sql, seed_crops.sql, advanced_dbms_implementation.sql using SQL*Plus or SQL Developer

# 3. Setup Backend
cd ../backend
copy .env.example .env
# Edit .env with your Oracle credentials and API keys
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

# 4. Setup Frontend (new terminal)
cd frontend/geofarm-frontend
copy .env.example .env
# Edit .env with your Google Maps client key
npm install
npm run dev

# 5. Open http://localhost:5173 in your browser
```

---

## Detailed Setup

### 1️⃣ Database Setup

#### Step 1: Start Oracle Database

**Windows:**
```powershell
# Start Oracle services
net start OracleServiceORCL
net start OracleOraDB19Home1TNSListener
```

**Verify Connection:**
```powershell
sqlplus sys as sysdba
# Password: your sys password
# Check status: SELECT name, open_mode FROM v$database;
```

#### Step 2: Execute Database Scripts

Navigate to `backend/db/` and execute in this order:

```sql
-- 1. Create schema (24 tables, 4NF normalized)
@schema.sql

-- 2. Seed crop master data (91 crops)
@seed_crops.sql

-- 3. Add sample data (2,712 records across all tables)
@add_sample_data.sql

-- 4. Add market prices (1,000+ price records)
@add_market_prices.sql

-- 5. Advanced DBMS features (indexes, triggers, procedures, functions)
@advanced_dbms_implementation.sql
```

**Using SQL*Plus:**
```powershell
cd backend\db
sqlplus GEOFARM/YourPassword@localhost:1521/ORCLPDB
SQL> @schema.sql
SQL> @seed_crops.sql
SQL> @add_sample_data.sql
SQL> @add_market_prices.sql
SQL> @advanced_dbms_implementation.sql
SQL> EXIT;
```

**Using SQL Developer:**
1. Create connection: `GEOFARM@localhost:1521/ORCLPDB`
2. Open each `.sql` file
3. Execute (F5) in order

#### Step 3: Verify Database

```powershell
cd backend\db
sqlplus GEOFARM/YourPassword@localhost:1521/ORCLPDB @status.sql
```

Expected output:
- 24 tables
- 2,712+ total records
- 15+ indexes
- 10+ triggers
- 5+ stored procedures

---

### 2️⃣ Backend Setup

#### Step 1: Create Virtual Environment (Recommended)

```powershell
cd backend\backend
python -m venv venv
.\venv\Scripts\Activate.ps1
```

#### Step 2: Install Dependencies

```powershell
pip install -r requirements.txt
```

**Dependencies include:**
- FastAPI 0.115+
- Uvicorn (ASGI server)
- oracledb 2.5+ (Python-Oracle connector)
- Pydantic 2.9+ (validation)
- httpx (async HTTP)
- Shapely, PyProj (geospatial)
- scikit-learn (ML recommender)

#### Step 3: Configure Environment

```powershell
copy .env.example .env
notepad .env
```

**Edit `.env` with your credentials:**

```env
# Oracle Database (REQUIRED)
ORACLE_USER=GEOFARM
ORACLE_PASSWORD=YourActualPassword
ORACLE_DSN=localhost:1521/ORCLPDB

# Google Maps Server Key (REQUIRED for location, geocoding, elevation)
# Enable: Geocoding API, Places API, Elevation API, Routes API
# Restrict by IP in Google Cloud Console
GOOGLE_MAPS_SERVER_KEY=AIzaSy...your-server-key

# data.gov.in API Key (Optional - for market prices)
# Get free key: https://api.data.gov.in
DATA_GOV_API_KEY=your-data-gov-key

# ISRIC SoilGrids (Optional - open access)
SOIL_DATA_API_KEY=

# App Configuration
API_HOST=0.0.0.0
API_PORT=8000
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

#### Step 4: Run Backend Server

```powershell
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

**Expected output:**
```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Application startup complete.
```

**Verify backend:**
- API docs: http://localhost:8000/docs
- Health check: http://localhost:8000/api/health

---

### 3️⃣ Frontend Setup

#### Step 1: Install Dependencies

```powershell
cd frontend\geofarm-frontend
npm install
```

**Dependencies include:**
- React 18.2.0
- Vite 5.2.0 (build tool)
- TailwindCSS 3.4.3
- React Router DOM 6.22.3
- Axios (HTTP client)
- Leaflet + React-Leaflet (maps)
- Google Maps JS API Loader
- Recharts (charts)
- React Hook Form + Zod (forms)

#### Step 2: Configure Environment

```powershell
copy .env.example .env
notepad .env
```

**Edit `.env`:**

```env
# Backend API
VITE_API_BASE_URL=http://localhost:8000/api

# Google Maps Client Key (REQUIRED for map features)
# Enable: Maps JavaScript API
# Restrict by HTTP referrer in Google Cloud Console
VITE_GOOGLE_MAPS_API_KEY=AIzaSy...your-client-key
```

> **⚠️ IMPORTANT:** Use separate API keys for backend (server key) and frontend (client key with HTTP referrer restrictions)

#### Step 3: Run Frontend Dev Server

```powershell
npm run dev
```

**Expected output:**
```
  VITE v5.2.0  ready in 500 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: http://192.168.x.x:5173/
```

#### Step 4: Open Application

Navigate to: **http://localhost:5173**

---

## Project Structure

```
Geoform/
├── backend/
│   ├── backend/                  # Python FastAPI application
│   │   ├── app/
│   │   │   ├── main.py          # FastAPI entry point
│   │   │   ├── config.py        # Environment config
│   │   │   ├── db.py            # Oracle connection pool
│   │   │   ├── schemas.py       # Pydantic models
│   │   │   ├── geometry.py      # Geospatial utilities
│   │   │   ├── pipeline.py      # ML recommendation pipeline
│   │   │   ├── provenance.py    # Data lineage tracking
│   │   │   └── services/        # Business logic modules
│   │   │       ├── location.py  # Geocoding, reverse geocoding
│   │   │       ├── soil.py      # Soil data integration
│   │   │       ├── weather.py   # Weather API integration
│   │   │       ├── season.py    # Crop season analysis
│   │   │       ├── markets.py   # Market price data
│   │   │       ├── schemes.py   # Government schemes
│   │   │       ├── recommender.py # ML crop recommendations
│   │   │       ├── risk.py      # Risk assessment
│   │   │       └── validator.py # Data validation
│   │   ├── requirements.txt     # Python dependencies
│   │   └── .env.example         # Environment template
│   └── db/                       # Database scripts
│       ├── schema.sql            # 24 tables, 4NF normalized
│       ├── seed_crops.sql        # 91 crops
│       ├── add_sample_data.sql   # 2,712 records
│       ├── add_market_prices.sql # Market price data
│       ├── advanced_dbms_implementation.sql  # Indexes, triggers, procedures
│       ├── status.sql            # Database health check
│       └── rollback_*.sql        # Rollback scripts
├── frontend/
│   └── geofarm-frontend/         # React + Vite application
│       ├── src/
│       │   ├── App.jsx           # Main component
│       │   ├── main.jsx          # Entry point
│       │   └── components/       # React components
│       ├── package.json          # Node dependencies
│       ├── vite.config.js        # Vite configuration
│       ├── tailwind.config.js    # Tailwind CSS config
│       └── .env.example          # Environment template
├── .gitignore                    # Git ignore rules
├── HOW_TO_RUN.md                 # This file
├── README.md                     # Project overview
├── ADVANCED_DBMS_COMPLETE.md     # Database documentation
└── PROJECT_STATUS.md             # Implementation status
```

---

## Troubleshooting

### Database Issues

**Error: ORA-12154: TNS:could not resolve the connect identifier**
```powershell
# Check Oracle listener is running
lsnrctl status

# Verify DSN format in .env:
ORACLE_DSN=localhost:1521/ORCLPDB
```

**Error: ORA-01017: invalid username/password**
```powershell
# Reset password via SQL*Plus
sqlplus sys as sysdba
SQL> ALTER USER GEOFARM IDENTIFIED BY NewPassword;
# Update .env with new password
```

**Missing tables after schema.sql**
```powershell
# Verify connected to correct PDB
sqlplus GEOFARM/password@localhost:1521/ORCLPDB
SQL> SELECT SYS_CONTEXT('USERENV', 'CON_NAME') FROM DUAL;
# Should return: ORCLPDB
```

### Backend Issues

**Error: ModuleNotFoundError: No module named 'oracledb'**
```powershell
# Activate virtual environment
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

**Error: Oracle Instant Client not found**
```powershell
# python-oracledb in Thin mode doesn't need Instant Client
# If using thick mode, download from:
# https://www.oracle.com/database/technologies/instant-client/downloads.html
```

**Backend starts but can't connect to Oracle**
```powershell
# Test Oracle connection manually
python
>>> import oracledb
>>> conn = oracledb.connect(user="GEOFARM", password="pwd", dsn="localhost:1521/ORCLPDB")
>>> print(conn.version)
```

**CORS errors from frontend**
```env
# Check backend .env has correct CORS_ORIGINS
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

### Frontend Issues

**Error: npm ERR! network**
```powershell
# Clear npm cache
npm cache clean --force
npm install
```

**Error: Failed to fetch from API**
```env
# Verify VITE_API_BASE_URL in .env
VITE_API_BASE_URL=http://localhost:8000/api

# Check backend is running on port 8000
```

**Google Maps not loading**
```env
# Verify client key in frontend .env
VITE_GOOGLE_MAPS_API_KEY=AIza...

# Enable APIs in Google Cloud Console:
# - Maps JavaScript API
# - Geocoding API (if using backend geocoding)
```

**Port 5173 already in use**
```powershell
# Kill process using port
Get-Process -Id (Get-NetTCPConnection -LocalPort 5173).OwningProcess | Stop-Process

# Or use different port
npm run dev -- --port 3000
```

### General Issues

**Git clone fails**
```powershell
# Ensure Git is installed
git --version

# Check repository URL
# Use HTTPS for public repos: https://github.com/user/repo.git
# Use SSH for private repos: git@github.com:user/repo.git
```

**Python version mismatch**
```powershell
# Check Python version
python --version  # Should be 3.11+

# Use specific Python version
python3.11 -m venv venv
```

**Node version mismatch**
```powershell
# Check Node version
node --version  # Should be 18+

# Use nvm to switch versions (if installed)
nvm install 18
nvm use 18
```

---

## 🎯 Verification Checklist

After setup, verify:

- [ ] Oracle Database running (port 1521)
- [ ] 24 tables created in GEOFARM schema
- [ ] 2,712+ records across all tables
- [ ] Backend API running (http://localhost:8000/docs)
- [ ] Backend health check passes (http://localhost:8000/api/health)
- [ ] Frontend running (http://localhost:5173)
- [ ] Can see map interface in browser
- [ ] No CORS errors in browser console
- [ ] Can interact with onboarding form

---

## 📚 Additional Resources

- **Database Documentation:** `ADVANCED_DBMS_COMPLETE.md`
- **ER Diagram:** `backend/docs/ER_DIAGRAM.md`
- **Project Status:** `PROJECT_STATUS.md`
- **Database Commands:** `USEFUL_DATABASE_COMMANDS.md`

---

## 🆘 Support

For issues:
1. Check this guide's Troubleshooting section
2. Review error logs in terminal
3. Verify all prerequisites are installed
4. Check .env files have correct values
5. Ensure Oracle Database is running and accessible

---

**Last Updated:** December 16, 2024  
**GeoFarm Version:** 1.0.0  
**Database:** Oracle 19c | 24 Tables | 4NF Normalized | 2,712+ Records
