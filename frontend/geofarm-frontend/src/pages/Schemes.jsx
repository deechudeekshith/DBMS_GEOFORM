import { useState, useEffect } from 'react';
import { FileText, CheckCircle, Clock, XCircle, Calendar } from 'lucide-react';

export default function Schemes() {
  const [schemeData, setSchemeData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchSchemeData();
  }, []);

  const fetchSchemeData = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:8000/api/schemes');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setSchemeData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'APPROVED': { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
      'PENDING': { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: Clock },
      'REJECTED': { bg: 'bg-red-100', text: 'text-red-800', icon: XCircle },
      'UNDER_REVIEW': { bg: 'bg-blue-100', text: 'text-blue-800', icon: Clock }
    };
    return statusConfig[status?.toUpperCase()] || { bg: 'bg-gray-100', text: 'text-gray-800', icon: FileText };
  };

  const getTypeBadge = (type) => {
    const typeColors = {
      'SUBSIDY': 'bg-purple-100 text-purple-800',
      'LOAN': 'bg-blue-100 text-blue-800',
      'INSURANCE': 'bg-orange-100 text-orange-800',
      'TRAINING': 'bg-emerald-100 text-emerald-800',
      'EQUIPMENT': 'bg-indigo-100 text-indigo-800',
      'OTHER': 'bg-gray-100 text-gray-800'
    };
    return typeColors[type?.toUpperCase()] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Government Schemes</h1>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-500 mt-2">Loading schemes data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Government Schemes</h1>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="text-center text-red-600">
            <p className="font-medium">Failed to load schemes data</p>
            <p className="text-sm text-gray-500 mt-1">Error: {error}</p>
            <button 
              onClick={fetchSchemeData}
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
        <h1 className="text-2xl font-bold text-gray-800">Government Schemes</h1>
        <button 
          onClick={fetchSchemeData}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Refresh
        </button>
      </div>

      {schemeData.length === 0 ? (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
          <FileText className="mx-auto text-gray-400 mb-4" size={48} />
          <p className="text-gray-500">No scheme applications found.</p>
          <p className="text-sm text-gray-400 mt-1">
            Government scheme applications will appear here once farmers apply.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {schemeData.map((scheme) => {
            const statusConfig = getStatusBadge(scheme.approval_status);
            const StatusIcon = statusConfig.icon;
            
            return (
              <div key={scheme.farmer_scheme_id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex gap-2 flex-wrap items-center">
                    <h3 className="font-semibold text-gray-800 text-lg">{scheme.scheme_name}</h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getTypeBadge(scheme.scheme_type)}`}>
                      {scheme.scheme_type || 'Other'}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusConfig.bg} ${statusConfig.text} flex items-center gap-1`}>
                      <StatusIcon size={12} />
                      {scheme.approval_status || 'Unknown'}
                    </span>
                  </div>
                  <div className="text-sm text-gray-500">
                    ID: {scheme.farmer_scheme_id}
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6 mb-4">
                  <div>
                    <p className="text-sm text-gray-600 font-medium mb-2">Farmer Details</p>
                    <p className="text-gray-800 font-medium">{scheme.farmer_name}</p>
                    <p className="text-sm text-gray-500">Farmer ID: {scheme.farmer_id}</p>
                  </div>
                  
                  <div>
                    <p className="text-sm text-gray-600 font-medium mb-2">Application Date</p>
                    <div className="flex items-center gap-2">
                      <Calendar size={16} className="text-gray-500" />
                      <p className="text-gray-800">
                        {scheme.application_date ? 
                          new Date(scheme.application_date).toLocaleDateString() : 
                          'Not recorded'
                        }
                      </p>
                    </div>
                  </div>
                </div>

                {scheme.eligibility && (
                  <div className="bg-blue-50 p-4 rounded-lg mb-4">
                    <p className="text-sm text-blue-600 font-medium mb-2">Eligibility Criteria</p>
                    <p className="text-blue-800">{scheme.eligibility}</p>
                  </div>
                )}

                {scheme.benefits && (
                  <div className="bg-green-50 p-4 rounded-lg mb-4">
                    <p className="text-sm text-green-600 font-medium mb-2">Benefits</p>
                    <p className="text-green-800">{scheme.benefits}</p>
                  </div>
                )}

                <div className="border-t pt-4">
                  <div className="grid md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-gray-600">Scheme Type:</span>
                      <p className="text-gray-800">{scheme.scheme_type || 'Not specified'}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600">Status:</span>
                      <p className="text-gray-800">{scheme.approval_status || 'Under Review'}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600">Application ID:</span>
                      <p className="text-gray-800">{scheme.farmer_scheme_id}</p>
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