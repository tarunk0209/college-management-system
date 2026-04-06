import React, { useState } from 'react';
import api from '../utils/api';
import { useCollege } from '../utils/GlobalContext';
import { FaFileExcel, FaDownload } from 'react-icons/fa';
import { MdGeneratingTokens } from 'react-icons/md';

const reportTypes = [
  { value: 'academy', label: 'Academy Report' },
  { value: 'assignment', label: 'Assignment Report' },
  { value: 'attendance', label: 'Attendance Report' },
  { value: 'backlogs', label: 'Backlogs Report' },
  { value: 'leave', label: 'Leave Report' },
  { value: 'library', label: 'Library Report' },
  { value: 'material', label: 'Material Report' },
  { value: 'payment', label: 'Payment Report' },
  { value: 'user', label: 'User Report' },
];

const GenerateReport = () => {
  const { bearerHeader } = useCollege();
  const [selectedType, setSelectedType] = useState('');
  const [generating, setGenerating] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!selectedType) return;
    setError('');
    setGenerating(true);
    setGenerated(false);
    try {
      await api.post('/auth/generate-reports', null, bearerHeader);
      setGenerated(true);
    } catch (err) {
      setError('Failed to generate report. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  const handleDownload = async () => {
    if (!selectedType) return;
    setError('');
    setDownloading(true);
    try {
      const res = await api.get(`/auth/generate-reports?reportType=${selectedType}`, {
        ...bearerHeader,
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${selectedType}_report.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError('Failed to download report. Please generate it first.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Generate Reports</h2>
        <p className="text-gray-500 text-sm mt-1">Select a report type, generate it, then download as Excel.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        {/* Report Type Grid */}
        <p className="text-sm font-semibold text-gray-700 mb-3">Select Report Type</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
          {reportTypes.map((r) => (
            <button
              key={r.value}
              onClick={() => { setSelectedType(r.value); setGenerated(false); setError(''); }}
              className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-medium transition-all ${
                selectedType === r.value
                  ? 'bg-emerald-500 text-white border-emerald-500 shadow-md'
                  : 'bg-gray-50 text-gray-600 border-gray-200 hover:border-emerald-300 hover:bg-emerald-50'
              }`}
            >
              <FaFileExcel className={selectedType === r.value ? 'text-white' : 'text-emerald-500'} />
              {r.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-lg">
            ⚠️ {error}
          </div>
        )}

        {generated && (
          <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm px-4 py-3 rounded-lg">
            ✅ Report generated successfully! You can now download it.
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            onClick={handleGenerate}
            disabled={!selectedType || generating}
            className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold px-6 py-3 rounded-xl transition shadow-sm"
          >
            {generating ? (
              <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
            ) : <MdGeneratingTokens className="w-4 h-4" />}
            {generating ? 'Generating...' : 'Generate'}
          </button>

          <button
            onClick={handleDownload}
            disabled={!generated || downloading}
            className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold px-6 py-3 rounded-xl transition shadow-sm"
          >
            {downloading ? (
              <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
            ) : <FaDownload className="w-4 h-4" />}
            {downloading ? 'Downloading...' : 'Download Excel'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default GenerateReport;
