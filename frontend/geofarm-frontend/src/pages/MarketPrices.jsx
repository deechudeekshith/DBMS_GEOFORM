import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, DollarSign, Calendar } from 'lucide-react';

export default function MarketPrices() {
  const [priceData, setPriceData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchPriceData();
  }, []);

  const fetchPriceData = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:8000/api/market-prices');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setPriceData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getSourceBadge = (source) => {
    const sourceColors = {
      'AGMARKNET': 'bg-blue-100 text-blue-800',
      'MANUAL': 'bg-green-100 text-green-800',
      'API': 'bg-purple-100 text-purple-800'
    };
    return sourceColors[source?.toUpperCase()] || 'bg-gray-100 text-gray-800';
  };

  const getPriceTrend = (min, max, modal) => {
    if (!min || !max || !modal) return null;
    const range = max - min;
    const position = (modal - min) / range;
    
    if (position > 0.7) return { trend: 'high', icon: TrendingUp, color: 'text-green-600' };
    if (position < 0.3) return { trend: 'low', icon: TrendingDown, color: 'text-red-600' };
    return { trend: 'stable', icon: DollarSign, color: 'text-yellow-600' };
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Market Prices</h1>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-500 mt-2">Loading market prices...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Market Prices</h1>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="text-center text-red-600">
            <p className="font-medium">Failed to load market prices</p>
            <p className="text-sm text-gray-500 mt-1">Error: {error}</p>
            <button 
              onClick={fetchPriceData}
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
        <h1 className="text-2xl font-bold text-gray-800">Market Prices</h1>
        <button 
          onClick={fetchPriceData}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Refresh
        </button>
      </div>

      {priceData.length === 0 ? (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
          <DollarSign className="mx-auto text-gray-400 mb-4" size={48} />
          <p className="text-gray-500">No market price data available.</p>
          <p className="text-sm text-gray-400 mt-1">
            Price information will appear here once market data is collected.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {priceData.map((price) => {
            const trend = getPriceTrend(price.minimum_price, price.maximum_price, price.modal_price);
            const TrendIcon = trend?.icon || DollarSign;
            
            return (
              <div key={price.market_price_id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex gap-2 flex-wrap items-center">
                    <h3 className="font-semibold text-gray-800 text-lg">{price.crop_name}</h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getSourceBadge(price.source)}`}>
                      {price.source || 'Unknown Source'}
                    </span>
                  </div>
                  <div className="text-sm text-gray-500">
                    ID: {price.market_price_id}
                  </div>
                </div>

                <div className="mb-4">
                  <p className="text-sm text-gray-600 font-medium">{price.market_name}</p>
                </div>

                <div className="grid md:grid-cols-4 gap-6 mb-4">
                  <div className="bg-red-50 p-4 rounded-lg">
                    <p className="text-sm text-red-600 font-medium mb-1">Minimum Price</p>
                    <p className="text-2xl font-bold text-red-800">
                      ₹{price.minimum_price || 'N/A'}
                    </p>
                    <p className="text-sm text-red-600">{price.price_unit || 'per unit'}</p>
                  </div>
                  
                  <div className="bg-green-50 p-4 rounded-lg">
                    <p className="text-sm text-green-600 font-medium mb-1">Maximum Price</p>
                    <p className="text-2xl font-bold text-green-800">
                      ₹{price.maximum_price || 'N/A'}
                    </p>
                    <p className="text-sm text-green-600">{price.price_unit || 'per unit'}</p>
                  </div>
                  
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      {trend && <TrendIcon size={16} className={trend.color} />}
                      <p className="text-sm text-blue-600 font-medium">Modal Price</p>
                    </div>
                    <p className="text-2xl font-bold text-blue-800">
                      ₹{price.modal_price || 'N/A'}
                    </p>
                    <p className="text-sm text-blue-600">{price.price_unit || 'per unit'}</p>
                  </div>
                  
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <Calendar size={16} className="text-gray-600" />
                      <p className="text-sm text-gray-600 font-medium">Price Date</p>
                    </div>
                    <p className="text-lg font-bold text-gray-800">
                      {price.price_date ? 
                        new Date(price.price_date).toLocaleDateString() : 
                        'Not recorded'
                      }
                    </p>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <div className="grid md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-gray-600">Market:</span>
                      <p className="text-gray-800">{price.market_name}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600">Crop:</span>
                      <p className="text-gray-800">{price.crop_name}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600">Data Source:</span>
                      <p className="text-gray-800">{price.source}</p>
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