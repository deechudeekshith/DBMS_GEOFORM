# GeoFarmDB - ER Diagram Visual Guide

## 📍 **FILE LOCATIONS**

### Mermaid Code (Source):
```
Location: backend/docs/ER_DIAGRAM.md
Full Path: c:\Users\rdeek\Desktop\sem5\DBMA S\Geoform\backend\docs\ER_DIAGRAM.md
```

### How to Generate Image:

## **METHOD 1: Online (Easiest) ⭐**

1. **Open Mermaid Live Editor:**
   - Go to: https://mermaid.live/
   - Or: https://mermaid-js.github.io/mermaid-live-editor/

2. **Copy Code:**
   - Open: `backend/docs/ER_DIAGRAM.md`
   - Copy everything between the ```mermaid and ``` markers

3. **Generate Image:**
   - Paste code in the editor
   - The diagram will render automatically
   - Click "Download PNG" or "Download SVG"
   - Save to: `backend/docs/GeoFarmDB_ER_Diagram.png`

## **METHOD 2: VS Code Extension**

1. **Install Extension:**
   - Open VS Code
   - Go to Extensions (Ctrl+Shift+X)
   - Search: "Markdown Preview Mermaid Support"
   - Install it

2. **Preview Diagram:**
   - Open: `backend/docs/ER_DIAGRAM.md`
   - Right-click in editor
   - Select "Markdown: Open Preview to the Side"
   - The diagram will render

3. **Save Image:**
   - Right-click on the rendered diagram
   - Select "Save Image As..."
   - Save to: `backend/docs/GeoFarmDB_ER_Diagram.png`

## **METHOD 3: Command Line**

```bash
# Install Mermaid CLI
npm install -g @mermaid-js/mermaid-cli

# Navigate to docs folder
cd "c:\Users\rdeek\Desktop\sem5\DBMA S\Geoform\backend\docs"

# Generate PNG
mmdc -i ER_DIAGRAM.md -o GeoFarmDB_ER_Diagram.png -w 3000 -H 4000

# Generate SVG (vector, better quality)
mmdc -i ER_DIAGRAM.md -o GeoFarmDB_ER_Diagram.svg
```

## **METHOD 4: Online Converters**

1. **Kroki:**
   - Go to: https://kroki.io/
   - Select "Mermaid"
   - Paste code
   - Download image

2. **PlantText:**
   - Go to: https://www.planttext.com/
   - Paste code
   - Download image

---

## 📊 **DIAGRAM STRUCTURE**

### Core Hierarchy:

```
                    FARMER
                      |
                      v
                 LAND_PARCEL ──────────┐
                      |                │
        ┌─────────────┼────────────┐   │
        v             v            v   v
   SOIL_PROFILE  WEATHER_DATA  CROP_SEASON  MARKET
                                    |        |
                                    v        v
                               CROP_YIELD  MARKET_PRICE
                                             ^
                                             |
                                           CROP
```

### Key Relationships:

1. **FARMER** (1) ──→ (N) **LAND_PARCEL**
2. **LAND_PARCEL** (1) ──→ (N) **SOIL_PROFILE**
3. **LAND_PARCEL** (1) ──→ (N) **WEATHER_DATA**
4. **LAND_PARCEL** (1) ──→ (N) **CROP_SEASON**
5. **LAND_PARCEL** (1) ──→ (N) **MARKET**
6. **CROP** (1) ──→ (N) **CROP_SEASON**
7. **CROP** (1) ──→ (N) **MARKET_PRICE**
8. **MARKET** (1) ──→ (N) **MARKET_PRICE**
9. **CROP_SEASON** (1) ──→ (N) **CROP_YIELD**
10. **FARMER** (1) ──→ (N) **FARMER_SCHEME**
11. **SCHEME_CATALOG** (1) ──→ (N) **FARMER_SCHEME**

---

## 📋 **ENTITY SUMMARY**

### Master Entities (4):
- FARMER
- CROP  
- SCHEME_CATALOG
- LAND_PARCEL (dependent on FARMER)

### Transactional Entities (13):
- SOIL_PROFILE
- WEATHER_DATA
- CROP_SEASON
- CROP_YIELD
- IRRIGATION
- PEST_OBSERVATION
- DISEASE_OBSERVATION
- INPUT_USAGE
- MARKET
- MARKET_PRICE
- RECOMMENDATION
- DISASTER
- REPORT

### Associative Entities (2):
- FARMER_SCHEME (links FARMER ↔ SCHEME_CATALOG)
- MARKET_PRICE (links MARKET ↔ CROP)

---

## 🎨 **RECOMMENDED OUTPUT**

**Filename:** `GeoFarmDB_ER_Diagram.png`  
**Location:** `backend/docs/GeoFarmDB_ER_Diagram.png`  
**Full Path:** `c:\Users\rdeek\Desktop\sem5\DBMA S\Geoform\backend\docs\GeoFarmDB_ER_Diagram.png`

**Dimensions:**
- Width: 3000px (for high quality)
- Height: 4000px (for full diagram)
- Format: PNG or SVG

---

## ✅ **QUICK START**

**FASTEST WAY:**

1. Open browser: https://mermaid.live/
2. Open file: `backend/docs/ER_DIAGRAM.md`
3. Copy code between ```mermaid markers
4. Paste in mermaid.live
5. Click "Download PNG"
6. Save as: `GeoFarmDB_ER_Diagram.png`

**Done!** Your ER diagram image is ready! 🎉

---

## 📸 **ALTERNATIVE: SCREENSHOT METHOD**

If online tools don't work:

1. Open VS Code
2. Install "Markdown Preview Mermaid Support" extension
3. Open `ER_DIAGRAM.md`
4. Preview the diagram
5. Use Windows Snipping Tool (Win+Shift+S)
6. Take screenshot of the diagram
7. Save as PNG

---

**Created:** November 16, 2026  
**File Path:** `backend/docs/ER_DIAGRAM_VISUAL_GUIDE.md`
