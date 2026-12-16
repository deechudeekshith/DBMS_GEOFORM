import { useState, useEffect } from 'react';
import { Activity, Droplet, Leaf, MapPin, Search, Filter } from 'lucide-react';
import api from '../services/api';

export default function Soil() {
  const [soilData, setSoilData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchSoilData = async () => {
      try {
        const response = await api.get('/soil-profiles');
        setSoilData(response.data);
      } catch (err) {
        setError('Failed to fetch soil data');
        console.error('Soil fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchSoilData();
  }, []);

  const filteredData = soilData.filter(soil =>
    soil.village?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    soil.district?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    soil.soil_type?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Soil Analysis</h1>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-600"></div>
            <span className="ml-3 text-gray-600">Loading soil data...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Soil Analysis</h1>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="text-center py-12">
            <Activity size={48} className="mx-auto text-red-500 mb-4" />
            <p className="text-red-600 font-semibold">{error}</p>
            <button 
              onClick={() => window.location.reload()} 
              className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  const getSoilTypeColor = (soilType) => {
    if (!soilType) return 'bg-gray-100 text-gray-800';
    const type = soilType.toLowerCase();
    if (type.includes('clay')) return 'bg-orange-100 text-orange-800';
    if (type.includes('sand')) return 'bg-yellow-100 text-yellow-800';
    if (type.includes('loam')) return 'bg-green-100 text-green-800';
    if (type.includes('silt')) return 'bg-blue-100 text-blue-800';
    return 'bg-purple-100 text-purple-800';
  };

  const getPhStatus = (ph) => {
    if (!ph) return { status: 'Unknown', color: 'text-gray-500' };
    if (ph < 6.0) return { status: 'Acidic', color: 'text-red-600' };
    if (ph > 7.5) return { status: 'Alkaline', color: 'text-blue-600' };
    return { status: 'Neutral', color: 'text-green-600' };
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Soil Analysis</h1>
          <p className="text-gray-600">Monitor soil profiles and chemical properties across parcels</p>
        </div>
        <div className="text-sm bg-yellow-100 text-yellow-800 px-3 py-2 rounded-lg font-semibold">
          {filteredData.length} soil profiles
        </div>
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div className="relative">
          <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by location or soil type..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Soil Profiles */}
      {filteredData.length === 0 ? (
        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 text-center">
          <Leaf size={48} className="mx-auto text-gray-400 mb-4" />
          <p className="text-gray-600">
            {searchTerm ? 'No soil profiles found matching your search.' : 'No soil profile data available.'}
          </p>
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="mt-4 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition"
            >
              Clear Search
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredData.map((soil) => {
            const phStatus = getPhStatus(soil.ph);
            return (
              <div
                key={soil.soil_profile_id}
                className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow overflow-hidden"
              >
                {/* Header */}
                <div className="p-4 bg-gradient-to-r from-yellow-50 to-orange-50 border-b border-yellow-200">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <MapPin size={16} className="text-gray-500" />
                        <h3 className="font-bold text-gray-800">{soil.village}, {soil.district}</h3>
                      </div>
                      <p className="text-sm text-gray-600">Parcel #{soil.parcel_id}</p>
                    </div>
                    <div className="ml-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getSoilTypeColor(soil.soil_type)}`}>
                        {soil.soil_type || 'Unknown Type'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="p-4">
                  {/* Soil Properties */}
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="text-center p-3 bg-yellow-50/50 rounded-lg border border-yellow-100">
                      <p className="text-xs text-gray-500 mb-1">pH Level</p>
                      <p className="text-2xl font-bold text-gray-800">{soil.ph ?? '-'}</p>
                      <p className={`text-xs font-semibold ${phStatus.color}`}>{phStatus.status}</p>
                    </div>
                    <div className="text-center p-3 bg-green-50/50 rounded-lg border border-green-100">
                      <p className="text-xs text-gray-500 mb-1">Organic Carbon</p>
                      <p className="text-2xl font-bold text-green-700">{soil.organic_carbon !== null && soil.organic_carbon !== undefined ? `${soil.organic_carbon}%` : '-'}</p>
                      <p className="text-xs text-gray-500">Mass fraction</p>
                    </div>
                  </div>

                  {/* Nutrients & Lab Observation */}
                  <div className="bg-gray-50 rounded-lg p-3 mb-4">
                    <div className="flex justify-between items-center mb-2">
                      <p className="text-xs font-semibold text-gray-700">Observed Nutrients</p>
                      <span className="text-[10px] text-gray-400">ISRIC SoilGrids</span>
                    </div>
                    <div className="flex items-center justify-between text-xs py-1 border-b border-gray-200">
                      <span className="font-medium text-gray-700">Total Nitrogen (N):</span>
                      <span className="font-bold text-green-700">{soil.nitrogen !== null && soil.nitrogen !== undefined ? `${soil.nitrogen} g/kg` : 'Pending test'}</span>
                    </div>
                    {soil.phosphorus !== null && soil.phosphorus !== undefined && (
                      <div className="flex items-center justify-between text-xs py-1 border-b border-gray-200">
                        <span className="font-medium text-gray-700">Available Phosphorus (P):</span>
                        <span className="font-bold text-orange-700">{soil.phosphorus} mg/kg</span>
                      </div>
                    )}
                    {soil.potassium !== null && soil.potassium !== undefined && (
                      <div className="flex items-center justify-between text-xs py-1 border-b border-gray-200">
                        <span className="font-medium text-gray-700">Available Potassium (K):</span>
                        <span className="font-bold text-purple-700">{soil.potassium} mg/kg</span>
                      </div>
                    )}
                    {soil.moisture !== null && soil.moisture !== undefined && (
                      <div className="flex items-center justify-between text-xs py-1 border-b border-gray-200">
                        <span className="font-medium text-gray-700">Soil Moisture:</span>
                        <span className="font-bold text-blue-700">{soil.moisture}%</span>
                      </div>
                    )}
                    {soil.phosphorus === null && soil.potassium === null && (
                      <p className="text-[11px] text-gray-500 mt-2 italic">
                        * P, K & Field Moisture are not modeled by satellite; add via soil lab report.
                      </p>
                    )}
                  </div>

                  {/* Additional Properties */}
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Organic Carbon:</span>
                      <span className="font-medium">{soil.organic_carbon || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Data Source:</span>
                      <span className="text-xs text-gray-400">{soil.source || 'N/A'}</span>
                    </div>
                    {soil.sample_date && (
                      <div className="flex justify-between">
                        <span className="text-gray-500">Sample Date:</span>
                        <span className="text-xs text-gray-400">
                          {new Date(soil.sample_date).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}