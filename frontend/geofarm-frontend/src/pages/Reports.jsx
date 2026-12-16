import { useState } from 'react';
import { FileText, Download, Search } from 'lucide-react';
import { getReport, getReportExportUrl } from '../services/reportService';

export default function Reports() {
  const [reportId, setReportId] = useState('');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!reportId.trim()) return;
    
    setLoading(true);
    setError(null);
    setReport(null);
    
    try {
      const res = await getReport(reportId.trim());
      setReport(res);
    } catch (err) {
      setError("Report not found or error loading report.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto mt-10">
      <div className="flex justify-between items-center">
        <div>
           <h1 className="text-3xl font-bold text-gray-800">Farm Assessment Reports</h1>
           <p className="text-gray-500">View and download comprehensive HTML assessment reports.</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center mt-4">
         <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
           <FileText size={24} />
         </div>
         <h2 className="text-xl font-bold text-gray-800 mb-2">Find a Report</h2>
         
         <form onSubmit={handleSearch} className="flex max-w-sm mx-auto gap-2 mb-4">
            <input 
              type="text" 
              value={reportId}
              onChange={e => setReportId(e.target.value)}
              placeholder="Report ID (e.g. 1)" 
              className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
            <button type="submit" disabled={!reportId || loading} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-bold disabled:opacity-50 transition">
               {loading ? 'Searching...' : 'Search'}
            </button>
         </form>
         
         {error && <p className="text-red-500 text-sm font-medium">{error}</p>}
      </div>
      
      {report && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <h3 className="font-bold text-xl text-gray-800 flex items-center gap-2"><FileText size={20}/> Report #{report.report_id}</h3>
            <div className="mt-2 text-sm text-gray-600 space-y-1">
              <p><span className="font-medium text-gray-500">Type:</span> {report.report_type}</p>
              <p><span className="font-medium text-gray-500">Generated:</span> {report.generated_date}</p>
              <p><span className="font-medium text-gray-500">Farmer ID:</span> {report.farmer_id} &nbsp;|&nbsp; <span className="font-medium text-gray-500">Parcel ID:</span> {report.parcel_id}</p>
            </div>
          </div>
          
          <a 
            href={getReportExportUrl(report.report_id)} 
            target="_blank" 
            rel="noreferrer"
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-bold flex items-center gap-2 shadow-sm transition"
          >
            <Download size={20}/> Download HTML Report
          </a>
        </div>
      )}
    </div>
  );
}