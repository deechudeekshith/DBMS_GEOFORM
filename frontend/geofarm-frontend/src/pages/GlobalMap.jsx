import { useState } from 'react';
import { MapPin, Search } from 'lucide-react';
import api from '../services/api';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icons in Leaflet with Webpack/Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Component to handle map bounds and interactions
function MapController({ parcels, selectedParcel }) {
  const map = useMap();
  
  // Fly to selected parcel
  if (selectedParcel && selectedParcel.latitude && selectedParcel.longitude) {
    map.flyTo([parseFloat(selectedParcel.latitude), parseFloat(selectedParcel.longitude)], 16);
  } else if (parcels.length > 0) {
    // Fit bounds for all parcels
    const bounds = L.latLngBounds(parcels.filter(p => p.latitude && p.longitude).map(p => [parseFloat(p.latitude), parseFloat(p.longitude)]));
    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }

  return null;
}

export default function GlobalMap() {
  const [farmerId, setFarmerId] = useState('');
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedParcel, setSelectedParcel] = useState(null);

  const searchParcels = async () => {
    if (!farmerId) return;
    setLoading(true);
    setSelectedParcel(null);
    
    try {
      const res = await api.get(`/farmers/${farmerId}/parcels`);
      setParcels(res.data);
      if (res.data.length === 0) {
        alert("No parcels found for this farmer.");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to load parcels. Make sure the Farmer ID exists.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] -m-6 relative">
      {/* Floating Panel */}
      <div className="absolute top-24 left-10 z-[1000] bg-white p-4 rounded-xl shadow-lg border border-gray-200 w-80">
        <h2 className="font-bold text-gray-800 mb-2 flex items-center gap-2">
          <MapPin size={18} className="text-green-600"/> 
          Global Map
        </h2>
        <p className="text-xs text-gray-500 mb-4">
          View spatial distribution of agricultural assets.
        </p>
        
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Search by Farmer ID</label>
            <div className="flex gap-2">
              <input 
                type="text" 
                value={farmerId}
                onChange={(e) => setFarmerId(e.target.value)}
                placeholder="e.g. 1" 
                className="flex-1 border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:border-green-500"
                onKeyDown={(e) => e.key === 'Enter' && searchParcels()}
              />
              <button 
                onClick={searchParcels}
                disabled={loading}
                className="bg-green-600 hover:bg-green-700 text-white p-1.5 rounded disabled:opacity-50"
              >
                <Search size={18} />
              </button>
            </div>
          </div>
          
          <div className="pt-2 border-t border-gray-100">
             <p className="text-xs text-gray-500 font-medium">Results ({parcels.length})</p>
             <div className="max-h-64 overflow-y-auto mt-2 space-y-2">
               {parcels.map(p => (
                 <div key={p.parcel_id} className="text-xs p-2 bg-gray-50 border border-gray-100 rounded hover:bg-green-50 transition cursor-pointer"
                      onClick={() => setSelectedParcel(p)}>
                   <span className="font-bold text-gray-800">Parcel #{p.parcel_id}</span>
                   <p className="text-gray-500 mt-0.5 truncate">{p.village}, {p.district}</p>
                 </div>
               ))}
             </div>
          </div>
        </div>
      </div>
      
      <div className="flex-1 w-full bg-gray-100 relative z-[100]">
        <MapContainer 
          center={[20.5937, 78.9629]} 
          zoom={5} 
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapController parcels={parcels} selectedParcel={selectedParcel} />
          
          {parcels.map(p => {
            if (!p.latitude || !p.longitude) return null;
            return (
              <Marker key={p.parcel_id} position={[parseFloat(p.latitude), parseFloat(p.longitude)]}>
                <Popup>
                  <div className="p-1">
                    <h3 className="font-bold mb-1">Parcel #{p.parcel_id}</h3>
                    <p className="text-sm m-0"><strong>Area:</strong> {p.area} ha</p>
                    <p className="text-sm m-0"><strong>Location:</strong> {p.village}, {p.district}, {p.state}</p>
                    <a href={`/parcels/${p.parcel_id}`} className="text-green-600 font-bold block mt-2 hover:underline">View Details →</a>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>
    </div>
  );
}