import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, Users, Map, Droplet, CloudRain, 
  Sprout, Calendar, Tractor, ShieldAlert,
  BarChart2, FileText, Settings, Leaf,
  MapPin, ShoppingCart, DollarSign, Activity, AlertTriangle
} from 'lucide-react';

export default function Sidebar() {
  const sections = [
    {
      title: 'DASHBOARD',
      items: [
        { name: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} /> }
      ]
    },
    {
      title: 'FARM MANAGEMENT',
      items: [
        { name: 'Farmers', path: '/farmers', icon: <Users size={20} /> },
        { name: 'Land Parcels', path: '/parcels', icon: <MapPin size={20} /> },
        { name: 'Map', path: '/map', icon: <Map size={20} /> }
      ]
    },
    {
      title: 'AGRICULTURE',
      items: [
        { name: 'Soil', path: '/soil', icon: <Activity size={20} /> },
        { name: 'Weather', path: '/weather', icon: <CloudRain size={20} /> },
        { name: 'Crops', path: '/crops', icon: <Sprout size={20} /> },
        { name: 'Crop Seasons', path: '/crop-seasons', icon: <Calendar size={20} /> }
      ]
    },
    {
      title: 'MARKET',
      items: [
        { name: 'Markets', path: '/markets', icon: <ShoppingCart size={20} /> },
        { name: 'Market Prices', path: '/market-prices', icon: <DollarSign size={20} /> }
      ]
    },
    {
      title: 'INTELLIGENCE',
      items: [
        { name: 'Recommendations', path: '/recommendations', icon: <Leaf size={20} /> },
        { name: 'Disaster Risk', path: '/disasters', icon: <AlertTriangle size={20} /> },
        { name: 'Analytics', path: '/analytics', icon: <BarChart2 size={20} /> }
      ]
    },
    {
      title: 'REPORTS',
      items: [
        { name: 'Reports', path: '/reports', icon: <FileText size={20} /> }
      ]
    },
    {
      title: 'SYSTEM',
      items: [
        { name: 'Settings', path: '/settings', icon: <Settings size={20} /> }
      ]
    }
  ];

  return (
    <aside className="w-64 bg-green-900 text-white flex flex-col h-full hidden md:flex overflow-y-auto hidden-scrollbar shadow-xl">
      <div className="p-6 flex items-center gap-3 bg-green-950 sticky top-0 z-10">
        <Leaf className="text-green-400" size={28} />
        <h1 className="text-2xl font-bold tracking-tight text-white">GeoFarm</h1>
      </div>
      <div className="flex-1 py-4">
        {sections.map((section, idx) => (
          <div key={idx} className="mb-6 px-4">
            <h2 className="text-xs font-semibold text-green-300 uppercase tracking-wider mb-2 px-2">
              {section.title}
            </h2>
            <ul className="space-y-1">
              {section.items.map((item, i) => (
                <li key={i}>
                  <NavLink
                    to={item.path}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2 rounded-lg transition-colors duration-200 ${
                        isActive
                          ? 'bg-green-800 text-white font-medium'
                          : 'text-green-100 hover:bg-green-800/50 hover:text-white'
                      }`
                    }
                  >
                    {item.icon}
                    <span>{item.name}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </aside>
  );
}
