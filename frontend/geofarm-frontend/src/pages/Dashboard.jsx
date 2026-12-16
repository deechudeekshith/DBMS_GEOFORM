import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, Map as MapIcon, Sprout, Activity, Database, CheckCircle, AlertTriangle
} from 'lucide-react';
import api from '../services/api';

export default function Dashboard() {
  const [health, setHealth] = useState(null);
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [healthRes, cropsRes] = await Promise.all([
          api.get('/health'),
          api.get('/crops')
        ]);
        setHealth(healthRes.data);
        setCrops(cropsRes.data);
      } catch (error) {
        console.error("Dashboard fetch error", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 tracking-tight">Farm Intelligence</h1>
          <p className="text-gray-500 mt-1">Overview of all agricultural activities and geospatial data.</p>
        </div>
        <Link to="/parcels/create" className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg shadow-sm font-medium transition-colors">
          + Add New Farm
        </Link>
      </div>

      {loading ? (
        <div className="p-10 text-center text-gray-500">Loading dashboard data...</div>
      ) : (
        <>
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 flex flex-col group hover:shadow-md transition-shadow">
              <div className="flex justify-between items-center mb-2">
                <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center">
                  <Database size={20} />
                </div>
                {health?.status === 'OK' ? (
                   <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full font-bold flex items-center gap-1"><CheckCircle size={12}/> ONLINE</span>
                ) : (
                   <span className="bg-red-100 text-red-700 text-xs px-2 py-1 rounded-full font-bold flex items-center gap-1"><AlertTriangle size={12}/> DEGRADED</span>
                )}
              </div>
              <h3 className="text-2xl font-bold text-gray-800">Backend System</h3>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mt-1">Oracle Database Connection</p>
            </div>
            
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 flex flex-col group hover:shadow-md transition-shadow">
              <div className="flex justify-between items-center mb-2">
                <div className="w-10 h-10 bg-green-100 text-green-600 rounded-lg flex items-center justify-center">
                  <Sprout size={20} />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-800">{health?.crop_master_rows || crops.length || 0}</h3>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mt-1">Supported Crops</p>
            </div>

            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 flex flex-col group hover:shadow-md transition-shadow">
               <div className="flex justify-between items-center mb-2">
                 <div className="w-10 h-10 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center">
                   <Activity size={20} />
                 </div>
               </div>
               <h3 className="text-lg font-bold text-gray-800 truncate">{health?.server_time ? health.server_time.split('T')[0] : 'N/A'}</h3>
               <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mt-1">System Date</p>
            </div>

            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 flex flex-col group hover:shadow-md transition-shadow justify-center">
               <Link to="/parcels/create" className="text-center font-bold text-green-600 hover:text-green-700">
                  Launch Onboarding Workflow →
               </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Supported Crops */}
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Sprout size={18} className="text-green-500" />
                Supported Crop Master Data
              </h2>
              <div className="overflow-x-auto max-h-80">
                <table className="w-full text-left text-sm text-gray-600">
                  <thead className="text-xs text-gray-500 uppercase bg-gray-50 border-y border-gray-100 sticky top-0">
                    <tr>
                      <th className="px-4 py-3 font-medium">Crop Name</th>
                      <th className="px-4 py-3 font-medium">Type</th>
                      <th className="px-4 py-3 font-medium">Duration</th>
                    </tr>
                  </thead>
                  <tbody>
                    {crops.map((c, idx) => (
                      <tr key={idx} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                        <td className="px-4 py-3 font-medium text-gray-800">{c.crop_name}</td>
                        <td className="px-4 py-3">{c.crop_type}</td>
                        <td className="px-4 py-3 text-xs">{c.growing_duration}</td>
                      </tr>
                    ))}
                    {crops.length === 0 && (
                       <tr>
                         <td colSpan="3" className="px-4 py-3 text-center italic text-gray-400">No crop data available.</td>
                       </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Provider Status */}
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
               <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <Database size={18} className="text-blue-500" />
                  API Providers Status
               </h2>
               <div className="space-y-3">
                  {health?.providers && Object.entries(health.providers).map(([key, val], idx) => (
                    <div key={idx} className="flex justify-between items-center p-3 bg-gray-50 rounded border border-gray-100">
                      <span className="text-sm font-medium text-gray-700 font-mono">{key}</span>
                      {val === true || val === 'open' ? (
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded font-bold">READY</span>
                      ) : (
                        <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded font-bold">MISSING</span>
                      )}
                    </div>
                  ))}
               </div>
               
               <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-yellow-800 text-sm">
                 <p className="font-bold flex items-center gap-2 mb-1"><Activity size={16}/> Dashboard Data Placeholder</p>
                 <p>The backend currently focuses on the core onboarding transaction pipeline (`/api/onboarding`) and specific parcel retrieval. Aggregate statistic endpoints (like Total Farmers, Global Risks) are not yet exposed by the API, so this dashboard displays system health and available master data directly mapped from the database.</p>
               </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}