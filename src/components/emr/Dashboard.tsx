import React from 'react';
import { useEMR } from '@/contexts/EMRContext';
import { FilePlus, FolderOpen, Activity, TrendingUp, Users, FileCheck, AlertTriangle, CheckCircle2, Clock, BarChart3, Code2 } from 'lucide-react';

function StatCard({ icon, label, value, sub, color }: { icon: React.ReactNode; label: string; value: string | number; sub?: string; color: string }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 hover:shadow-lg transition-all duration-300 group">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-500 font-medium">{label}</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{value}</p>
          {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
        </div>
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color} group-hover:scale-110 transition-transform`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

function CompletenessRing({ percentage }: { percentage: number }) {
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;
  const color = percentage >= 100 ? '#10b981' : percentage >= 75 ? '#3b82f6' : percentage >= 50 ? '#f59e0b' : '#ef4444';

  return (
    <div className="relative w-36 h-36">
      <svg className="w-36 h-36 -rotate-90" viewBox="0 0 140 140">
        <circle cx="70" cy="70" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="10" />
        <circle
          cx="70" cy="70" r={radius} fill="none" stroke={color} strokeWidth="10"
          strokeDasharray={circumference} strokeDashoffset={offset}
          strokeLinecap="round" className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold text-slate-800">{percentage}%</span>
        <span className="text-xs text-slate-500">Complete</span>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { savedRecords, setCurrentView, completeness, comparisonScores, doctorName } = useEMR();

  const totalRecords = savedRecords.length;
  const completeRecords = savedRecords.filter(r => r.status === 'complete' || r.status === 'submitted').length;
  const draftRecords = savedRecords.filter(r => r.status === 'draft').length;
  const avgCompleteness = totalRecords > 0
    ? Math.round(savedRecords.reduce((sum, r) => sum + (r.completeness_score || 0), 0) / totalRecords)
    : 0;

  const uniquePatients = new Set(savedRecords.map(r => r.patient_id)).size;

  const recentRecords = savedRecords.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
          <p className="text-slate-500 text-sm mt-0.5">Welcome back, Dr. {doctorName}. Here's your documentation overview.</p>
        </div>
        <button
          onClick={() => setCurrentView('new-record')}
          className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium text-sm transition-colors shadow-lg shadow-blue-600/25"
        >
          <FilePlus size={18} />
          New Record
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<FolderOpen size={20} className="text-blue-600" />} label="Total Records" value={totalRecords} sub="All time" color="bg-blue-50" />
        <StatCard icon={<CheckCircle2 size={20} className="text-emerald-600" />} label="Complete" value={completeRecords} sub={`${totalRecords > 0 ? Math.round((completeRecords / totalRecords) * 100) : 0}% completion rate`} color="bg-emerald-50" />
        <StatCard icon={<Users size={20} className="text-violet-600" />} label="Patients" value={uniquePatients} sub="Registered" color="bg-violet-50" />
        <StatCard icon={<TrendingUp size={20} className="text-amber-600" />} label="Avg Completeness" value={`${avgCompleteness}%`} sub="Across all records" color="bg-amber-50" />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Current Record Completeness */}
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h3 className="text-sm font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <Activity size={16} className="text-blue-600" />
            Current Record Progress
          </h3>
          <div className="flex justify-center mb-4">
            <CompletenessRing percentage={completeness.percentage} />
          </div>
          <div className="space-y-2">
            {Object.entries(completeness.sections).map(([name, data]) => (
              <div key={name}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-600 font-medium">{name}</span>
                  <span className={`font-semibold ${data.completed === data.total ? 'text-emerald-600' : 'text-slate-400'}`}>
                    {data.completed}/{data.total}
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-1.5">
                  <div
                    className={`h-1.5 rounded-full transition-all duration-500 ${
                      data.completed === data.total ? 'bg-emerald-500' :
                      data.completed > 0 ? 'bg-blue-500' : 'bg-slate-200'
                    }`}
                    style={{ width: `${data.total > 0 ? (data.completed / data.total) * 100 : 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          {completeness.percentage < 100 && completeness.percentage > 0 && (
            <button
              onClick={() => setCurrentView('new-record')}
              className="mt-4 w-full py-2 bg-blue-50 text-blue-600 rounded-lg text-sm font-medium hover:bg-blue-100 transition-colors"
            >
              Continue Documentation
            </button>
          )}
        </div>

        {/* Recent Records */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
              <Clock size={16} className="text-blue-600" />
              Recent Records
            </h3>
            <button onClick={() => setCurrentView('records')} className="text-xs text-blue-600 hover:text-blue-700 font-medium">
              View All
            </button>
          </div>
          {recentRecords.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <FileCheck size={28} className="text-slate-400" />
              </div>
              <p className="text-slate-500 text-sm font-medium">No records yet</p>
              <p className="text-slate-400 text-xs mt-1">Create your first medical record to get started</p>
              <button
                onClick={() => setCurrentView('new-record')}
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
              >
                Create Record
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {recentRecords.map((rec, i) => (
                <div key={rec.id || i} className="flex items-center gap-4 p-3 rounded-lg hover:bg-slate-50 transition-colors group">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    rec.status === 'complete' || rec.status === 'submitted' ? 'bg-emerald-50' : 'bg-amber-50'
                  }`}>
                    {rec.status === 'complete' || rec.status === 'submitted'
                      ? <CheckCircle2 size={18} className="text-emerald-600" />
                      : <AlertTriangle size={18} className="text-amber-600" />
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">
                      {rec.patients?.first_name} {rec.patients?.last_name}
                    </p>
                    <p className="text-xs text-slate-400 truncate">{rec.chief_complaint}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className={`text-sm font-semibold ${
                      (rec.completeness_score || 0) >= 100 ? 'text-emerald-600' : 'text-amber-600'
                    }`}>
                      {Math.round(rec.completeness_score || 0)}%
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {new Date(rec.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          onClick={() => setCurrentView('new-record')}
          className="bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-xl p-5 text-left hover:from-blue-500 hover:to-blue-600 transition-all group shadow-lg shadow-blue-600/20"
        >
          <FilePlus size={24} className="mb-3 group-hover:scale-110 transition-transform" />
          <h3 className="font-semibold text-base">New Medical Record</h3>
          <p className="text-blue-200 text-xs mt-1">Start a complete patient documentation</p>
        </button>
        <button
          onClick={() => setCurrentView('fhir-viewer')}
          className="bg-gradient-to-br from-violet-600 to-violet-700 text-white rounded-xl p-5 text-left hover:from-violet-500 hover:to-violet-600 transition-all group shadow-lg shadow-violet-600/20"
        >
          <Code2 size={24} className="mb-3 group-hover:scale-110 transition-transform" />
          <h3 className="font-semibold text-base">FHIR Converter</h3>
          <p className="text-violet-200 text-xs mt-1">Convert records to HL7 FHIR R4 JSON</p>
        </button>
        <button
          onClick={() => setCurrentView('comparison')}
          className="bg-gradient-to-br from-emerald-600 to-emerald-700 text-white rounded-xl p-5 text-left hover:from-emerald-500 hover:to-emerald-600 transition-all group shadow-lg shadow-emerald-600/20"
        >
          <BarChart3 size={24} className="mb-3 group-hover:scale-110 transition-transform" />
          <h3 className="font-semibold text-base">Paper vs Digital</h3>
          <p className="text-emerald-200 text-xs mt-1">Compare documentation completeness</p>
        </button>
      </div>
    </div>
  );
}
