import React from 'react';
import { useEMR } from '@/contexts/EMRContext';
import { Bell, Search, Menu, Activity } from 'lucide-react';

export default function Header({ onToggleSidebar }: { onToggleSidebar?: () => void }) {
  const { completeness, currentView } = useEMR();

  const viewTitles: Record<string, string> = {
    dashboard: 'Dashboard',
    'new-record': 'New Medical Record',
    records: 'Medical Records',
    patients: 'Patients',
    'fhir-viewer': 'FHIR R4 Viewer',
    comparison: 'Paper vs Digital Comparison',
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 flex-shrink-0">
      <div className="flex items-center gap-4">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden p-2 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <Menu size={20} className="text-slate-600" />
        </button>
        <div>
          <h2 className="text-sm font-semibold text-slate-800">{viewTitles[currentView] || 'EMR System'}</h2>
          <p className="text-[11px] text-slate-400">HL7 FHIR R4 Compliant Electronic Medical Records</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Live completeness indicator */}
        {completeness.percentage > 0 && completeness.percentage < 100 && (
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-blue-50 rounded-lg">
            <Activity size={14} className="text-blue-600" />
            <span className="text-xs font-semibold text-blue-700">{completeness.percentage}% Complete</span>
            <div className="w-16 bg-blue-200 rounded-full h-1.5">
              <div
                className="h-1.5 bg-blue-600 rounded-full transition-all"
                style={{ width: `${completeness.percentage}%` }}
              />
            </div>
          </div>
        )}

        <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors relative">
          <Bell size={18} className="text-slate-500" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-600 rounded-full" />
        </button>
      </div>
    </header>
  );
}
