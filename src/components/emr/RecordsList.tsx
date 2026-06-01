import React, { useState } from 'react';
import { useEMR } from '@/contexts/EMRContext';
import { FolderOpen, Search, CheckCircle2, AlertTriangle, Clock, ChevronDown, ChevronUp, Download, Code2, RefreshCw, Printer } from 'lucide-react';

import PrintableReport from './PrintableReport';

export default function RecordsList() {
  const { savedRecords, loadRecords, isLoading, setFhirBundle, setCurrentView } = useEMR();
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [filter, setFilter] = useState<'all' | 'complete' | 'draft'>('all');
  const [printRecord, setPrintRecord] = useState<any>(null);

const handleGenerateHP = async (id: number) => {
  try {
    const res = await fetch(`/api/records/${id}`);
    const data = await res.json();

    if (!res.ok) {
      console.error("H&P fetch failed:", data);
      return;
    }

    const normalizedRecord = {
      ...data,

      // keep old Supabase-style nested patient shape for PrintableReport
      patients: {
        first_name: data.first_name,
        last_name: data.last_name,
        date_of_birth: data.date_of_birth,
        age: data.age,
        gender: data.gender,
        phone: data.phone,
        email: data.email,
        address: data.address,
        emergency_contact_name: data.emergency_contact_name,
        emergency_contact_phone: data.emergency_contact_phone,
        insurance_provider: data.insurance_provider,
        insurance_id: data.insurance_id,
        blood_type: data.blood_type,
        marital_status: data.marital_status,
        occupation: data.occupation,
      },

      // keep old soap_notes array shape
      soap_notes: data.soap_note ? [data.soap_note] : [],

      // ensure arrays always exist
      medications: data.medications || [],
      allergies: data.allergies || [],
    };

    console.log("NORMALIZED H&P RECORD:", normalizedRecord);
    setPrintRecord(normalizedRecord);
  } catch (err) {
    console.error("H&P fetch error:", err);
  }
};

  const filtered = savedRecords.filter(r => {
    const matchesSearch = search === '' ||
      `${r.first_name ?? ''} ${r.last_name ?? ''}`.toLowerCase().includes(search.toLowerCase()) ||
      r.chief_complaint?.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' ||
      (filter === 'complete' && (r.status === 'complete' || r.status === 'submitted')) ||
      (filter === 'draft' && r.status === 'draft');
    return matchesSearch && matchesFilter;
  });

const handleConvertToFHIR = async (id: number) => {
  try {
    const res = await fetch(`/api/fhir-convert/${id}`, {
      method: 'POST',
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      console.error('FHIR conversion failed:', data);
      return;
    }

    console.log('FHIR BUNDLE:', data.bundle);
    setFhirBundle(data.bundle);
    setCurrentView('fhir');
  } catch (err) {
    console.error('FHIR error:', err);
  }
};




 const handleDownload = async (id: number) => {
  try {
    const res = await fetch(`/api/records/${id}`);
    const data = await res.json();

    if (!res.ok) {
      console.error("Download fetch failed:", data);
      return;
    }

    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `record-${data.last_name || 'unknown'}-${data.record_date}.json`;
    a.click();
    URL.revokeObjectURL(url);
  } catch (err) {
    console.error("Download error:", err);
  }
};

  return (
    <div className="space-y-6">
      {/* Print-optimized global styles injected via style tag */}
      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          .fixed.inset-0.z-\\[100\\],
          .fixed.inset-0.z-\\[100\\] * { visibility: visible !important; }
          .fixed.inset-0.z-\\[100\\] {
            position: absolute !important;
            inset: 0 !important;
            background: white !important;
            overflow: visible !important;
            padding: 0 !important;
          }
          .print\\:hidden { display: none !important; }
          @page {
            size: A4;
            margin: 0.5in;
          }
          .break-inside-avoid { break-inside: avoid; }
          table { page-break-inside: auto; }
          tr { page-break-inside: avoid; page-break-after: auto; }
        }
      `}</style>

      {/* Print overlay */}
      {printRecord && (
        <PrintableReport record={printRecord} onClose={() => setPrintRecord(null)} />
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Medical Records</h1>
          <p className="text-slate-500 text-sm">{savedRecords.length} total records</p>
        </div>
        <button
          onClick={() => loadRecords()}
          className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-medium transition-colors"
        >
          <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Search & Filter */}
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by patient name or complaint..."
            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </div>
        <div className="flex bg-slate-100 rounded-xl p-1">
          {(['all', 'complete', 'draft'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors capitalize ${
                filter === f ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Records */}
      {isLoading ? (
        <div className="text-center py-12">
          <RefreshCw size={24} className="animate-spin text-blue-600 mx-auto mb-2" />
          <p className="text-slate-500 text-sm">Loading records...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
          <FolderOpen size={40} className="text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500 font-medium">No records found</p>
          <p className="text-slate-400 text-sm">
            {search ? 'Try a different search term' : 'Create your first medical record'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(record => (
            <div key={record.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-md transition-shadow">
              <button
                onClick={() => setExpandedId(expandedId === record.id ? null : record.id)}
                className="w-full p-4 flex items-center gap-4 text-left"
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  record.status === 'complete' || record.status === 'submitted' ? 'bg-emerald-50' : 'bg-amber-50'
                }`}>
                  {record.status === 'complete' || record.status === 'submitted'
                    ? <CheckCircle2 size={18} className="text-emerald-600" />
                    : <AlertTriangle size={18} className="text-amber-600" />
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800">
                    {record.first_name} {record.last_name}
                    <span className="text-slate-400 font-normal ml-2">
                    ({record.age}y, {record.gender})
                    </span>
                  </p>
                  <p className="text-xs text-slate-500 truncate">{record.chief_complaint}</p>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <div className={`text-sm font-bold ${
                    (record.completeness_score || 0) >= 100 ? 'text-emerald-600' : 'text-amber-600'
                  }`}>
                    {Math.round(record.completeness_score || 0)}%
                  </div>
                  <div className="flex items-center gap-1 text-xs text-slate-400">
                    <Clock size={12} />
                    {new Date(record.created_at).toLocaleDateString()}
                  </div>
                  {expandedId === record.id ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronDown size={16} className="text-slate-400" />}
                </div>
              </button>

              {expandedId === record.id && (
                <div className="px-4 pb-4 border-t border-slate-100">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    <div>
                      <h4 className="text-xs font-semibold text-slate-500 uppercase mb-1">Chief Complaint</h4>
                      <p className="text-sm text-slate-700">{record.chief_complaint}</p>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-slate-500 uppercase mb-1">HPI</h4>
                      <p className="text-sm text-slate-700 line-clamp-3">{record.hpi}</p>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-slate-500 uppercase mb-1">Past Medical History</h4>
                      <p className="text-sm text-slate-700 line-clamp-2">{record.past_medical_history}</p>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-slate-500 uppercase mb-1">Created By</h4>
                      <p className="text-sm text-slate-700">Dr. {record.created_by || 'Unknown'}</p>
                    </div>
                    {record.medications?.length > 0 && (
                      <div>
                        <h4 className="text-xs font-semibold text-slate-500 uppercase mb-1">Medications ({record.medications.length})</h4>
                        <div className="space-y-1">
                          {record.medications.map((m: any, i: number) => (
                            <p key={i} className="text-xs text-slate-600">{m.medication_name} - {m.dosage} {m.frequency}</p>
                          ))}
                        </div>
                      </div>
                    )}
                    {record.allergies?.length > 0 && (
                      <div>
                        <h4 className="text-xs font-semibold text-slate-500 uppercase mb-1">Allergies ({record.allergies.length})</h4>
                        <div className="space-y-1">
                          {record.allergies.map((a: any, i: number) => (
                            <p key={i} className="text-xs text-slate-600">{a.allergen} - {a.severity}</p>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t border-slate-100">
                   <button
                    onClick={() => handleGenerateHP(record.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700 transition-colors shadow-sm"
>
                    <Printer size={14} />
                     Generate H&P Report
                   </button>
                    <button
                      onClick={() => handleConvertToFHIR(record.id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-violet-50 text-violet-700 rounded-lg text-xs font-medium hover:bg-violet-100 transition-colors"
                    >
                      <Code2 size={14} />
                      Convert to FHIR
                    </button>
                    <button
                      onClick={() => handleDownload(record.id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 text-slate-700 rounded-lg text-xs font-medium hover:bg-slate-100 transition-colors"
                    >
                      <Download size={14} />
                      Download JSON
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

