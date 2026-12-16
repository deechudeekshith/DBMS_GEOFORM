import { useState, useEffect } from 'react';
import { MapPin, Clock, Navigation, Search, Activity, Store } from 'lucide-react';
import api from '../services/api';

export default function Markets() {
  const [marketsData, setMarketsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchMarketsData = async () => {
      try {
        const response = await api.get('/markets');
        setMarketsData(response.data);
      } catch (err) {
        setError('Failed to fetch markets data');
        console.error('Markets fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchMarketsData();
  }, []);

  const filteredData = marketsData.filter(market =>
    market.market_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    market.district?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    market.state?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    market.parcel_village?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Markets</h1>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
            <span className="ml-3 text-gray-600">Loading markets data...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Markets</h1>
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

  const getDistanceColor = (distance) => {
    if (!distance) return 'text-gray-600';
    if (distance < 10) return 'text-green-600';
    if (distance < 25) return 'text-yellow-600';
    return 'text-red-600';
  };

  const formatTravelTime = (minutes) => {
    if (!minutes) return 'N/A';
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}min`;
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Agricultural Markets</h1>
          <p className="text-gray-600">Discover nearby markets and their accessibility from farm locations</p>
        </div>
        <div className="text-sm bg-green-100 text-green-800 px-3 py-2 rounded-lg font-semibold">
          {filteredData.length} markets
        </div>
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div className="relative">
          <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by market name or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Markets Grid */}
      {filteredData.length === 0 ? (
        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 text-center">
          <Store size={48} className="mx-auto text-gray-400 mb-4" />
          <p className="text-gray-600">
            {searchTerm ? 'No markets found matching your search.' : 'No market data available.'}
          </p>
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="mt-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
            >
              Clear Search
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredData.map((market) => (
            <div
              key={market.market_id}
              className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow overflow-hidden"
            >
              {/* Header */}
              <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 border-b border-green-200">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Store size={18} className="text-green-600" />
                      <h3 className="font-bold text-gray-800 text-lg">{market.market_name}</h3>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <MapPin size={14} className="text-gray-400" />
                      <span>{market.district}, {market.state}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="p-4">
                {/* Distance and Travel Info */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <Navigation size={16} className="text-gray-500" />
                      <p className="text-xs text-gray-500 font-semibold">DISTANCE</p>
                    </div>
                    <p className={`text-xl font-bold ${getDistanceColor(market.distance_km)}`}>
                      {market.distance_km ? `${market.distance_km} km` : 'N/A'}
                    </p>
                  </div>
                  
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <Clock size={16} className="text-gray-500" />
                      <p className="text-xs text-gray-500 font-semibold">TRAVEL TIME</p>
                    </div>
                    <p className="text-lg font-bold text-gray-800">
                      {formatTravelTime(market.travel_time)}
                    </p>
                  </div>
                </div>

                {/* Connection Info */}
                <div className="space-y-3">
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <p className="text-xs font-semibold text-blue-900 mb-2">Connected to Parcel</p>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-blue-800">#{market.parcel_id}</span>
                      <span className="text-sm text-blue-700">{market.parcel_village}</span>
                    </div>
                  </div>

                  {/* Coordinates if available */}
                  {market.latitude && market.longitude && (
                    <div className="text-sm space-y-1">
                      <p className="text-gray-500 font-medium">Location Coordinates:</p>
                      <p className="text-xs text-gray-600 font-mono">
                        {parseFloat(market.latitude).toFixed(4)}, {parseFloat(market.longitude).toFixed(4)}
                      </p>
                    </div>
                  )}

                  {/* Data Source */}
                  <div className="pt-2 border-t border-gray-100">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">Distance Source:</span>
                      <span className="text-gray-400">{market.distance_source || 'N/A'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Summary Stats */}
      {filteredData.length > 0 && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-800 mb-4">Market Analysis Summary</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-green-600">
                {filteredData.filter(m => m.distance_km && m.distance_km < 10).length}
              </p>
              <p className="text-sm text-gray-600">Within 10km</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-yellow-600">
                {filteredData.filter(m => m.distance_km && m.distance_km >= 10 && m.distance_km < 25).length}
              </p>
              <p className="text-sm text-gray-600">10-25km away</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-red-600">
                {filteredData.filter(m => m.distance_km && m.distance_km >= 25).length}
              </p>
              <p className="text-sm text-gray-600">Over 25km</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-blue-600">
                {filteredData.filter(m => m.travel_time).length}
              </p>
              <p className="text-sm text-gray-600">With travel data</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}