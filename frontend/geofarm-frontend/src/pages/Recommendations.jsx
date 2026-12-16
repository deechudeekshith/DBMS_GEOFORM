import { useState, useEffect } from 'react';

export default function Recommendations() {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:8000/api/recommendations');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setRecommendations(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getConfidenceBadge = (score) => {
    if (score >= 0.8) return 'bg-green-100 text-green-800';
    if (score >= 0.6) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const getTypeBadge = (type) => {
    const typeColors = {
      'CROP_RECOMMENDATION': 'bg-blue-100 text-blue-800',
      'FERTILIZER_RECOMMENDATION': 'bg-purple-100 text-purple-800',
      'IRRIGATION_RECOMMENDATION': 'bg-cyan-100 text-cyan-800',
      'PEST_CONTROL': 'bg-orange-100 text-orange-800',
      'GENERAL': 'bg-gray-100 text-gray-800'
    };
    return typeColors[type] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Recommendations</h1>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-500 mt-2">Loading recommendations...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Recommendations</h1>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="text-center text-red-600">
            <p className="font-medium">Failed to load recommendations</p>
            <p className="text-sm text-gray-500 mt-1">Error: {error}</p>
            <button 
              onClick={fetchRecommendations}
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
        <h1 className="text-2xl font-bold text-gray-800">Recommendations</h1>
        <button 
          onClick={fetchRecommendations}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Refresh
        </button>
      </div>

      {recommendations.length === 0 ? (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
          <p className="text-gray-500">No recommendations available.</p>
          <p className="text-sm text-gray-400 mt-1">
            Recommendations will appear here once farmers complete the onboarding process.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {recommendations.map((rec) => (
            <div key={rec.recommendation_id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-start mb-4">
                <div className="flex gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getTypeBadge(rec.recommendation_type)}`}>
                    {rec.recommendation_type.replace('_', ' ')}
                  </span>
                  {rec.confidence_score && (
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getConfidenceBadge(rec.confidence_score)}`}>
                      {Math.round(rec.confidence_score * 100)}% confidence
                    </span>
                  )}
                  {rec.is_implemented && (
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      Implemented
                    </span>
                  )}
                </div>
                <div className="text-sm text-gray-500">
                  ID: {rec.recommendation_id}
                </div>
              </div>

              <div className="mb-4">
                <h3 className="font-semibold text-gray-800 mb-2">Recommendation</h3>
                <p className="text-gray-700">{rec.recommendation_text}</p>
              </div>

              <div className="grid md:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="font-medium text-gray-600">Location:</span>
                  <p className="text-gray-800">{rec.village}, {rec.district}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-600">Parcel ID:</span>
                  <p className="text-gray-800">{rec.parcel_id}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-600">Date:</span>
                  <p className="text-gray-800">
                    {rec.recommendation_date ? new Date(rec.recommendation_date).toLocaleDateString() : 'Not specified'}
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