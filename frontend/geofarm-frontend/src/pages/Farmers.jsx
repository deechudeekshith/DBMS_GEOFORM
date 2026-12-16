import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Search, Users, Plus, MapPin, Phone, Mail } from 'lucide-react';
import api from '../services/api';

export default function Farmers() {
  const [farmers, setFarmers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchFarmers();
  }, []);

  const fetchFarmers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/farmers');
      setFarmers(res.data);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredFarmers = farmers.filter(farmer =>
    farmer.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    farmer.phone?.includes(searchTerm) ||
    farmer.farmer_id?.toString().includes(searchTerm)
  );

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Farmers</h1>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-500 mt-2">Loading farmers...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Farmers</h1>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="text-center text-red-600">
            <p className="font-medium">Failed to load farmers</p>
            <p className="text-sm text-gray-500 mt-1">Error: {error}</p>
            <button 
              onClick={fetchFarmers}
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
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Farmers</h1>
          <p className="text-gray-500">Manage farmer profiles and their associated land parcels.</p>
        </div>
        <Link to="/parcels/create" className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium">
          <Plus size={18}/> Onboard Farmer
        </Link>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name, phone, or farmer ID..." 
            className="w-full border border-gray-300 rounded-lg pl-10 pr-4 py-3 focus:ring-2 focus:ring-green-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Farmers List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
            <Users size={20} />
            All Farmers ({filteredFarmers.length})
          </h2>
        </div>
        
        {filteredFarmers.length === 0 ? (
          <div className="p-6 text-center">
            {searchTerm ? (
              <p className="text-gray-500">No farmers found matching "{searchTerm}"</p>
            ) : (
              <>
                <p className="text-gray-500">No farmers registered yet.</p>
                <p className="text-sm text-gray-400 mt-1">Start by onboarding your first farmer.</p>
              </>
            )}
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filteredFarmers.map(farmer => (
              <div key={farmer.farmer_id} className="p-4 hover:bg-gray-50 transition-colors">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-gray-800 text-lg">{farmer.name}</h3>
                      <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
                        ID: {farmer.farmer_id}
                      </span>
                    </div>
                    
                    <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Phone size={14} />
                        {farmer.phone}
                      </div>
                      {farmer.email && (
                        <div className="flex items-center gap-1">
                          <Mail size={14} />
                          {farmer.email}
                        </div>
                      )}
                      <div className="text-gray-400">
                        Joined: {farmer.created_at ? new Date(farmer.created_at).toLocaleDateString() : 'Unknown'}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Link 
                      to={`/farmers/${farmer.farmer_id}`}
                      className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
                    >
                      View Parcels
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}