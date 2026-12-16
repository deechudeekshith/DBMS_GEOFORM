import { useState, useEffect } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { 
  MapPin, Activity, CloudRain, Sprout, BarChart2, 
  Droplet, AlertTriangle, ShieldAlert, Tractor,
  DollarSign, FileText, Leaf, ChevronRight, Download, CheckCircle, Home
} from 'lucide-react';
import { getParcelDetails } from '../services/parcelService';

const EmptyTable = ({ message = "No data available for this parcel." }) => (
  <div className="p-8 text-center text-gray-500 bg-gray-50 rounded-lg border border-dashed border-gray-200">
    {message}
  </div>
);

export default function ParcelDetails() {
  const { parcelId } = useParams();
  const location = useLocation();
  
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  useEffect(() => {
    // ALWAYS fetch from database to get the real stored relational data
    setLoading(true);
    getParcelDetails(parcelId)
      .then(res => {
        setData(res);
        setLoading(false);
        if (location.state?.success) {
          setShowSuccessModal(true);
          // clear the history state so it doesn't pop up again on reload
          window.history.replaceState({}, document.title)
        }
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, [parcelId, location.state]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] p-10">
        <div className="w-12 h-12 border-4 border-green-200 border-t-green-600 rounded-full animate-spin mb-4"></div>
        <p className="text-lg font-semibold text-gray-600">Loading farm information...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto mt-10">
        <div className="bg-red-50 border border-red-200 p-6 rounded-xl flex flex-col items-center text-center">
          <AlertTriangle size={48} className="text-red-500 mb-4" />
          <h2 className="text-xl font-bold text-red-900 mb-2">Unable to load parcel information</h2>
          <p className="text-red-700 mb-6">{error}</p>
          <div className="flex gap-4">
             <button onClick={() => window.location.reload()} className="px-6 py-2 bg-red-600 text-white rounded-lg font-bold hover:bg-red-700 transition">Retry</button>
             <Link to="/" className="px-6 py-2 bg-white text-gray-800 border border-gray-300 rounded-lg font-bold hover:bg-gray-50 transition">Go to Dashboard</Link>
          </div>
        </div>
      </div>
    );
  }

  if (!data || !data.parcel) return null;

  const parcel = data.parcel;
  const locationName = `${parcel.village || ''}, ${parcel.district || ''}`;
  const farmerName = parcel.name;
  const farmerPhone = parcel.phone;
  const area = parcel.area;
  const statusLabel = "Active";

  const renderOverview = () => {
    const rec = data.recommendation || {};
    const risks = data.risks || [];
    const markets = data.markets || [];
    const soil = data.soil_profiles || [];
    const weather = data.weather_data || [];
    const schemes = data.schemes || [];
    const irrigation = data.irrigation || [];
    const pests = data.pest_observations || [];
    const diseases = data.disease_observations || [];
    const inputs = data.input_usage || [];
    const cropSeasons = data.crop_seasons || [];

    return (
      <div className="space-y-8">
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
           {/* Recommendation */}
           <div className="border border-green-200 rounded-xl overflow-hidden shadow-sm">
            <div className="bg-green-600 p-3 flex justify-between items-center text-white">
              <h3 className="font-bold flex items-center gap-2"><Sprout size={16}/> Crop Recommendation</h3>
            </div>
            <div className="p-4 bg-white h-full">
              {rec.crop_name ? (
                <>
                  <p className="text-2xl font-bold text-gray-800">{rec.crop_name}</p>
                  <div className="mt-4 space-y-2 text-sm border-t border-gray-100 pt-3">
                     {rec.recommendation_text && <p className="italic text-gray-700 mb-2">"{rec.recommendation_text}"</p>}
                     <div className="flex justify-between"><span className="text-gray-500">Season:</span> <span>{rec.season} {rec.year}</span></div>
                     <div className="flex justify-between"><span className="text-gray-500">Confidence:</span> <span>{rec.confidence_score}%</span></div>
                  </div>
                </>
              ) : <EmptyTable message="No recommendation available." />}
            </div>
           </div>

           {/* Disasters */}
           <div className="border border-red-200 rounded-xl overflow-hidden shadow-sm col-span-1 md:col-span-2">
            <div className="bg-red-50 border-b border-red-200 p-3 flex justify-between items-center">
              <h3 className="font-bold text-red-900 flex items-center gap-2"><AlertTriangle size={16}/> Risk Assessment</h3>
            </div>
            <div className="p-4 bg-white h-full">
              {risks.length === 0 ? (
                <EmptyTable message="No current disaster risk detected." />
              ) : (
                <div className="space-y-3">
                   {risks.map((r, idx) => (
                     <div key={idx} className="bg-red-50 text-red-900 p-3 rounded-lg border border-red-200 text-sm flex justify-between items-center">
                       <div>
                         <p className="font-bold flex items-center gap-2">{r.disaster_name} <span className="bg-red-200 px-2 py-0.5 rounded-full text-xs">{r.risk_level}</span></p>
                         <p className="text-xs mt-1">{r.warning_message}</p>
                       </div>
                       <div className="text-right">
                         <p className="font-bold text-lg">{r.probability}%</p>
                         <p className="text-xs">Probability</p>
                       </div>
                     </div>
                   ))}
                </div>
              )}
            </div>
           </div>
         </div>

         {/* Soil Profile Table */}
         <div className="border border-gray-200 rounded-xl bg-white shadow-sm overflow-hidden">
            <div className="bg-gray-50 p-3 border-b border-gray-200 flex justify-between items-center">
              <h3 className="font-bold text-gray-800 flex items-center gap-2"><Activity size={18}/> Soil Profile</h3>
              <span className="text-xs text-gray-500 font-medium">Validated SoilGrids / Lab Observations</span>
            </div>
            <div className="p-0 overflow-x-auto">
              {soil.length === 0 ? <EmptyTable message="No soil records available for this parcel." /> : (() => {
                const hasP = soil.some(s => s.phosphorus !== null && s.phosphorus !== undefined);
                const hasK = soil.some(s => s.potassium !== null && s.potassium !== undefined);
                const hasMoist = soil.some(s => s.moisture !== null && s.moisture !== undefined);
                return (
                  <div>
                    <table className="w-full text-sm text-left">
                      <thead className="bg-gray-100 text-gray-600 font-medium">
                        <tr>
                          <th className="px-4 py-3">Sample Date</th>
                          <th className="px-4 py-3">USDA Soil Type</th>
                          <th className="px-4 py-3">pH</th>
                          <th className="px-4 py-3">Organic Carbon (%)</th>
                          <th className="px-4 py-3">Total N (g/kg)</th>
                          {hasP && <th className="px-4 py-3">P (mg/kg)</th>}
                          {hasK && <th className="px-4 py-3">K (mg/kg)</th>}
                          {hasMoist && <th className="px-4 py-3">Moisture (%)</th>}
                          <th className="px-4 py-3">Source & Confidence</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {soil.map((s, i) => (
                          <tr key={i} className="hover:bg-gray-50">
                            <td className="px-4 py-3 font-medium">{s.sample_date ? s.sample_date.split('T')[0] : 'N/A'}</td>
                            <td className="px-4 py-3">
                              <span className="bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded text-xs font-semibold">
                                {s.soil_type || 'Unclassified'}
                              </span>
                            </td>
                            <td className="px-4 py-3 font-bold">{s.ph ?? '-'}</td>
                            <td className="px-4 py-3">{s.organic_carbon !== null && s.organic_carbon !== undefined ? `${s.organic_carbon}%` : '-'}</td>
                            <td className="px-4 py-3">{s.nitrogen !== null && s.nitrogen !== undefined ? `${s.nitrogen} g/kg` : '-'}</td>
                            {hasP && <td className="px-4 py-3">{s.phosphorus}</td>}
                            {hasK && <td className="px-4 py-3">{s.potassium}</td>}
                            {hasMoist && <td className="px-4 py-3">{s.moisture}%</td>}
                            <td className="px-4 py-3 text-xs text-gray-500">
                              {s.source || 'Model Estimate'} {s.is_estimated ? '(Estimated ~250m grid)' : ''}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {!hasP && !hasK && (
                      <div className="px-4 py-2 bg-yellow-50/50 text-xs text-amber-800 border-t border-yellow-100 flex items-center justify-between">
                        <span>ℹ️ Phosphorus (P) & Potassium (K) are not modeled by satellite SoilGrids; omit empty columns to preserve data integrity. Available via manual soil test report.</span>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
         </div>

         {/* Weather Data Table */}
         <div className="border border-gray-200 rounded-xl bg-white shadow-sm overflow-hidden">
            <div className="bg-gray-50 p-3 border-b border-gray-200 flex justify-between items-center">
              <h3 className="font-bold text-gray-800 flex items-center gap-2"><CloudRain size={18}/> Weather Observations & Forecast</h3>
              <span className="text-xs text-gray-500 font-medium">Open-Meteo Real-time & 7-Day Model</span>
            </div>
            <div className="p-0 overflow-x-auto">
              {weather.length === 0 ? <EmptyTable message="No weather data available for this parcel." /> : (
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-100 text-gray-600 font-medium">
                    <tr>
                      <th className="px-4 py-3">Record Date</th>
                      <th className="px-4 py-3">Type</th>
                      <th className="px-4 py-3">Temp (°C)</th>
                      <th className="px-4 py-3">Rainfall (mm)</th>
                      <th className="px-4 py-3">Humidity (%)</th>
                      <th className="px-4 py-3">Wind Speed (km/h)</th>
                      <th className="px-4 py-3">Confidence</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {weather.map((w, i) => (
                      <tr key={i} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-medium">{w.record_date ? w.record_date.split('T')[0] : 'N/A'}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded text-xs font-semibold ${
                            w.data_type === 'CURRENT' ? 'bg-blue-100 text-blue-800' :
                            w.data_type === 'FORECAST' ? 'bg-purple-100 text-purple-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {w.data_type || 'OBSERVED'}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-bold">{w.temperature !== null && w.temperature !== undefined ? `${w.temperature}°C` : '-'}</td>
                        <td className="px-4 py-3">{w.rainfall !== null && w.rainfall !== undefined ? `${w.rainfall} mm` : '-'}</td>
                        <td className="px-4 py-3">{w.humidity !== null && w.humidity !== undefined ? `${w.humidity}%` : '-'}</td>
                        <td className="px-4 py-3">{w.wind_speed !== null && w.wind_speed !== undefined ? `${w.wind_speed} km/h` : '-'}</td>
                        <td className="px-4 py-3 text-xs text-gray-500">{w.confidence ? `${Math.round(w.confidence * 100)}%` : '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
         </div>

         {/* Crop Seasons */}
         <div className="border border-gray-200 rounded-xl bg-white shadow-sm overflow-hidden">
            <div className="bg-gray-50 p-3 border-b border-gray-200"><h3 className="font-bold text-gray-800 flex items-center gap-2"><Leaf size={18}/> Crop Seasons & Yield</h3></div>
            <div className="p-0 overflow-x-auto">
              {cropSeasons.length === 0 ? <EmptyTable message="No crop season records available for this parcel." /> : (
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-100 text-gray-600 font-medium">
                    <tr><th className="px-4 py-3">Season</th><th className="px-4 py-3">Year</th><th className="px-4 py-3">Crop</th><th className="px-4 py-3">Sowing Date</th><th className="px-4 py-3">Yield</th></tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {cropSeasons.map((c, i) => (
                      <tr key={i} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-medium capitalize">{c.season || '-'}</td>
                        <td className="px-4 py-3">{c.year || '-'}</td>
                        <td className="px-4 py-3 font-bold">{c.crop_name || '-'}</td>
                        <td className="px-4 py-3">{c.sowing_date ? c.sowing_date.split('T')[0] : '-'}</td>
                        <td className="px-4 py-3">{c.yield_amount ? `${c.yield_amount} ${c.unit}` : '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
         </div>

         <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
           {/* Irrigation */}
           <div className="border border-gray-200 rounded-xl bg-white shadow-sm overflow-hidden">
              <div className="bg-gray-50 p-3 border-b border-gray-200"><h3 className="font-bold text-gray-800 flex items-center gap-2"><Droplet size={18}/> Irrigation</h3></div>
              <div className="p-0">
                {irrigation.length === 0 ? <EmptyTable message="No irrigation records available for this parcel." /> : (
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-100 text-gray-600 font-medium">
                      <tr><th className="px-4 py-3">Date</th><th className="px-4 py-3">Source</th><th className="px-4 py-3">Amount (L)</th></tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {irrigation.map((ir, i) => (
                        <tr key={i} className="hover:bg-gray-50">
                          <td className="px-4 py-3">{ir.irrigation_date ? ir.irrigation_date.split('T')[0] : '-'}</td>
                          <td className="px-4 py-3">{ir.water_source || '-'}</td>
                          <td className="px-4 py-3">{ir.quantity_liters || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
           </div>

           {/* Input Usage */}
           <div className="border border-gray-200 rounded-xl bg-white shadow-sm overflow-hidden">
              <div className="bg-gray-50 p-3 border-b border-gray-200"><h3 className="font-bold text-gray-800 flex items-center gap-2"><Tractor size={18}/> Input Usage</h3></div>
              <div className="p-0">
                {inputs.length === 0 ? <EmptyTable message="No input usage records available for this parcel." /> : (
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-100 text-gray-600 font-medium">
                      <tr><th className="px-4 py-3">Date</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Name</th><th className="px-4 py-3">Quantity</th></tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {inputs.map((inp, i) => (
                        <tr key={i} className="hover:bg-gray-50">
                          <td className="px-4 py-3">{inp.usage_date ? inp.usage_date.split('T')[0] : '-'}</td>
                          <td className="px-4 py-3 capitalize">{inp.input_type || '-'}</td>
                          <td className="px-4 py-3">{inp.input_name || '-'}</td>
                          <td className="px-4 py-3">{inp.quantity ? `${inp.quantity} ${inp.unit}` : '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
           </div>
         </div>

         {/* Observations */}
         <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
           <div className="border border-gray-200 rounded-xl bg-white shadow-sm overflow-hidden">
              <div className="bg-gray-50 p-3 border-b border-gray-200"><h3 className="font-bold text-gray-800 flex items-center gap-2"><ShieldAlert size={18}/> Pest Observations</h3></div>
              <div className="p-0">
                {pests.length === 0 ? <EmptyTable message="No pest observations available for this parcel." /> : (
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-100 text-gray-600 font-medium">
                      <tr><th className="px-4 py-3">Date</th><th className="px-4 py-3">Pest</th><th className="px-4 py-3">Severity</th></tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {pests.map((p, i) => (
                        <tr key={i} className="hover:bg-gray-50">
                          <td className="px-4 py-3">{p.observation_date ? p.observation_date.split('T')[0] : '-'}</td>
                          <td className="px-4 py-3">{p.pest_name || '-'}</td>
                          <td className="px-4 py-3">{p.severity || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
           </div>
           
           <div className="border border-gray-200 rounded-xl bg-white shadow-sm overflow-hidden">
              <div className="bg-gray-50 p-3 border-b border-gray-200"><h3 className="font-bold text-gray-800 flex items-center gap-2"><AlertTriangle size={18}/> Disease Observations</h3></div>
              <div className="p-0">
                {diseases.length === 0 ? <EmptyTable message="No disease observations available for this parcel." /> : (
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-100 text-gray-600 font-medium">
                      <tr><th className="px-4 py-3">Date</th><th className="px-4 py-3">Disease</th><th className="px-4 py-3">Severity</th></tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {diseases.map((d, i) => (
                        <tr key={i} className="hover:bg-gray-50">
                          <td className="px-4 py-3">{d.observation_date ? d.observation_date.split('T')[0] : '-'}</td>
                          <td className="px-4 py-3">{d.disease_name || '-'}</td>
                          <td className="px-4 py-3">{d.severity || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
           </div>
         </div>

         {/* Markets & Schemes */}
         <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
           <div className="border border-gray-200 rounded-xl bg-white shadow-sm overflow-hidden">
               <div className="bg-gray-50 p-3 border-b border-gray-200"><h3 className="font-bold text-gray-800 flex items-center gap-2"><DollarSign size={18}/> Nearby Markets</h3></div>
               <div className="p-0">
                 {markets.length === 0 ? <EmptyTable message="No market data available for this parcel." /> : (
                   <table className="w-full text-sm text-left">
                     <thead className="bg-gray-100 text-gray-600 font-medium">
                       <tr><th className="px-4 py-3">Market</th><th className="px-4 py-3">Distance</th><th className="px-4 py-3">Est. Travel</th></tr>
                     </thead>
                     <tbody className="divide-y divide-gray-100">
                       {markets.map((m, idx) => (
                         <tr key={idx} className="hover:bg-gray-50">
                           <td className="px-4 py-3 font-medium">{m.market_name}</td>
                           <td className="px-4 py-3">{m.distance_km !== null && m.distance_km !== undefined ? `${m.distance_km} km` : 'Regional mandi'}</td>
                           <td className="px-4 py-3">{m.travel_time !== null && m.travel_time !== undefined ? `${m.travel_time} min` : '-'}</td>
                         </tr>
                       ))}
                     </tbody>
                   </table>
                 )}
               </div>
            </div>

            <div className="border border-gray-200 rounded-xl bg-white shadow-sm overflow-hidden">
               <div className="bg-gray-50 p-3 border-b border-gray-200"><h3 className="font-bold text-gray-800 flex items-center gap-2"><FileText size={18}/> Government Schemes</h3></div>
               <div className="p-0">
                 {schemes.length === 0 ? <EmptyTable message="No applicable schemes available for this farmer." /> : (
                   <table className="w-full text-sm text-left">
                     <thead className="bg-gray-100 text-gray-600 font-medium">
                       <tr><th className="px-4 py-3">Scheme</th><th className="px-4 py-3">Eligibility</th></tr>
                     </thead>
                     <tbody className="divide-y divide-gray-100">
                       {schemes.map((s, idx) => (
                         <tr key={idx} className="hover:bg-gray-50">
                           <td className="px-4 py-3 font-bold text-blue-800">{s.scheme_name}</td>
                           <td className="px-4 py-3">{s.eligibility}</td>
                         </tr>
                       ))}
                     </tbody>
                   </table>
                 )}
               </div>
            </div>
         </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto pb-10">
      {/* Navigation */}
      <div className="flex gap-4">
        <Link to="/" className="text-gray-600 hover:text-green-700 font-medium flex items-center gap-2 bg-white px-4 py-2 rounded-lg shadow-sm border border-gray-200 transition">
          <Home size={18} /> Home / Dashboard
        </Link>
        <Link to="/parcels" className="text-gray-600 hover:text-green-700 font-medium flex items-center gap-2 bg-white px-4 py-2 rounded-lg shadow-sm border border-gray-200 transition">
          <MapPin size={18} /> Back to Farms
        </Link>
      </div>

      {/* Header */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
            {locationName || `Parcel ${parcelId}`}
            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full border border-green-200">{statusLabel}</span>
          </h1>
          <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-600">
            <div className="flex items-center gap-1.5"><MapPin size={16} className="text-gray-400" /> {locationName}</div>
            <div className="flex items-center gap-1.5 font-medium text-gray-800 border-l border-gray-300 pl-4">
              <span className="text-gray-500 font-normal">Farmer ID:</span> {parcel.farmer_id}
            </div>
            <div className="flex items-center gap-1.5 font-medium text-gray-800 border-l border-gray-300 pl-4">
              <span className="text-gray-500 font-normal">Farmer:</span> {farmerName} {farmerPhone ? `(${farmerPhone})` : ''}
            </div>
            {area !== undefined && (
              <div className="flex items-center gap-1.5 font-medium text-gray-800 border-l border-gray-300 pl-4">
                <span className="text-gray-500 font-normal">Area:</span> {area} ha
              </div>
            )}
            <div className="flex items-center gap-1.5 font-medium text-gray-800 border-l border-gray-300 pl-4">
              <span className="text-gray-500 font-normal">Parcel ID:</span> {parcel.parcel_id}
            </div>
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6">
          {renderOverview()}
        </div>
      </div>
      
      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-[9999] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl p-8 max-w-sm w-full text-center animate-fade-in-up">
            <div className="mx-auto w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4">
              <CheckCircle size={32} />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Land registered successfully!</h2>
            <div className="bg-gray-50 p-3 rounded-lg mb-4 text-sm text-left">
              <p><span className="font-bold text-gray-700">Farmer ID:</span> {parcel.farmer_id}</p>
              <p><span className="font-bold text-gray-700">Parcel ID:</span> {parcel.parcel_id}</p>
            </div>
            <p className="text-gray-600 mb-6">The database update was successful and the farm has been successfully analyzed.</p>
            <div className="flex flex-col gap-3">
              <button 
                onClick={() => setShowSuccessModal(false)}
                className="w-full py-3 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 transition shadow-sm"
              >
                View Farm Dashboard
              </button>
              <Link 
                to="/"
                className="w-full py-3 bg-gray-100 text-gray-700 rounded-lg font-bold hover:bg-gray-200 transition shadow-sm border border-gray-200"
              >
                Go to Home / Dashboard
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}