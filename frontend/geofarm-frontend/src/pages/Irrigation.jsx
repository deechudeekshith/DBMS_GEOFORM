import { useState, useEffect } from 'react';
import { Droplets, DollarSign, Calendar } from 'lucide-react';

export default function Irrigation() {
  const [irrigationData, setIrrigationData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchIrrigationData();
  }, []);

  const fetchIrrigationData = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:8000/api/irrigation');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setIrrigationData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getSourceBadge = (source) => {
    const sourceColors = {
      'well': 'bg-blue-100 text-blue-800',
      'river': 'bg-cyan-100 text-cyan-800',
      'reservoir': 'bg-indigo-100 text-indigo-800',
      'borewell': 'bg-purple-100 text-purple-800',
      'rainfed': 'bg-green-100 text-green-800',
      'other': 'bg-gray-100 text-gray-800'
    };
    return sourceColors[source?.toLowerCase()] || 'bg-gray-100 text-gray-800';
  };

  const getMethodBadge = (method) => {
    const methodColors = {
      'drip': 'bg-green-100 text-green-800',
      'sprinkler': 'bg-blue-100 text-blue-800',
      'flood': 'bg-yellow-100 text-yellow-800',
      'furrow': 'bg-orange-100 text-orange-800'
    };
    return methodColors[method?.toLowerCase()] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Irrigation Management</h1>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-500 mt-2">Loading irrigation data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Irrigation Management</h1>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="text-center text-red-600">
            <p className="font-medium">Failed to load irrigation data</p>
            <p className="text-sm text-gray-500 mt-1">Error: {error}</p>
            <button 
              onClick={fetchIrrigationData}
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
        <h1 className="text-2xl font-bold text-gray-800">Irrigation Management</h1>
        <button 
          onClick={fetchIrrigationData}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Refresh
        </button>
      </div>

      {irrigationData.length === 0 ? (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
          <Droplets className="mx-auto text-gray-400 mb-4" size={48} />
          <p className="text-gray-500">No irrigation systems recorded.</p>
          <p className="text-sm text-gray-400 mt-1">
            Irrigation data will appear here once systems are installed and recorded.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {irrigationData.map((irrigation) => (
            <div key={irrigation.irrigation_id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-start mb-4">
                <div className="flex gap-2 flex-wrap">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getSourceBadge(irrigation.irrigation_source)}`}>
                    {irrigation.irrigation_source || 'Unknown Source'}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getMethodBadge(irrigation.irrigation_method)}`}>
                    {irrigation.irrigation_method || 'Unknown Method'}
                  </span>
                </div>
                <div className="text-sm text-gray-500">
                  ID: {irrigation.irrigation_id}
                </div>
              </div>

              <div className="grid md:grid-cols-4 gap-6 mb-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <Droplets size={16} className="text-blue-600" />
                    <p className="text-sm text-blue-600 font-medium">Water Consumption</p>
                  </div>
                  <p className="text-2xl font-bold text-blue-800">
                    {irrigation.water_consumption || 'N/A'}
                  </p>
                  <p className="text-sm text-blue-600">Liters per session</p>
                </div>
                
                <div className="bg-green-50 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <Calendar size={16} className="text-green-600" />
                    <p className="text-sm text-green-600 font-medium">Frequency</p>
                  </div>
                  <p className="text-2xl font-bold text-green-800">
                    {irrigation.irrigation_frequency || 'N/A'}
                  </p>
                  <p className="text-sm text-green-600">Times per week</p>
                </div>
                
                <div className="bg-yellow-50 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <DollarSign size={16} className="text-yellow-600" />
                    <p className="text-sm text-yellow-600 font-medium">Cost per Session</p>
                  </div>
                  <p className="text-2xl font-bold text-yellow-800">
                    ₹{irrigation.cost_per_session || 'N/A'}
                  </p>
                </div>
                
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 font-medium mb-1">Installation Date</p>
                  <p className="text-lg font-bold text-gray-800">
                    {irrigation.installation_date ? 
                      new Date(irrigation.installation_date).toLocaleDateString() : 
                      'Not recorded'
                    }
                  </p>
                </div>
              </div>

              <div className="border-t pt-4">
                <div className="grid md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-gray-600">Location:</span>
                    <p className="text-gray-800">{irrigation.village}, {irrigation.district}</p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-600">Parcel ID:</span>
                    <p className="text-gray-800">{irrigation.parcel_id}</p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-600">System:</span>
                    <p className="text-gray-800">{irrigation.irrigation_method} from {irrigation.irrigation_source}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}