import React, { useState } from 'react';
import { EMRProvider, useEMR } from '@/contexts/EMRContext';
import LoginScreen from '@/components/emr/LoginScreen';
import Sidebar from '@/components/emr/Sidebar';
import Header from '@/components/emr/Header';
import Dashboard from '@/components/emr/Dashboard';
import NewRecordWizard from '@/components/emr/NewRecordWizard';
import RecordsList from '@/components/emr/RecordsList';
import PatientsList from '@/components/emr/PatientsList';
import FHIRViewer from '@/components/emr/FHIRViewer';
import ComparisonModule from '@/components/emr/ComparisonModule';

function EMRApp() {
  const { isAuthenticated, currentView } = useEMR();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  const renderView = () => {
    switch (currentView) {
      case 'dashboard': return <Dashboard />;
      case 'new-record': return <NewRecordWizard />;
      case 'records': return <RecordsList />;
      case 'patients': return <PatientsList />;
      case 'fhir-viewer': return <FHIRViewer />;
      case 'comparison': return <ComparisonModule />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar - desktop */}
      <div className="hidden lg:block flex-shrink-0">
        <Sidebar />
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className="relative w-64 h-full">
            <Sidebar />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        <Header onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
        <main className="flex-1 overflow-auto p-6">
          <div className="max-w-7xl mx-auto">
            {renderView()}
          </div>
        </main>

        {/* Footer */}
        <footer className="border-t border-slate-200 bg-white px-6 py-3 flex items-center justify-between text-xs text-slate-400 flex-shrink-0">
          <span>MedRecord EMR System v1.0 &middot; HL7 FHIR R4 Compliant</span>
          <span>Health Informatics Research &middot; {new Date().getFullYear()}</span>
        </footer>
      </div>
    </div>
  );
}

const AppLayout: React.FC = () => {
  return (
    <EMRProvider>
      <EMRApp />
    </EMRProvider>
  );
};

export default AppLayout;
