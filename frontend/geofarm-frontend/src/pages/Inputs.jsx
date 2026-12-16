import { useState, useEffect } from 'react';
import { Package, DollarSign, Calendar, Scale } from 'lucide-react';

export default function Inputs() {
  const [inputData, setInputData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchInputData();
  }, []);

  const fetchInputData = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:8000/api/input-usage');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setInputData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getInputTypeBadge = (type) => {
    const typeColors = {
      'SEED': 'bg-green-100 text-green-800',
      'FERTILIZER': 'bg-blue-100 text-blue-800',
      'PESTICIDE': 'bg-red-100 text-red-800',
      'HERBICIDE': 'bg-yellow-100 text-yellow-800',
      'FUNGICIDE': 'bg-purple-100 text-purple-800',
      'ORGANIC': 'bg-emerald-100 text-emerald-800',
      'OTHER': 'bg-gray-100 text-gray-800'
    };
    return typeColors[type?.toUpperCase()] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Agricultural Inputs</h1>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-500 mt-2">Loading input usage data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Agricultural Inputs</h1>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="text-center text-red-600">
            <p className="font-medium">Failed to load input data</p>
            <p className="text-sm text-gray-500 mt-1">Error: {error}</p>
            <button 
              onClick={fetchInputData}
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
        <h1 className="text-2xl font-bold text-gray-800">Agricultural Inputs</h1>
        <button 
          onClick={fetchInputData}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Refresh
        </button>
      </div>

      {inputData.length === 0 ? (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
          <Package className="mx-auto text-gray-400 mb-4" size={48} />
          <p className="text-gray-500">No input usage recorded.</p>
          <p className="text-sm text-gray-400 mt-1">
            Agricultural input usage data will appear here once farmers record their applications.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {inputData.map((input) => (
            <div key={input.input_usage_id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-start mb-4">
                <div className="flex gap-2 flex-wrap items-center">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getInputTypeBadge(input.input_type)}`}>
                    {input.input_type || 'Unknown Type'}
                  </span>
                  <h3 className="font-semibold text-gray-800 text-lg">{input.input_name}</h3>
                </div>
                <div className="text-sm text-gray-500">
                  ID: {input.input_usage_id}
                </div>
              </div>

              <div className="grid md:grid-cols-4 gap-6 mb-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <Scale size={16} className="text-blue-600" />
                    <p className="text-sm text-blue-600 font-medium">Quantity Used</p>
                  </div>
                  <p className="text-2xl font-bold text-blue-800">
                    {input.quantity_used || 'N/A'}
                  </p>
                  <p className="text-sm text-blue-600">{input.unit || 'units'}</p>
                </div>
                
                <div className="bg-green-50 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <DollarSign size={16} className="text-green-600" />
                    <p className="text-sm text-green-600 font-medium">Cost per Unit</p>
                  </div>
                  <p className="text-2xl font-bold text-green-800">
                    ₹{input.cost_per_unit || 'N/A'}
                  </p>
                </div>
                
                <div className="bg-yellow-50 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <DollarSign size={16} className="text-yellow-600" />
                    <p className="text-sm text-yellow-600 font-medium">Total Cost</p>
                  </div>
                  <p className="text-2xl font-bold text-yellow-800">
                    ₹{input.total_cost || 'N/A'}
                  </p>
                </div>
                
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <Calendar size={16} className="text-gray-600" />
                    <p className="text-sm text-gray-600 font-medium">Application Date</p>
                  </div>
                  <p className="text-lg font-bold text-gray-800">
                    {input.application_date ? 
                      new Date(input.application_date).toLocaleDateString() : 
                      'Not recorded'
                    }
                  </p>
                </div>
              </div>

              <div className="border-t pt-4">
                <div className="grid md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-gray-600">Location:</span>
                    <p className="text-gray-800">{input.village}, {input.district}</p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-600">Parcel ID:</span>
                    <p className="text-gray-800">{input.parcel_id}</p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-600">Supplier:</span>
                    <p className="text-gray-800">{input.supplier || 'Not specified'}</p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-600">Type:</span>
                    <p className="text-gray-800">{input.input_type}</p>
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