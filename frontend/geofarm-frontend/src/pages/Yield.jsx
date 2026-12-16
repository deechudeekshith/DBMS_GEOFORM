import { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, TrendingDown } from 'lucide-react';

export default function Yield() {
  const [yieldData, setYieldData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchYieldData();
  }, []);

  const fetchYieldData = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:8000/api/crop-yield');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setYieldData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getYieldVariance = (expected, actual) => {
    if (!expected || !actual) return null;
    const variance = ((actual - expected) / expected) * 100;
    return {
      percentage: Math.round(variance * 10) / 10,
      isPositive: variance > 0
    };
  };

  const getVarianceIcon = (variance) => {
    if (!variance) return null;
    return variance.isPositive ? 
      <TrendingUp className="text-green-600" size={16} /> : 
      <TrendingDown className="text-red-600" size={16} />;
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Crop Yield Management</h1>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-500 mt-2">Loading yield data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Crop Yield Management</h1>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="text-center text-red-600">
            <p className="font-medium">Failed to load yield data</p>
            <p className="text-sm text-gray-500 mt-1">Error: {error}</p>
            <button 
              onClick={fetchYieldData}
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
        <h1 className="text-2xl font-bold text-gray-800">Crop Yield Management</h1>
        <button 
          onClick={fetchYieldData}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Refresh
        </button>
      </div>

      {yieldData.length === 0 ? (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
          <BarChart3 className="mx-auto text-gray-400 mb-4" size={48} />
          <p className="text-gray-500">No yield data available.</p>
          <p className="text-sm text-gray-400 mt-1">
            Yield records will appear here once harvest data is recorded.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {yieldData.map((yield_record) => {
            const variance = getYieldVariance(yield_record.expected_yield, yield_record.actual_yield);
            
            return (
              <div key={yield_record.crop_yield_id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-semibold text-gray-800 text-lg">{yield_record.crop_name}</h3>
                    <p className="text-sm text-gray-500">{yield_record.season} {yield_record.year}</p>
                  </div>
                  <div className="text-sm text-gray-500">
                    Yield ID: {yield_record.crop_yield_id}
                  </div>
                </div>

                <div className="grid md:grid-cols-4 gap-6 mb-4">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <p className="text-sm text-blue-600 font-medium">Expected Yield</p>
                    <p className="text-2xl font-bold text-blue-800">
                      {yield_record.expected_yield || 'N/A'}
                    </p>
                    <p className="text-sm text-blue-600">{yield_record.yield_unit || 'units'}</p>
                  </div>
                  
                  <div className="bg-green-50 p-4 rounded-lg">
                    <p className="text-sm text-green-600 font-medium">Actual Yield</p>
                    <p className="text-2xl font-bold text-green-800">
                      {yield_record.actual_yield || 'Pending'}
                    </p>
                    <p className="text-sm text-green-600">{yield_record.yield_unit || 'units'}</p>
                  </div>
                  
                  {variance && (
                    <div className={`p-4 rounded-lg ${variance.isPositive ? 'bg-green-50' : 'bg-red-50'}`}>
                      <p className={`text-sm font-medium ${variance.isPositive ? 'text-green-600' : 'text-red-600'}`}>
                        Variance
                      </p>
                      <div className="flex items-center gap-1">
                        <p className={`text-2xl font-bold ${variance.isPositive ? 'text-green-800' : 'text-red-800'}`}>
                          {variance.isPositive ? '+' : ''}{variance.percentage}%
                        </p>
                        {getVarianceIcon(variance)}
                      </div>
                    </div>
                  )}
                  
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600 font-medium">Harvest Date</p>
                    <p className="text-lg font-bold text-gray-800">
                      {yield_record.yield_date ? 
                        new Date(yield_record.yield_date).toLocaleDateString() : 
                        'Not recorded'
                      }
                    </p>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <div className="grid md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-gray-600">Location:</span>
                      <p className="text-gray-800">{yield_record.village}, {yield_record.district}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600">Parcel ID:</span>
                      <p className="text-gray-800">{yield_record.parcel_id}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600">Season:</span>
                      <p className="text-gray-800">{yield_record.season} {yield_record.year}</p>
                    </div>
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