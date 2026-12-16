import { useState, useEffect } from 'react';
import { Calendar, Sprout, MapPin, Search, Activity } from 'lucide-react';
import api from '../services/api';

export default function CropSeasons() {
  const [cropSeasons, setCropSeasons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSeason, setFilterSeason] = useState('ALL');

  useEffect(() => {
    const fetchCropSeasons = async () => {
      try {
        const response = await api.get('/crop-seasons');
        setCropSeasons(response.data);
      } catch (err) {
        setError('Failed to fetch crop seasons data');
        console.error('Crop seasons fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchCropSeasons();
  }, []);

  const filteredData = cropSeasons.filter(season => {
    const matchesSearch = season.crop_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         season.village?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         season.district?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSeason = filterSeason === 'ALL' || season.season === filterSeason;
    return matchesSearch && matchesSeason;
  });

  const seasons = [...new Set(cropSeasons.map(s => s.season).filter(Boolean))];

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Crop Seasons</h1>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
            <span className="ml-3 text-gray-600">Loading crop seasons...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Crop Seasons</h1>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="text-center py-12">
            <Activity size={48} className="mx-auto text-red-500 mb-4" />
            <p className="text-red-600 font-semibold">{error}</p>
            <button 
              onClick={() => window.location.reload()} 
              className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  const getSeasonColor = (season) => {
    switch (season) {
      case 'Kharif': return 'bg-green-100 text-green-800';
      case 'Rabi': return 'bg-orange-100 text-orange-800';
      case 'Summer': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-purple-100 text-purple-800';
    }
  };

  const getSeasonDuration = (sowingDate, harvestDate) => {
    if (!sowingDate || !harvestDate) return 'N/A';
    const sowing = new Date(sowingDate);
    const harvest = new Date(harvestDate);
    const diffTime = Math.abs(harvest - sowing);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return `${diffDays} days`;
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Crop Seasons</h1>
          <p className="text-gray-600">Track crop cultivation cycles and seasonal patterns</p>
        </div>
        <div className="text-sm bg-green-100 text-green-800 px-3 py-2 rounded-lg font-semibold">
          {filteredData.length} crop seasons
        </div>
      </div>

      {/* Search and Filter */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by crop name or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>
        <select
          value={filterSeason}
          onChange={(e) => setFilterSeason(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
        >
          <option value="ALL">All Seasons</option>
          {seasons.map(season => (
            <option key={season} value={season}>{season}</option>
          ))}
        </select>
      </div>

      {/* Crop Seasons Grid */}
      {filteredData.length === 0 ? (
        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 text-center">
          <Sprout size={48} className="mx-auto text-gray-400 mb-4" />
          <p className="text-gray-600">
            {searchTerm || filterSeason !== 'ALL' 
              ? 'No crop seasons found matching your criteria.' 
              : 'No crop season data available.'}
          </p>
          {(searchTerm || filterSeason !== 'ALL') && (
            <button
              onClick={() => {
                setSearchTerm('');
                setFilterSeason('ALL');
              }}
              className="mt-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
            >
              Clear Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredData.map((cropSeason) => (
            <div
              key={cropSeason.crop_season_id}
              className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow overflow-hidden"
            >
              {/* Header */}
              <div className="p-4 bg-gradient-to-r from-green-50 to-lime-50 border-b border-green-200">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Sprout size={18} className="text-green-600" />
                      <h3 className="font-bold text-gray-800">{cropSeason.crop_name}</h3>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <MapPin size={14} className="text-gray-400" />
                      <span>{cropSeason.village}, {cropSeason.district}</span>
                    </div>
                  </div>
                  <div className="ml-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getSeasonColor(cropSeason.season)}`}>
                      {cropSeason.season}
                    </span>
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="p-4">
                {/* Year and Duration */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <Calendar size={20} className="mx-auto text-blue-600 mb-1" />
                    <p className="text-lg font-bold text-blue-800">{cropSeason.year || 'N/A'}</p>
                    <p className="text-xs text-blue-600">Season Year</p>
                  </div>
                  <div className="text-center p-3 bg-purple-50 rounded-lg">
                    <Sprout size={20} className="mx-auto text-purple-600 mb-1" />
                    <p className="text-lg font-bold text-purple-800">
                      {getSeasonDuration(cropSeason.sowing_date, cropSeason.harvest_date)}
                    </p>
                    <p className="text-xs text-purple-600">Duration</p>
                  </div>
                </div>

                {/* Sowing and Harvest Dates */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-2 bg-green-50 rounded-lg">
                    <span className="text-sm font-medium text-green-800">Sowing Date:</span>
                    <span className="text-sm font-bold text-green-700">
                      {cropSeason.sowing_date 
                        ? new Date(cropSeason.sowing_date).toLocaleDateString() 
                        : 'Not set'
                      }
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center p-2 bg-amber-50 rounded-lg">
                    <span className="text-sm font-medium text-amber-800">Harvest Date:</span>
                    <span className="text-sm font-bold text-amber-700">
                      {cropSeason.harvest_date 
                        ? new Date(cropSeason.harvest_date).toLocaleDateString() 
                        : 'Not set'
                      }
                    </span>
                  </div>
                </div>

                {/* Parcel Info */}
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Parcel ID:</span>
                    <span className="font-medium">#{cropSeason.parcel_id}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Season Summary */}
      {filteredData.length > 0 && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-800 mb-4">Season Distribution</h3>
          <div className="grid grid-cols-3 gap-4 text-center">
            {seasons.map(season => {
              const count = filteredData.filter(s => s.season === season).length;
              return (
                <div key={season} className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-2xl font-bold text-gray-800">{count}</p>
                  <p className="text-sm text-gray-600">{season} Seasons</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}