import { Link, useLocation } from 'react-router-dom';
import { 
  Home, Users, Map as MapIcon, Sprout, Activity, CloudRain, 
  TrendingUp, DollarSign, FileText, Settings, User, 
  BarChart3, ShoppingCart, Leaf
} from 'lucide-react';

export default function Layout({ children }) {
  const location = useLocation();
  
  const isActive = (path) => {
    return location.pathname === path;
  };
  
  const linkClass = (path) => {
    return `flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all ${
      isActive(path)
        ? 'bg-green-600 text-white font-semibold shadow-md'
        : 'text-gray-700 hover:bg-gray-100'
    }`;
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 fixed h-full overflow-y-auto">
        <div className="p-6">
          <Link to="/" className="flex items-center gap-2 mb-8">
            <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
              <Sprout className="text-white" size={24} />
            </div>
            <span className="text-xl font-bold text-gray-800">GeoFarm</span>
          </Link>
          
          <nav className="space-y-1">
            {/* Dashboard */}
            <div className="mb-4">
              <p className="text-xs font-semibold text-gray-400 uppercase mb-2">Dashboard</p>
              <Link to="/" className={linkClass('/')}>
                <Home size={18} />
                <span>Dashboard</span>
              </Link>
            </div>
            
            {/* Data Management */}
            <div className="mb-4">
              <p className="text-xs font-semibold text-gray-400 uppercase mb-2">Data Management</p>
              <Link to="/farmers" className={linkClass('/farmers')}>
                <Users size={18} />
                <span>Farmers</span>
              </Link>
              <Link to="/parcels" className={linkClass('/parcels')}>
                <MapIcon size={18} />
                <span>Land Parcels</span>
              </Link>
              <Link to="/map" className={linkClass('/map')}>
                <MapIcon size={18} />
                <span>Map</span>
              </Link>
            </div>
            
            {/* Agriculture */}
            <div className="mb-4">
              <p className="text-xs font-semibold text-gray-400 uppercase mb-2">Agriculture</p>
              <Link to="/soil" className={linkClass('/soil')}>
                <Activity size={18} />
                <span>Soil</span>
              </Link>
              <Link to="/weather" className={linkClass('/weather')}>
                <CloudRain size={18} />
                <span>Weather</span>
              </Link>
              <Link to="/crops" className={linkClass('/crops')}>
                <Leaf size={18} />
                <span>Crops</span>
              </Link>
              <Link to="/crop-seasons" className={linkClass('/crop-seasons')}>
                <Sprout size={18} />
                <span>Crop Seasons</span>
              </Link>
            </div>
            
            {/* Markets */}
            <div className="mb-4">
              <p className="text-xs font-semibold text-gray-400 uppercase mb-2">Market</p>
              <Link to="/markets" className={linkClass('/markets')}>
                <ShoppingCart size={18} />
                <span>Markets</span>
              </Link>
              <Link to="/market-prices" className={linkClass('/market-prices')}>
                <DollarSign size={18} />
                <span>Market Prices</span>
              </Link>
              <Link to="/schemes" className={linkClass('/schemes')}>
                <FileText size={18} />
                <span>Schemes</span>
              </Link>
            </div>
            
            {/* Intelligence */}
            <div className="mb-4">
              <p className="text-xs font-semibold text-gray-400 uppercase mb-2">Intelligence</p>
              <Link to="/recommendations" className={linkClass('/recommendations')}>
                <TrendingUp size={18} />
                <span>Recommendations</span>
              </Link>
              <Link to="/disasters" className={linkClass('/disasters')}>
                <Activity size={18} />
                <span>Disaster Risk</span>
              </Link>
            </div>
            
            {/* Settings */}
            <div className="mb-4">
              <p className="text-xs font-semibold text-gray-400 uppercase mb-2">Settings</p>
              <Link to="/profile" className={linkClass('/profile')}>
                <User size={18} />
                <span>Profile</span>
              </Link>
            </div>
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-64 flex-1 p-8">
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
