import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, User, CheckCircle, ArrowRight, Save, Activity } from 'lucide-react';
import ParcelBoundarySelector from '../components/maps/ParcelBoundarySelector';
import { submitOnboarding } from '../services/onboardingService';

export default function CreateParcel() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState('Initializing...');
  const [error, setError] = useState(null);
  
  // Real backend schema maps these exactly
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
  });
  
  const [boundaryData, setBoundaryData] = useState(null);

  const handleBoundaryComplete = (data) => {
    setBoundaryData(data);
    setStep(3);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    setIsProcessing(true);
    setError(null);
    setProcessingStatus('Validating land boundary...');
    
    try {
      // Small fake delay for UX since backend does this sequentially but fast
      setTimeout(() => setProcessingStatus('Analyzing soil and location...'), 1000);
      setTimeout(() => setProcessingStatus('Fetching weather & evaluating crops...'), 2000);
      setTimeout(() => setProcessingStatus('Finding nearby markets & checking schemes...'), 3000);
      setTimeout(() => setProcessingStatus('Assessing risk and finishing up...'), 4000);

      const response = await submitOnboarding(
        {
          name: formData.name,
          phone: formData.phone,
          email: formData.email || null
        },
        boundaryData.points
      );
      
      setIsProcessing(false);
      navigate(`/parcels/${response.parcel_id}`, { state: { success: true, onboardingResponse: response } });
    } catch (err) {
      setIsProcessing(false);
      setError(err.message || 'An error occurred during onboarding.');
    }
  };

  const renderProcessing = () => (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="w-20 h-20 border-4 border-green-200 border-t-green-600 rounded-full animate-spin mb-8"></div>
      <h2 className="text-2xl font-bold text-gray-800 mb-2">Analyzing your farm...</h2>
      <p className="text-green-600 font-semibold mb-6">{processingStatus}</p>
      
      <div className="mt-4 space-y-3 w-72">
        <div className="flex items-center gap-3 text-sm text-gray-600">
           <CheckCircle className="text-green-500" size={18} /> Validating land boundary
        </div>
        <div className="flex items-center gap-3 text-sm text-gray-600">
           <CheckCircle className="text-green-500" size={18} /> Detecting location & elevation
        </div>
        <div className="flex items-center gap-3 text-sm text-gray-600">
           <CheckCircle className="text-green-500" size={18} /> Analyzing soil profile
        </div>
        <div className="flex items-center gap-3 text-sm text-gray-600">
           <CheckCircle className="text-green-500" size={18} /> Fetching weather data
        </div>
        <div className="flex items-center gap-3 text-sm text-gray-600">
           <Activity className="text-blue-500 animate-pulse" size={18} /> Evaluating crops & markets
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Add New Farm</h1>
        <p className="text-gray-500">Onboard a farmer and their land into the GeoFarm system.</p>
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-lg border border-red-200">
          <p className="font-bold">Error:</p>
          <p>{error}</p>
          <button onClick={() => setError(null)} className="mt-2 text-sm underline">Dismiss</button>
        </div>
      )}

      {/* Stepper */}
      {!isProcessing && (
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-2">
          <div className="flex items-center justify-between relative">
            <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-full h-1 bg-gray-100 -z-10"></div>
            {[
              { num: 1, label: 'Farmer Info', icon: <User size={16}/> },
              { num: 2, label: 'Select Boundary', icon: <MapPin size={16}/> },
              { num: 3, label: 'Review Farm', icon: <CheckCircle size={16}/> }
            ].map(s => (
              <div key={s.num} className="flex flex-col items-center gap-2 bg-white px-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold border-2 transition-colors ${step >= s.num ? 'bg-green-600 border-green-600 text-white' : 'bg-white border-gray-200 text-gray-400'}`}>
                  {step > s.num ? <CheckCircle size={20}/> : s.num}
                </div>
                <span className={`text-xs font-semibold ${step >= s.num ? 'text-green-700' : 'text-gray-400'}`}>{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {isProcessing ? renderProcessing() : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          
          {step === 1 && (
            <div className="p-8 max-w-2xl mx-auto">
              <h2 className="text-xl font-bold text-gray-800 mb-6">Farmer Information</h2>
              <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setStep(2); }}>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                  <input type="text" required name="name" value={formData.name} onChange={handleInputChange} className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-green-500 focus:outline-none" placeholder="e.g. Rajesh Kumar" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number *</label>
                  <input type="tel" required name="phone" value={formData.phone} onChange={handleInputChange} className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-green-500 focus:outline-none" placeholder="e.g. 9876543210" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email Address (Optional)</label>
                  <input type="email" name="email" value={formData.email} onChange={handleInputChange} className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-green-500 focus:outline-none" placeholder="rajesh@example.com" />
                </div>
                <div className="pt-6">
                  <button type="submit" disabled={!formData.name || !formData.phone} className="w-full bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 transition flex justify-center items-center gap-2 disabled:opacity-50">
                    Next: Draw Boundary <ArrowRight size={18} />
                  </button>
                </div>
              </form>
            </div>
          )}

          {step === 2 && (
            <div className="p-4">
              <ParcelBoundarySelector onComplete={handleBoundaryComplete} onCancel={() => setStep(1)} />
            </div>
          )}

          {step === 3 && boundaryData && (
            <div className="p-8">
              <h2 className="text-xl font-bold text-gray-800 mb-6">Farm Summary</h2>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div className="bg-gray-50 border border-gray-200 rounded-xl p-5">
                     <h3 className="font-semibold text-gray-800 border-b border-gray-200 pb-2 mb-4">Farmer Details</h3>
                     <ul className="text-sm space-y-3 text-gray-600">
                       <li className="flex justify-between"><span>Name:</span> <span className="font-semibold text-gray-900">{formData.name}</span></li>
                       <li className="flex justify-between"><span>Phone:</span> <span className="font-semibold text-gray-900">{formData.phone}</span></li>
                       {formData.email && <li className="flex justify-between"><span>Email:</span> <span className="font-semibold text-gray-900">{formData.email}</span></li>}
                     </ul>
                  </div>

                  <div className="bg-green-50 border border-green-100 rounded-xl p-5">
                    <h3 className="font-semibold text-green-800 border-b border-green-200 pb-2 mb-4">Land Information</h3>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <p className="text-xs text-green-700 uppercase">Est. Area</p>
                        <p className="text-xl font-bold text-green-900">{boundaryData.area} ha</p>
                      </div>
                      <div>
                        <p className="text-xs text-green-700 uppercase">Boundary Points</p>
                        <p className="text-xl font-bold text-green-900">{boundaryData.points.length}</p>
                      </div>
                    </div>
                    <ul className="text-sm space-y-2 text-green-800 pt-2 border-t border-green-200">
                       <li className="flex justify-between"><span>Center Latitude:</span> <span className="font-mono font-semibold">{boundaryData.center.lat.toFixed(6)}</span></li>
                       <li className="flex justify-between"><span>Center Longitude:</span> <span className="font-mono font-semibold">{boundaryData.center.lng.toFixed(6)}</span></li>
                    </ul>
                  </div>
                </div>
                
                <div className="bg-gray-100 rounded-xl border border-gray-200 h-64 flex items-center justify-center flex-col relative overflow-hidden">
                   <MapPin size={48} className="text-green-500 mb-2 z-10" />
                   <p className="text-gray-600 font-medium z-10 text-center px-4">Boundary saved.<br/>Ready for backend spatial analysis.</p>
                   <svg className="absolute inset-0 w-full h-full text-green-500 opacity-20" viewBox="0 0 100 100" preserveAspectRatio="none">
                     <polygon points="20,80 80,90 90,40 50,20 10,40" fill="currentColor" />
                   </svg>
                </div>
              </div>

              <div className="pt-8 flex gap-4 border-t border-gray-100 mt-8">
                <button onClick={() => setStep(2)} className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-bold hover:bg-gray-50 transition">
                  Edit Boundary
                </button>
                <div className="flex-1"></div>
                <button onClick={handleSubmit} className="px-8 py-3 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 transition flex items-center gap-2 shadow-md">
                  <Save size={18} /> Submit Farm to Backend
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}