import { BrowserRouter, Routes, Route } from 'react-router-dom';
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
import Markets from './pages/Markets';
import MarketPrices from './pages/MarketPrices';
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
          <Route path="markets" element={<Markets />} />
          <Route path="market-prices" element={<MarketPrices />} />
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
