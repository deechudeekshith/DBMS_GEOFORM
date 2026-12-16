const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'src');

const dirs = [
  'components/layout',
  'components/common',
  'components/maps',
  'components/charts',
  'components/farmer',
  'components/parcel',
  'components/recommendations',
  'components/disaster',
  'pages',
  'services',
  'services/mock',
  'utils',
  'context'
];

dirs.forEach(d => {
  const dirPath = path.join(srcDir, d);
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
});

// App.jsx
const appContent = `import { BrowserRouter, Routes, Route } from 'react-router-dom';
import MainLayout from './components/layout/MainLayout';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Farmers from './pages/Farmers';
import FarmerDetails from './pages/FarmerDetails';
import Parcels from './pages/Parcels';
import ParcelDetails from './pages/ParcelDetails';
import CreateParcel from './pages/CreateParcel';
import GlobalMap from './pages/GlobalMap';
// other imports
import Soil from './pages/Soil';
import Weather from './pages/Weather';
import Crops from './pages/Crops';
import CropSeasons from './pages/CropSeasons';
import Yield from './pages/Yield';
import Irrigation from './pages/Irrigation';
import Pests from './pages/Pests';
import Diseases from './pages/Diseases';
import Inputs from './pages/Inputs';
import Markets from './pages/Markets';
import MarketPrices from './pages/MarketPrices';
import Schemes from './pages/Schemes';
import Recommendations from './pages/Recommendations';
import Disasters from './pages/Disasters';
import Reports from './pages/Reports';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="farmers" element={<Farmers />} />
          <Route path="farmers/:farmerId" element={<FarmerDetails />} />
          <Route path="parcels" element={<Parcels />} />
          <Route path="parcels/create" element={<CreateParcel />} />
          <Route path="parcels/:parcelId" element={<ParcelDetails />} />
          <Route path="map" element={<GlobalMap />} />
          <Route path="soil" element={<Soil />} />
          <Route path="weather" element={<Weather />} />
          <Route path="crops" element={<Crops />} />
          <Route path="crop-seasons" element={<CropSeasons />} />
          <Route path="yield" element={<Yield />} />
          <Route path="irrigation" element={<Irrigation />} />
          <Route path="pests" element={<Pests />} />
          <Route path="diseases" element={<Diseases />} />
          <Route path="inputs" element={<Inputs />} />
          <Route path="markets" element={<Markets />} />
          <Route path="market-prices" element={<MarketPrices />} />
          <Route path="schemes" element={<Schemes />} />
          <Route path="recommendations" element={<Recommendations />} />
          <Route path="disasters" element={<Disasters />} />
          <Route path="reports" element={<Reports />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
`;
fs.writeFileSync(path.join(srcDir, 'App.jsx'), appContent);

// MainLayout
const layoutContent = `import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

export default function MainLayout() {
  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden text-gray-900">
      <Sidebar />
      <div className="flex flex-col flex-1 w-full">
        <Header />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
`;
fs.writeFileSync(path.join(srcDir, 'components', 'layout', 'MainLayout.jsx'), layoutContent);

const pages = [
  'Dashboard', 'Login', 'Farmers', 'FarmerDetails', 'Parcels', 'ParcelDetails', 'CreateParcel',
  'GlobalMap', 'Soil', 'Weather', 'Crops', 'CropSeasons', 'Yield', 'Irrigation',
  'Pests', 'Diseases', 'Inputs', 'Markets', 'MarketPrices', 'Schemes',
  'Recommendations', 'Disasters', 'Reports', 'Analytics', 'Settings'
];

pages.forEach(p => {
  const content = `export default function ${p}() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold text-gray-800">${p}</h1>
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <p className="text-gray-500">Placeholder for ${p} content.</p>
      </div>
    </div>
  );
}`;
  fs.writeFileSync(path.join(srcDir, 'pages', `${p}.jsx`), content);
});

// Vite config
const viteConfig = `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss()
  ],
})
`;
fs.writeFileSync(path.join(__dirname, 'vite.config.js'), viteConfig);

// index.css
const cssContent = `@import "tailwindcss";

@theme {
  --color-primary-50: #f0fdf4;
  --color-primary-100: #dcfce7;
  --color-primary-500: #22c55e;
  --color-primary-600: #16a34a;
  --color-primary-700: #15803d;
}

body {
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
}
`;
fs.writeFileSync(path.join(srcDir, 'index.css'), cssContent);

console.log('Project setup completed.');
