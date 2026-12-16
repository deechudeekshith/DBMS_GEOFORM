import { useState, useEffect } from 'react';
import { Database, Globe, Key, Server, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

export default function Settings() {
  const [systemHealth, setSystemHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchSystemHealth();
  }, []);

  const fetchSystemHealth = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:8000/api/health');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setSystemHealth(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'OK': return <CheckCircle className="text-green-600" size={20} />;
      case 'DEGRADED': return <AlertTriangle className="text-yellow-600" size={20} />;
      case 'ERROR': return <XCircle className="text-red-600" size={20} />;
      default: return <AlertTriangle className="text-gray-600" size={20} />;
    }
  };

  const getProviderStatus = (available) => {
    return available ? (
      <CheckCircle className="text-green-600" size={16} />
    ) : (
      <XCircle className="text-red-600" size={16} />
    );
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-gray-800">System Settings</h1>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-500 mt-2">Loading system status...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-gray-800">System Settings</h1>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="text-center text-red-600">
            <p className="font-medium">Failed to load system status</p>
            <p className="text-sm text-gray-500 mt-1">Error: {error}</p>
            <button 
              onClick={fetchSystemHealth}
              className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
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
        <h1 className="text-2xl font-bold text-gray-800">System Settings</h1>
        <button 
          onClick={fetchSystemHealth}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Refresh Status
        </button>
      </div>

      {/* System Status */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center gap-3 mb-4">
          <Server size={24} />
          <h2 className="text-lg font-semibold text-gray-800">System Status</h2>
        </div>
        
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium text-gray-700">Overall System</span>
              {getStatusIcon(systemHealth?.status)}
            </div>
            <p className="text-sm text-gray-600">{systemHealth?.status || 'Unknown'}</p>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium text-gray-700">Database (Oracle)</span>
              {getStatusIcon(systemHealth?.oracle?.status)}
            </div>
            <p className="text-sm text-gray-600">
              {systemHealth?.oracle?.status || 'Unknown'}
              {systemHealth?.crop_master_rows && (
                <span className="block text-xs text-gray-500 mt-1">
                  {systemHealth.crop_master_rows} crop records
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="mt-4 grid md:grid-cols-2 gap-4 text-sm text-gray-600">
          <div>
            <span className="font-medium text-gray-700">Server Time:</span>
            <p>{systemHealth?.server_time || 'Unknown'}</p>
          </div>
          <div>
            <span className="font-medium text-gray-700">Database Time:</span>
            <p>{systemHealth?.oracle?.server_time || 'Unknown'}</p>
          </div>
        </div>
      </div>

      {/* Data Providers */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center gap-3 mb-4">
          <Globe size={24} />
          <h2 className="text-lg font-semibold text-gray-800">Data Providers</h2>
        </div>
        
        <div className="space-y-4">
          {systemHealth?.providers && Object.entries(systemHealth.providers).map(([provider, status]) => (
            <div key={provider} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <h3 className="font-medium text-gray-800 capitalize">
                  {provider.replace(/_/g, ' ').replace('api key', 'API')}
                </h3>
                <p className="text-sm text-gray-600">
                  {provider === 'google_maps_server_key' && 'Google Maps, Places, Geocoding, Elevation'}
                  {provider === 'data_gov_api_key' && 'AGMARKNET Market Prices'}
                  {provider === 'soilgrids' && 'ISRIC SoilGrids Soil Data'}
                  {provider === 'open_meteo' && 'Open-Meteo Weather Data'}
                  {provider === 'nominatim' && 'OpenStreetMap Geocoding'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {typeof status === 'boolean' ? (
                  getProviderStatus(status)
                ) : (
                  <span className="text-sm px-2 py-1 bg-blue-100 text-blue-800 rounded">
                    {status}
                  </span>
                )}
                <span className="text-sm text-gray-500">
                  {typeof status === 'boolean' 
                    ? (status ? 'Configured' : 'Not Configured') 
                    : 'Available'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Application Information */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center gap-3 mb-4">
          <Key size={24} />
          <h2 className="text-lg font-semibold text-gray-800">Application Information</h2>
        </div>
        
        <div className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-medium text-gray-800 mb-2">Frontend</h3>
              <p className="text-sm text-gray-600">React + Vite</p>
              <p className="text-sm text-gray-600">Port: 5173</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-medium text-gray-800 mb-2">Backend</h3>
              <p className="text-sm text-gray-600">FastAPI + Python</p>
              <p className="text-sm text-gray-600">Port: 8000</p>
            </div>
          </div>
          
          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="font-medium text-blue-800 mb-2">Configuration Notes</h3>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Oracle database connection is required for full functionality</li>
              <li>• Google Maps API key enables enhanced mapping features</li>
              <li>• Data.gov.in API key provides official market prices</li>
              <li>• All external APIs have fallback modes when unavailable</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}