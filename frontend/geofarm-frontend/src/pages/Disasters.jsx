import { useState, useEffect } from 'react';

export default function Disasters() {
  const [disasters, setDisasters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDisasters();
  }, []);

  const fetchDisasters = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:8000/api/disasters');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setDisasters(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getRiskLevelBadge = (level) => {
    const levelColors = {
      'LOW': 'bg-green-100 text-green-800',
      'MEDIUM': 'bg-yellow-100 text-yellow-800',
      'HIGH': 'bg-orange-100 text-orange-800',
      'CRITICAL': 'bg-red-100 text-red-800'
    };
    return levelColors[level] || 'bg-gray-100 text-gray-800';
  };

  const getCategoryBadge = (category) => {
    const categoryColors = {
      'WEATHER': 'bg-blue-100 text-blue-800',
      'PEST': 'bg-purple-100 text-purple-800',
      'DISEASE': 'bg-red-100 text-red-800',
      'SOIL': 'bg-yellow-100 text-yellow-800',
      'MARKET': 'bg-green-100 text-green-800',
      'ENVIRONMENTAL': 'bg-cyan-100 text-cyan-800'
    };
    return categoryColors[category] || 'bg-gray-100 text-gray-800';
  };

  const getStatusBadge = (status) => {
    const statusColors = {
      'PREDICTED': 'bg-blue-100 text-blue-800',
      'ACTIVE': 'bg-red-100 text-red-800',
      'RESOLVED': 'bg-green-100 text-green-800',
      'MONITORING': 'bg-yellow-100 text-yellow-800'
    };
    return statusColors[status] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Disaster Risk Assessment</h1>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-500 mt-2">Loading disaster assessments...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Disaster Risk Assessment</h1>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="text-center text-red-600">
            <p className="font-medium">Failed to load disaster assessments</p>
            <p className="text-sm text-gray-500 mt-1">Error: {error}</p>
            <button 
              onClick={fetchDisasters}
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
    <div className="flex flex-col gap-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Disaster Risk Assessment</h1>
        <button 
          onClick={fetchDisasters}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Refresh
        </button>
      </div>

      {disasters.length === 0 ? (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
          <p className="text-gray-500">No disaster risks currently identified.</p>
          <p className="text-sm text-gray-400 mt-1">
            Risk assessments will appear here based on weather patterns and regional data.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {disasters.map((disaster) => (
            <div key={disaster.disaster_id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-start mb-4">
                <div className="flex gap-2 flex-wrap">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getCategoryBadge(disaster.disaster_category)}`}>
                    {disaster.disaster_category}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getRiskLevelBadge(disaster.risk_level)}`}>
                    {disaster.risk_level} RISK
                  </span>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(disaster.event_status)}`}>
                    {disaster.event_status}
                  </span>
                  {disaster.probability && (
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                      {disaster.probability}% probability
                    </span>
                  )}
                </div>
                <div className="text-sm text-gray-500">
                  ID: {disaster.disaster_id}
                </div>
              </div>

              <div className="mb-4">
                <h3 className="font-semibold text-gray-800 mb-2 text-lg">{disaster.disaster_name}</h3>
                {disaster.warning_message && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                    <p className="text-yellow-800">{disaster.warning_message}</p>
                  </div>
                )}
              </div>

              <div className="grid md:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="font-medium text-gray-600">Location:</span>
                  <p className="text-gray-800">{disaster.village}, {disaster.district}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-600">Parcel ID:</span>
                  <p className="text-gray-800">{disaster.parcel_id}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-600">Prediction Date:</span>
                  <p className="text-gray-800">
                    {disaster.prediction_date ? new Date(disaster.prediction_date).toLocaleDateString() : 'Not specified'}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}