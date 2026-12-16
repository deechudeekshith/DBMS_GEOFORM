import { useState, useEffect } from 'react';
import { Bug, AlertTriangle, CheckCircle, Calendar, Stethoscope } from 'lucide-react';

export default function Diseases() {
  const [diseaseData, setDiseaseData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDiseaseData();
  }, []);

  const fetchDiseaseData = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:8000/api/disease-observations');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setDiseaseData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getSeverityBadge = (severity) => {
    const severityColors = {
      'LOW': 'bg-green-100 text-green-800',
      'MEDIUM': 'bg-yellow-100 text-yellow-800',
      'HIGH': 'bg-orange-100 text-orange-800',
      'CRITICAL': 'bg-red-100 text-red-800'
    };
    return severityColors[severity?.toUpperCase()] || 'bg-gray-100 text-gray-800';
  };

  const getSeverityIcon = (severity) => {
    switch (severity?.toUpperCase()) {
      case 'LOW': return <CheckCircle size={16} className="text-green-600" />;
      case 'MEDIUM': return <AlertTriangle size={16} className="text-yellow-600" />;
      case 'HIGH': return <AlertTriangle size={16} className="text-orange-600" />;
      case 'CRITICAL': return <AlertTriangle size={16} className="text-red-600" />;
      default: return <Bug size={16} className="text-gray-600" />;
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Disease Management</h1>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-500 mt-2">Loading disease observation data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Disease Management</h1>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="text-center text-red-600">
            <p className="font-medium">Failed to load disease data</p>
            <p className="text-sm text-gray-500 mt-1">Error: {error}</p>
            <button 
              onClick={fetchDiseaseData}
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
        <h1 className="text-2xl font-bold text-gray-800">Disease Management</h1>
        <button 
          onClick={fetchDiseaseData}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Refresh
        </button>
      </div>

      {diseaseData.length === 0 ? (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
          <Bug className="mx-auto text-gray-400 mb-4" size={48} />
          <p className="text-gray-500">No disease observations recorded.</p>
          <p className="text-sm text-gray-400 mt-1">
            Disease observation data will appear here once farmers record disease incidents.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {diseaseData.map((disease) => (
            <div key={disease.disease_obs_id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-start mb-4">
                <div className="flex gap-2 flex-wrap items-center">
                  <h3 className="font-semibold text-gray-800 text-lg">{disease.disease_name}</h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getSeverityBadge(disease.severity_level)} flex items-center gap-1`}>
                    {getSeverityIcon(disease.severity_level)}
                    {disease.severity_level || 'Unknown'} Severity
                  </span>
                </div>
                <div className="text-sm text-gray-500">
                  ID: {disease.disease_obs_id}
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-6 mb-4">
                <div className="bg-red-50 p-4 rounded-lg">
                  <p className="text-sm text-red-600 font-medium mb-1">Affected Area</p>
                  <p className="text-2xl font-bold text-red-800">
                    {disease.affected_area || 'N/A'}
                  </p>
                  <p className="text-sm text-red-600">% of crop area</p>
                </div>
                
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <Stethoscope size={16} className="text-blue-600" />
                    <p className="text-sm text-blue-600 font-medium">Treatment Method</p>
                  </div>
                  <p className="text-lg font-bold text-blue-800">
                    {disease.treatment_method || 'Not specified'}
                  </p>
                </div>
                
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <Calendar size={16} className="text-gray-600" />
                    <p className="text-sm text-gray-600 font-medium">Observation Date</p>
                  </div>
                  <p className="text-lg font-bold text-gray-800">
                    {disease.observation_date ? 
                      new Date(disease.observation_date).toLocaleDateString() : 
                      'Not recorded'
                    }
                  </p>
                </div>
              </div>

              {disease.notes && (
                <div className="bg-gray-50 p-4 rounded-lg mb-4">
                  <p className="text-sm text-gray-600 font-medium mb-2">Observation Notes</p>
                  <p className="text-gray-800">{disease.notes}</p>
                </div>
              )}

              <div className="border-t pt-4">
                <div className="grid md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-gray-600">Location:</span>
                    <p className="text-gray-800">{disease.village}, {disease.district}</p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-600">Parcel ID:</span>
                    <p className="text-gray-800">{disease.parcel_id}</p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-600">Severity Level:</span>
                    <p className="text-gray-800">{disease.severity_level || 'Not classified'}</p>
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