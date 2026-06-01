import React from 'react';
import { useEMR } from '@/contexts/EMRContext';
import type { ViewMode } from '@/types/emr';
import { Activity, LayoutDashboard, FilePlus, FolderOpen, Code2, BarChart3, Users, LogOut, Stethoscope } from 'lucide-react';

const navItems: { id: ViewMode; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
  { id: 'new-record', label: 'New Record', icon: <FilePlus size={20} /> },
  { id: 'records', label: 'All Records', icon: <FolderOpen size={20} /> },
  { id: 'patients', label: 'Patients', icon: <Users size={20} /> },
  { id: 'fhir-viewer', label: 'FHIR Viewer', icon: <Code2 size={20} /> },
  { id: 'comparison', label: 'Comparison', icon: <BarChart3 size={20} /> },
];

export default function Sidebar() {
  const { currentView, setCurrentView, doctorName, logout, completeness } = useEMR();

  return (
    <aside className="w-64 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white flex flex-col min-h-screen border-r border-slate-700">
      {/* Logo */}
      <div className="p-5 border-b border-slate-700/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-600/30">
            <Stethoscope size={22} className="text-white" />
          </div>
          <div>
            <h1 className="font-bold text-base leading-tight">MedRecord</h1>
            <p className="text-[11px] text-slate-400 leading-tight">FHIR R4 EMR System</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1">
        <p className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold px-3 mb-2">Navigation</p>
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => setCurrentView(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
              currentView === item.id
                ? 'bg-blue-600/20 text-blue-400 shadow-sm'
                : 'text-slate-300 hover:bg-slate-700/50 hover:text-white'
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
            {item.id === 'new-record' && completeness.percentage > 0 && completeness.percentage < 100 && (
              <span className="ml-auto text-[10px] bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded-full font-semibold">
                {completeness.percentage}%
              </span>
            )}
          </button>
        ))}
      </nav>

      {/* Completeness indicator */}
      <div className="px-4 pb-3">
        <div className="bg-slate-800/80 rounded-xl p-3 border border-slate-700/50">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] text-slate-400 font-medium">Documentation</span>
            <Activity size={14} className="text-slate-500" />
          </div>
          <div className="w-full bg-slate-700 rounded-full h-2 mb-1">
            <div
              className={`h-2 rounded-full transition-all duration-500 ${
                completeness.percentage >= 100 ? 'bg-emerald-500' :
                completeness.percentage >= 50 ? 'bg-blue-500' : 'bg-amber-500'
              }`}
              style={{ width: `${completeness.percentage}%` }}
            />
          </div>
          <p className="text-[10px] text-slate-500">
            {completeness.completedFields}/{completeness.totalFields} fields complete
          </p>
        </div>
      </div>

      {/* User */}
      <div className="p-4 border-t border-slate-700/50">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center text-sm font-bold shadow-lg">
            {doctorName.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">Dr. {doctorName}</p>
            <p className="text-[10px] text-slate-400">Physician</p>
          </div>
          <button onClick={logout} className="p-1.5 hover:bg-slate-700 rounded-lg transition-colors" title="Logout">
            <LogOut size={16} className="text-slate-400" />
          </button>
        </div>
      </div>
    </aside>
  );
}
