import { useState, useEffect, useCallback } from 'react';
import * as turf from '@turf/turf';
import { Trash2, Undo, CheckCircle, AlertCircle } from 'lucide-react';
import { MapContainer, TileLayer, Polygon, CircleMarker, useMapEvents, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

// Component to handle map clicks
function MapEvents({ onMapClick, mode, pointsCount, targetPoints }) {
  useMapEvents({
    click(e) {
      if (mode === 'SELECT_MODE') {
        alert("Please select a drawing mode first.");
        return;
      }
      if (mode === 'DRAWING_EXACT' && pointsCount >= targetPoints) {
        return;
      }
      if (mode === 'DRAWING_ADD_MORE' && pointsCount >= 15) {
        alert("Maximum 15 points allowed.");
        return;
      }
      onMapClick({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

// Component to handle geolocation on start
function LocationMarker() {
  const map = useMap();
  useEffect(() => {
    map.locate().on("locationfound", function (e) {
      map.flyTo(e.latlng, 16);
    });
  }, [map]);
  return null;
}

export default function ParcelBoundarySelector({ onComplete, onCancel }) {
  const [mode, setMode] = useState('SELECT_MODE');
  const [targetPoints, setTargetPoints] = useState(4);
  const [points, setPoints] = useState([]);
  const [stats, setStats] = useState({ area: 0, perimeter: 0 });

  const handleMapClick = useCallback((latLng) => {
    setPoints(prev => {
      const newPoints = [...prev, latLng];
      updateStats(newPoints);
      return newPoints;
    });
  }, []);

  const updateStats = (newPoints) => {
    if (newPoints.length >= 3) {
      try {
        const closedPoints = [...newPoints, newPoints[0]];
        const coordinates = [closedPoints.map(p => [p.lng, p.lat])];
        const turfPolygon = turf.polygon(coordinates);
        
        const areaSqMeters = turf.area(turfPolygon);
        const areaHectares = areaSqMeters / 10000;
        const perimeterKm = turf.length(turfPolygon, {units: 'kilometers'});
        
        setStats({
          area: areaHectares.toFixed(2),
          perimeter: perimeterKm.toFixed(2),
        });
      } catch (err) {
        console.error("Turf calculation error", err);
      }
    } else {
      setStats({ area: 0, perimeter: 0 });
    }
  };

  const undoLastPoint = () => {
    setPoints(prev => {
      const newPoints = prev.slice(0, -1);
      updateStats(newPoints);
      return newPoints;
    });
  };

  const clearBoundary = () => {
    setPoints([]);
    setStats({ area: 0, perimeter: 0 });
  };

  const finishBoundary = () => {
    if (points.length < 4) {
      alert("Please select at least 4 boundary points.");
      return;
    }
    if (points.length > 15) {
      alert("Maximum 15 points allowed.");
      return;
    }

    onComplete({
      points: points.map(p => [p.lng, p.lat]),
      area: stats.area,
      perimeter: stats.perimeter,
      center: getCenter(points)
    });
  };

  const getCenter = (pts) => {
    if (!pts.length) return { lat: 0, lng: 0 };
    let sumLat = 0, sumLng = 0;
    pts.forEach(p => { sumLat += p.lat; sumLng += p.lng; });
    return {
      lat: sumLat / pts.length,
      lng: sumLng / pts.length
    };
  };

  const polygonPositions = points.map(p => [p.lat, p.lng]);

  return (
    <div className="flex flex-col h-[700px] border border-gray-200 rounded-xl overflow-hidden shadow-sm">
      <div className="bg-white p-4 border-b border-gray-200 flex justify-between items-center z-10 shadow-sm relative">
        <div>
          <h3 className="font-semibold text-gray-800 flex items-center gap-2">
            Select Land Boundary
          </h3>
          <p className="text-xs text-gray-500">
            Select 4 to 15 points to form your farm boundary.
          </p>
        </div>
        <button onClick={onCancel} className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm hover:bg-gray-50 transition">
          Cancel
        </button>
      </div>

      {mode === 'SELECT_MODE' && (
        <div className="p-4 bg-gray-50 border-b border-gray-200 flex flex-col gap-4 z-10">
          <p className="font-semibold text-gray-800">How would you like to draw?</p>
          <div className="flex gap-4">
            <button 
              onClick={() => { setMode('DRAWING_ADD_MORE'); clearBoundary(); }}
              className="flex-1 bg-white border border-green-500 rounded-lg p-4 hover:bg-green-50 transition shadow-sm text-left"
            >
              <h4 className="font-bold text-green-700 mb-1">Mode A: Add More</h4>
              <p className="text-sm text-gray-600">Click freely to add points (up to 15). Finish anytime after 4 points.</p>
            </button>
            <div className="flex-1 bg-white border border-blue-500 rounded-lg p-4 hover:bg-blue-50 transition shadow-sm flex flex-col gap-2">
              <h4 className="font-bold text-blue-700">Mode B: Exact Number</h4>
              <p className="text-sm text-gray-600">Choose exactly how many points your polygon will have.</p>
              <select 
                value={targetPoints} 
                onChange={(e) => setTargetPoints(Number(e.target.value))}
                className="mt-auto border border-gray-300 rounded p-1 w-full"
              >
                {[4,5,6,7,8,9,10,11,12,13,14,15].map(n => <option key={n} value={n}>{n} Points</option>)}
              </select>
              <button 
                onClick={() => { setMode('DRAWING_EXACT'); clearBoundary(); }}
                className="bg-blue-600 text-white rounded py-1 mt-2 text-sm font-bold hover:bg-blue-700"
              >
                Start Exact Drawing
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 relative flex">
        {mode !== 'SELECT_MODE' && (
          <div className="w-64 bg-white border-r border-gray-200 overflow-y-auto flex flex-col z-[400] relative shadow-xl">
            <div className="p-4 border-b border-gray-200 bg-gray-50">
              <h4 className="font-bold text-gray-800">
                {mode === 'DRAWING_EXACT' ? `Exact Mode: ${targetPoints} Points` : 'Add More Mode'}
              </h4>
              <button onClick={() => setMode('SELECT_MODE')} className="text-xs text-blue-600 hover:underline mt-1">Change Mode</button>
            </div>
            
            <div className="p-4 flex-1">
              <p className="text-xs text-gray-500 mb-2 font-semibold uppercase tracking-wider">Boundary Points</p>
              {points.map((p, i) => (
                <div key={i} className="text-xs border-b border-gray-100 py-2 flex gap-2">
                  <span className="font-bold text-gray-700 w-6">P{i+1}:</span>
                  <span className="text-gray-500 truncate">{p.lat.toFixed(5)}, {p.lng.toFixed(5)}</span>
                </div>
              ))}
              {points.length === 0 && <p className="text-sm text-gray-400 italic">Click on map to add Point 1</p>}
            </div>

            <div className="p-4 border-t border-gray-200 bg-gray-50 flex flex-col gap-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Points:</span>
                <span className="font-bold">{points.length} {mode === 'DRAWING_EXACT' ? `/ ${targetPoints}` : '/ 15'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Area:</span>
                <span className="font-bold text-green-700">{stats.area} ha</span>
              </div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-500">Perim:</span>
                <span className="font-bold text-green-700">{stats.perimeter} km</span>
              </div>
              
              <div className="grid grid-cols-2 gap-2">
                <button onClick={undoLastPoint} disabled={points.length===0} className="col-span-1 border border-gray-300 rounded text-xs py-2 disabled:opacity-50">Undo</button>
                <button onClick={clearBoundary} disabled={points.length===0} className="col-span-1 border border-red-300 text-red-600 rounded text-xs py-2 disabled:opacity-50">Clear</button>
              </div>
              
              {mode === 'DRAWING_EXACT' ? (
                <button 
                  onClick={finishBoundary}
                  disabled={points.length !== targetPoints}
                  className={`mt-2 py-3 rounded-lg text-sm font-bold text-white transition flex justify-center items-center gap-2 ${points.length === targetPoints ? 'bg-green-600 hover:bg-green-700 shadow-md' : 'bg-gray-400 cursor-not-allowed'}`}
                >
                  <CheckCircle size={16} /> Complete Boundary
                </button>
              ) : (
                <button 
                  onClick={finishBoundary}
                  disabled={points.length < 4}
                  className={`mt-2 py-3 rounded-lg text-sm font-bold text-white transition flex justify-center items-center gap-2 ${points.length >= 4 ? 'bg-green-600 hover:bg-green-700 shadow-md' : 'bg-gray-400 cursor-not-allowed'}`}
                >
                  <CheckCircle size={16} /> Complete Boundary
                </button>
              )}
            </div>
          </div>
        )}
        
        {mode !== 'SELECT_MODE' && points.length > 0 && (
          <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm p-3 rounded-lg shadow-lg border border-gray-200 z-[400] w-48 pointer-events-none">
            <h5 className="text-xs font-bold text-gray-700 uppercase border-b border-gray-200 pb-1 mb-2">Live Boundary Status</h5>
            <div className="space-y-1 text-xs">
              <div className="flex justify-between"><span className="text-gray-500">Points:</span><span className="font-bold">{points.length} {mode==='DRAWING_EXACT'?`/ ${targetPoints}`:'/ 15'}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Area:</span><span className="font-bold text-green-700">{stats.area} ha</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Perim:</span><span className="font-bold text-green-700">{stats.perimeter} km</span></div>
              <div className="flex justify-between mt-1"><span className="text-gray-500">Lat:</span><span className="text-gray-700">{points[points.length-1].lat.toFixed(6)}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Lng:</span><span className="text-gray-700">{points[points.length-1].lng.toFixed(6)}</span></div>
            </div>
          </div>
        )}

        <div className="flex-1 h-full w-full relative z-[100]">
          <MapContainer 
            center={[20.5937, 78.9629]} // India Center
            zoom={5} 
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <LocationMarker />
            <MapEvents 
              onMapClick={handleMapClick} 
              mode={mode} 
              pointsCount={points.length} 
              targetPoints={targetPoints} 
            />
            
            {points.map((p, idx) => (
              <CircleMarker 
                key={idx} 
                center={[p.lat, p.lng]} 
                radius={5} 
                pathOptions={{ color: '#22c55e', fillColor: '#22c55e', fillOpacity: 1 }} 
              />
            ))}
            
            {polygonPositions.length >= 2 && (
              <Polygon 
                positions={polygonPositions} 
                pathOptions={{ color: '#22c55e', fillColor: '#22c55e', fillOpacity: 0.3 }} 
              />
            )}
          </MapContainer>
        </div>
      </div>
    </div>
  );
}
