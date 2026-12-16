import { useState, useEffect } from 'react';
import { CloudRain, Thermometer, Droplet, Wind, MapPin, Search, Activity } from 'lucide-react';
import api from '../services/api';

export default function Weather() {
  const [weatherData, setWeatherData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('ALL');

  useEffect(() => {
    const fetchWeatherData = async () => {
      try {
        const response = await api.get('/weather-data');
        setWeatherData(response.data);
      } catch (err) {
        setError('Failed to fetch weather data');
        console.error('Weather fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchWeatherData();
  }, []);

  const filteredData = weatherData.filter(weather => {
    const matchesSearch = weather.village?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         weather.district?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'ALL' || weather.data_type === filterType;
    return matchesSearch && matchesType;
  });

  const dataTypes = [...new Set(weatherData.map(w => w.data_type).filter(Boolean))];

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Weather Data</h1>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-3 text-gray-600">Loading weather data...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Weather Data</h1>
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

  const getDataTypeColor = (dataType) => {
    switch (dataType) {
      case 'CURRENT': return 'bg-green-100 text-green-800';
      case 'FORECAST': return 'bg-blue-100 text-blue-800';
      case 'HISTORICAL': return 'bg-gray-100 text-gray-800';
      default: return 'bg-purple-100 text-purple-800';
    }
  };

  const getTemperatureColor = (temp) => {
    if (!temp) return 'text-gray-600';
    if (temp < 15) return 'text-blue-600';
    if (temp > 35) return 'text-red-600';
    return 'text-green-600';
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Weather Data</h1>
          <p className="text-gray-600">Monitor weather conditions across agricultural areas</p>
        </div>
        <div className="text-sm bg-blue-100 text-blue-800 px-3 py-2 rounded-lg font-semibold">
          {filteredData.length} weather records
        </div>
      </div>

      {/* Search and Filter */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="ALL">All Data Types</option>
          {dataTypes.map(type => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
      </div>

      {/* Weather Cards */}
      {filteredData.length === 0 ? (
        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 text-center">
          <CloudRain size={48} className="mx-auto text-gray-400 mb-4" />
          <p className="text-gray-600">
            {searchTerm || filterType !== 'ALL' 
              ? 'No weather data found matching your criteria.' 
              : 'No weather data available.'}
          </p>
          {(searchTerm || filterType !== 'ALL') && (
            <button
              onClick={() => {
                setSearchTerm('');
                setFilterType('ALL');
              }}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              Clear Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredData.map((weather) => (
            <div
              key={weather.weather_id}
              className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow overflow-hidden"
            >
              {/* Header */}
              <div className="p-4 bg-gradient-to-r from-blue-50 to-cyan-50 border-b border-blue-200">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <MapPin size={16} className="text-gray-500" />
                      <h3 className="font-bold text-gray-800">{weather.village}, {weather.district}</h3>
                    </div>
                    <p className="text-sm text-gray-600">Parcel #{weather.parcel_id}</p>
                  </div>
                  <div className="ml-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getDataTypeColor(weather.data_type)}`}>
                      {weather.data_type || 'Unknown'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="p-4">
                {/* Main Weather Info */}
                <div className="flex items-center gap-4 mb-4">
                  <div className="flex items-center gap-2">
                    <Thermometer size={24} className={getTemperatureColor(weather.temperature)} />
                    <div>
                      <p className="text-2xl font-bold text-gray-800">
                        {weather.temperature !== null ? `${weather.temperature}°C` : 'N/A'}
                      </p>
                      <p className="text-xs text-gray-500">Temperature</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <CloudRain size={20} className="text-blue-500" />
                    <div>
                      <p className="text-lg font-bold text-blue-600">
                        {weather.rainfall !== null ? `${weather.rainfall}mm` : 'N/A'}
                      </p>
                      <p className="text-xs text-gray-500">Rainfall</p>
                    </div>
                  </div>
                </div>

                {/* Additional Weather Info */}
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Droplet size={16} className="text-cyan-500" />
                    <div>
                      <p className="text-xs text-gray-500">Humidity</p>
                      <p className="font-semibold text-gray-800">
                        {weather.humidity !== null ? `${weather.humidity}%` : 'N/A'}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Wind size={16} className="text-gray-500" />
                    <div>
                      <p className="text-xs text-gray-500">Wind Speed</p>
                      <p className="font-semibold text-gray-800">
                        {weather.wind_speed !== null ? `${weather.wind_speed} km/h` : 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Footer Info */}
                <div className="mt-4 pt-4 border-t border-gray-100 space-y-2 text-sm">
                  {weather.record_date && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Record Date:</span>
                      <span className="font-medium">
                        {new Date(weather.record_date).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-500">Data Source:</span>
                    <span className="text-xs text-gray-400">{weather.source || 'N/A'}</span>
                  </div>
                  {weather.confidence && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Confidence:</span>
                      <span className="text-xs font-semibold text-green-600">
                        {(weather.confidence * 100).toFixed(0)}%
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}