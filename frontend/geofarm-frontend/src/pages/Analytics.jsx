import { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Users, MapPin, AlertTriangle, Leaf } from 'lucide-react';

export default function Analytics() {
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAnalyticsData();
  }, []);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:8000/api/analytics/dashboard');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setAnalyticsData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Analytics Dashboard</h1>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-500 mt-2">Loading analytics data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Analytics Dashboard</h1>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="text-center text-red-600">
            <p className="font-medium">Failed to load analytics data</p>
            <p className="text-sm text-gray-500 mt-1">Error: {error}</p>
            <button 
              onClick={fetchAnalyticsData}
              className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  const { overview, recent_activity, crop_distribution, regional_distribution, risk_summary } = analyticsData || {};

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Analytics Dashboard</h1>
        <button 
          onClick={fetchAnalyticsData}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Refresh
        </button>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Farmers</p>
              <p className="text-2xl font-bold text-gray-900">{overview?.total_farmers || 0}</p>
            </div>
            <Users className="text-blue-600" size={24} />
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Parcels</p>
              <p className="text-2xl font-bold text-gray-900">{overview?.total_parcels || 0}</p>
            </div>
            <MapPin className="text-green-600" size={24} />
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Area</p>
              <p className="text-2xl font-bold text-gray-900">{overview?.total_area_ha?.toFixed(1) || 0} ha</p>
            </div>
            <BarChart3 className="text-purple-600" size={24} />
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Implemented Recommendations</p>
              <p className="text-2xl font-bold text-gray-900">{overview?.implemented_recommendations || 0}</p>
            </div>
            <TrendingUp className="text-emerald-600" size={24} />
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Recent Activity (Last 30 Days)</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-blue-600 font-medium">New Farmers</p>
            <p className="text-2xl font-bold text-blue-800">{recent_activity?.new_farmers_30d || 0}</p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <p className="text-sm text-green-600 font-medium">New Parcels</p>
            <p className="text-2xl font-bold text-green-800">{recent_activity?.new_parcels_30d || 0}</p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Crop Distribution */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Leaf className="text-green-600" size={20} />
            Popular Crops (Current Year)
          </h2>
          {crop_distribution && crop_distribution.length > 0 ? (
            <div className="space-y-3">
              {crop_distribution.map((crop, index) => (
                <div key={crop.crop_name} className="flex justify-between items-center">
                  <span className="text-gray-700">{crop.crop_name}</span>
                  <div className="flex items-center gap-2">
                    <div className="bg-green-200 h-2 rounded-full" style={{ width: `${(crop.count / crop_distribution[0].count) * 100}px` }}></div>
                    <span className="text-sm text-gray-500 w-8">{crop.count}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">No crop data available</p>
          )}
        </div>

        {/* Regional Distribution */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <MapPin className="text-blue-600" size={20} />
            Regional Distribution
          </h2>
          {regional_distribution && regional_distribution.length > 0 ? (
            <div className="space-y-3">
              {regional_distribution.map((region) => (
                <div key={region.state} className="border-b border-gray-100 pb-2">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-medium text-gray-800">{region.state}</span>
                    <span className="text-sm text-gray-500">{region.parcel_count} parcels</span>
                  </div>
                  <div className="text-sm text-gray-600">
                    Total Area: {region.total_area} ha
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">No regional data available</p>
          )}
        </div>
      </div>

      {/* Risk Summary */}
      {risk_summary && risk_summary.length > 0 && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <AlertTriangle className="text-orange-600" size={20} />
            Current Risk Assessment
          </h2>
          <div className="grid md:grid-cols-4 gap-4">
            {risk_summary.map((risk) => {
              const getRiskColor = (level) => {
                switch (level) {
                  case 'CRITICAL': return 'bg-red-50 text-red-800 border-red-200';
                  case 'HIGH': return 'bg-orange-50 text-orange-800 border-orange-200';
                  case 'MEDIUM': return 'bg-yellow-50 text-yellow-800 border-yellow-200';
                  case 'LOW': return 'bg-green-50 text-green-800 border-green-200';
                  default: return 'bg-gray-50 text-gray-800 border-gray-200';
                }
              };
              
              return (
                <div key={risk.risk_level} className={`p-4 rounded-lg border ${getRiskColor(risk.risk_level)}`}>
                  <p className="text-sm font-medium mb-1">{risk.risk_level} Risk</p>
                  <p className="text-2xl font-bold">{risk.count}</p>
                  <p className="text-xs">Active threats</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}