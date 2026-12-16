import { useState, useEffect } from 'react';
import { Sprout, Leaf, Calendar, Droplet, Activity, Search } from 'lucide-react';
import api from '../services/api';

export default function Crops() {
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('ALL');

  useEffect(() => {
    const fetchCrops = async () => {
      try {
        const response = await api.get('/crops');
        setCrops(response.data);
      } catch (err) {
        setError('Failed to fetch crops data');
        console.error('Crops fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchCrops();
  }, []);

  const filteredCrops = crops.filter(crop => {
    const matchesSearch = crop.crop_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         crop.scientific_name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'ALL' || crop.crop_type === filterType;
    return matchesSearch && matchesType;
  });

  const cropTypes = [...new Set(crops.map(c => c.crop_type).filter(Boolean))];

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Crops</h1>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
            <span className="ml-3 text-gray-600">Loading crops data...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Crops</h1>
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

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Crop Database</h1>
          <p className="text-gray-600">Browse all supported crops with detailed agricultural information</p>
        </div>
        <div className="text-sm bg-green-100 text-green-800 px-3 py-2 rounded-lg font-semibold">
          {filteredCrops.length} of {crops.length} crops
        </div>
      </div>

      {/* Search and Filter */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by crop name or scientific name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
        >
          <option value="ALL">All Seasons</option>
          {cropTypes.map(type => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
      </div>

      {/* Crops Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCrops.map((crop) => (
          <div
            key={crop.crop_id}
            className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 bg-gradient-to-r from-green-50 to-green-100 border-b border-green-200">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="font-bold text-gray-800 text-lg">{crop.crop_name}</h3>
                  <p className="text-sm text-gray-600 italic">{crop.scientific_name || 'Scientific name not available'}</p>
                </div>
                <div className="ml-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                    crop.crop_type === 'Kharif' 
                      ? 'bg-blue-100 text-blue-800'
                      : crop.crop_type === 'Rabi'
                      ? 'bg-orange-100 text-orange-800' 
                      : 'bg-purple-100 text-purple-800'
                  }`}>
                    {crop.crop_type || 'Unknown'}
                  </span>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="p-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Calendar size={16} className="text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Growing Period</p>
                    <p className="font-semibold text-gray-800">{crop.growing_duration || 'N/A'} days</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Droplet size={16} className="text-blue-400" />
                  <div>
                    <p className="text-xs text-gray-500">Water Need</p>
                    <p className="font-semibold text-gray-800">{crop.water_requirement || 'N/A'} mm</p>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-100">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-xs text-gray-500">Suitability Score</p>
                    <p className="font-bold text-lg text-green-600">{crop.suitability_score || 'N/A'}%</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500">pH Range</p>
                    <p className="font-semibold text-gray-800">
                      {crop.min_ph && crop.max_ph ? `${crop.min_ph} - ${crop.max_ph}` : 'N/A'}
                    </p>
                  </div>
                </div>
              </div>

              {crop.suitable_soil_type && (
                <div className="mt-3 p-2 bg-yellow-50 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">Suitable Soil</p>
                  <p className="text-sm font-medium text-yellow-800">{crop.suitable_soil_type}</p>
                </div>
              )}

              {crop.temperature_requirement && (
                <div className="mt-2 p-2 bg-blue-50 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">Temperature Range</p>
                  <p className="text-sm font-medium text-blue-800">{crop.temperature_requirement}</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {filteredCrops.length === 0 && searchTerm && (
        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 text-center">
          <Leaf size={48} className="mx-auto text-gray-400 mb-4" />
          <p className="text-gray-600">No crops found matching your search criteria.</p>
          <button
            onClick={() => setSearchTerm('')}
            className="mt-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
          >
            Clear Search
          </button>
        </div>
      )}
    </div>
  );
}