# GeoFarm — Intelligent Geospatial Agricultural Decision Support Platform

This is the frontend component of the GeoFarm project, built as a modern, responsive single-page application (SPA). It acts as the presentation layer for the Oracle Database-backed system.

## 1. Project Description
GeoFarm provides an intuitive interface for farmers, agricultural officers, and administrators to interact with geospatial land parcel data, crop suitability intelligence, weather records, and risk assessments. This frontend is entirely decoupled from the backend and database, expecting to communicate via RESTful APIs.

## 2. Technologies
- **Framework**: React 19 + Vite
- **Styling**: Tailwind CSS v4 + Lucide React (Icons)
- **Routing**: React Router v7
- **HTTP Client**: Axios
- **Maps**: Google Maps JavaScript API + `@googlemaps/js-api-loader`
- **Geospatial Processing**: Turf.js (`@turf/turf`)
- **Forms & Validation**: React Hook Form + Zod
- **Charts**: Recharts

## 3. Installation

Ensure you have Node.js (v20+) installed.

\`\`\`bash
cd geofarm-frontend
npm install
\`\`\`

## 4. Environment Variables
Create a \`.env\` file in the root directory (use \`.env.example\` as a template):

\`\`\`env
VITE_API_BASE_URL=http://localhost:8000/api
VITE_GOOGLE_MAPS_API_KEY=YOUR_GOOGLE_MAPS_API_KEY_HERE
\`\`\`

## 5. Running Frontend
Start the Vite development server:
\`\`\`bash
npm run dev
\`\`\`
The application will be available at http://localhost:5173 (or another port provided by Vite).

## 6. Backend API Configuration
All API requests are routed through \`src/services/api.js\`, which utilizes the \`VITE_API_BASE_URL\` environment variable. When you integrate the frontend with your Python/Node backend, ensure the backend base URL matches this variable.

## 7. Google Maps Setup
The application heavily uses Google Maps for Land Parcel boundary selection (creating \`SDO_GEOMETRY\` compatible polygons) and global visualizations. You MUST provide a valid \`VITE_GOOGLE_MAPS_API_KEY\`.
The Maps component loads dynamically and falls back gracefully if the API key is invalid, though drawing capabilities will be disabled.

## 8. Folder Structure
\`\`\`text
src/
├── components/
│   ├── layout/       (Sidebar, Header, MainLayout)
│   ├── common/       (Loading, Badges, Tables)
│   ├── maps/         (ParcelBoundarySelector)
│   └── ...
├── pages/            (Dashboard, Login, CreateParcel, ParcelDetails, GlobalMap, etc.)
├── services/         (API integration layers for each DBMS entity)
│   ├── api.js        (Central Axios config)
│   └── mock/         (Mock data for development before backend is ready)
├── index.css         (Tailwind v4 entry)
└── App.jsx           (Router setup)
\`\`\`

## 9. API Service Architecture
Every database entity has a corresponding service file in \`src/services/\` (e.g., \`parcelService.js\`, \`soilService.js\`). This enforces a clear separation of concerns, ensuring components do not make direct HTTP requests.

## 10. Build Command
To create a production-ready optimized bundle:
\`\`\`bash
npm run build
\`\`\`

## 11. Production Deployment
The output \`dist/\` directory can be served via any static web server (Nginx, Apache, Vercel, Netlify). 

## 12. How to Merge with Backend
1. Place this entire folder in your monorepo (e.g. \`GeoFarm/frontend\`).
2. Run your backend server on its designated port (e.g., 8000).
3. Set \`VITE_API_BASE_URL=http://localhost:8000/api\`.
4. Ensure CORS is enabled on your backend to allow requests from the frontend origin.
5. In the backend, parse the JSON geometry array sent by the \`CreateParcel\` workflow and convert it to Oracle \`SDO_GEOMETRY\` for insertion.
