import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Search, MapPin, Plus, Users } from 'lucide-react';

export default function Parcels() {
  const [parcels, setParcels] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchParcels();
  }, []);

  const fetchParcels = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:8000/api/parcels');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setParcels(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredParcels = parcels.filter(parcel =>
    parcel.parcel_id?.toString().includes(searchTerm) ||
    parcel.farmer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    parcel.village?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    parcel.district?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchTerm.trim() && /^\d+$/.test(searchTerm.trim())) {
      navigate(`/parcels/${searchTerm.trim()}`);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Land Parcels</h1>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-500 mt-2">Loading parcels...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Land Parcels</h1>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="text-center text-red-600">
            <p className="font-medium">Failed to load parcels</p>
            <p className="text-sm text-gray-500 mt-1">Error: {error}</p>
            <button 
              onClick={fetchParcels}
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
          <h1 className="text-2xl font-bold text-gray-800">Land Parcels</h1>
          <p className="text-gray-500">Manage and view agricultural land parcels.</p>
        </div>
        <Link to="/parcels/create" className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium">
          <Plus size={18}/> Add New Farm
        </Link>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by parcel ID, farmer name, or location..." 
              className="w-full border border-gray-300 rounded-lg pl-10 pr-4 py-3 focus:ring-2 focus:ring-green-500 focus:outline-none"
            />
          </div>
          <button 
            type="submit" 
            disabled={!searchTerm.trim() || !/^\d+$/.test(searchTerm.trim())}
            className="bg-green-600 text-white px-6 py-3 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Go to Parcel
          </button>
        </form>
        <p className="text-xs text-gray-500 mt-2">
          Enter a numeric Parcel ID and click "Go to Parcel" to view detailed information
        </p>
      </div>

      {/* Parcels List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
            <MapPin size={20} />
            All Parcels ({filteredParcels.length})
          </h2>
        </div>
        
        {filteredParcels.length === 0 ? (
          <div className="p-6 text-center">
            {searchTerm ? (
              <p className="text-gray-500">No parcels found matching "{searchTerm}"</p>
            ) : (
              <>
                <MapPin className="mx-auto text-gray-400 mb-4" size={48} />
                <p className="text-gray-500">No parcels registered yet.</p>
                <p className="text-sm text-gray-400 mt-1">Start by adding your first farm parcel.</p>
              </>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
            {filteredParcels.map(parcel => (
              <Link 
                key={parcel.parcel_id} 
                to={`/parcels/${parcel.parcel_id}`} 
                className="block border border-gray-200 rounded-lg p-4 hover:border-green-500 hover:shadow-md transition bg-gray-50 group"
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-medium flex items-center gap-1">
                    <MapPin size={12}/>
                    Parcel #{parcel.parcel_id}
                  </div>
                  <span className="text-sm font-bold text-gray-700">{parcel.area} ha</span>
                </div>
                
                <div className="mb-3">
                  <div className="flex items-center gap-1 text-sm text-gray-600 mb-1">
                    <Users size={12} />
                    <span className="font-medium">{parcel.farmer_name}</span>
                  </div>
                  <p className="text-gray-600 text-sm">{parcel.village}, {parcel.district}</p>
                  <p className="text-gray-500 text-xs">{parcel.state}</p>
                </div>
                
                <div className="text-xs text-gray-400 mb-2">
                  Added: {parcel.created_at ? new Date(parcel.created_at).toLocaleDateString() : 'Unknown'}
                </div>
                
                <div className="text-green-600 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                  View full profile →
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}