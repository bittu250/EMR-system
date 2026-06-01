import React, { useState } from 'react';
import { useEMR } from '@/contexts/EMRContext';
import { Code2, Download, Copy, Check, FileJson, RefreshCw, ChevronDown, ChevronRight } from 'lucide-react';

function ResourceCard({ resource, index }: { resource: any; index: number }) {
  const [expanded, setExpanded] = useState(false);

  const typeColors: Record<string, string> = {
    Patient: 'bg-blue-50 text-blue-700 border-blue-200',
    Condition: 'bg-red-50 text-red-700 border-red-200',
    Observation: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    MedicationStatement: 'bg-violet-50 text-violet-700 border-violet-200',
    AllergyIntolerance: 'bg-amber-50 text-amber-700 border-amber-200',
    FamilyMemberHistory: 'bg-pink-50 text-pink-700 border-pink-200',
  };

  const colorClass = typeColors[resource.resourceType] || 'bg-slate-50 text-slate-700 border-slate-200';

  return (
    <div className={`rounded-xl border overflow-hidden ${colorClass}`}>
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-3 flex items-center gap-3 text-left"
      >
        {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-white/50 border border-current/10">
          {resource.resourceType}
        </span>
        <span className="text-xs opacity-70 truncate flex-1">
          {resource.id || `Resource #${index + 1}`}
        </span>
      </button>
      {expanded && (
        <div className="px-3 pb-3">
          <pre className="text-[11px] bg-white/70 rounded-lg p-3 overflow-auto max-h-60 font-mono leading-relaxed">
            {JSON.stringify(resource, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}

export default function FHIRViewer() {
  const { fhirBundle, convertToFHIR, completeness } = useEMR();
  const [copied, setCopied] = useState(false);
  const [isConverting, setIsConverting] = useState(false);

  const handleConvert = async () => {
    setIsConverting(true);
    await convertToFHIR();
    setIsConverting(false);
  };

  const handleCopy = () => {
    if (!fhirBundle) return;
    navigator.clipboard.writeText(JSON.stringify(fhirBundle, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!fhirBundle) return;
    const blob = new Blob([JSON.stringify(fhirBundle, null, 2)], { type: 'application/fhir+json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fhir-bundle-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const resourceCounts = fhirBundle?.entry?.reduce((acc: Record<string, number>, entry: any) => {
    const type = entry.resource?.resourceType || 'Unknown';
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>) || {};

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">FHIR R4 Viewer</h1>
          <p className="text-slate-500 text-sm">Convert and view medical records as HL7 FHIR R4 resources</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleConvert}
            disabled={isConverting || completeness.percentage === 0}
            className="flex items-center gap-2 px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-violet-600/25"
          >
            {isConverting ? <RefreshCw size={16} className="animate-spin" /> : <Code2 size={16} />}
            Convert Current Record
          </button>
        </div>
      </div>

      {!fhirBundle ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <div className="w-20 h-20 bg-violet-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <FileJson size={36} className="text-violet-400" />
          </div>
          <h3 className="text-lg font-semibold text-slate-700 mb-1">No FHIR Bundle Generated</h3>
          <p className="text-slate-400 text-sm mb-4">
            {completeness.percentage === 0
              ? 'Start filling out a medical record first, then convert it to FHIR.'
              : 'Click "Convert Current Record" to generate FHIR resources from the current form data.'
            }
          </p>
          {completeness.percentage > 0 && (
            <button
              onClick={handleConvert}
              className="px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-sm font-medium transition-colors"
            >
              Generate FHIR Bundle
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Bundle summary */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-800">FHIR Bundle Summary</h3>
                <p className="text-xs text-slate-400">
                  Type: {fhirBundle.type} | Generated: {new Date(fhirBundle.timestamp).toLocaleString()}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium transition-colors"
                >
                  {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                  {copied ? 'Copied!' : 'Copy'}
                </button>
                <button
                  onClick={handleDownload}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-violet-50 text-violet-700 rounded-lg text-xs font-medium hover:bg-violet-100 transition-colors"
                >
                  <Download size={14} />
                  Download
                </button>
              </div>
            </div>

            {/* Resource type badges */}
            <div className="flex flex-wrap gap-2">
              {Object.entries(resourceCounts).map(([type, count]) => (
                <span key={type} className="text-xs px-2.5 py-1 bg-slate-100 text-slate-600 rounded-lg font-medium">
                  {type}: {count as number}
                </span>
              ))}
              <span className="text-xs px-2.5 py-1 bg-violet-100 text-violet-700 rounded-lg font-bold">
                Total: {fhirBundle.total}
              </span>
            </div>
          </div>

          {/* Individual resources */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-700">Resources</h3>
            {fhirBundle.entry?.map((entry: any, i: number) => (
              <ResourceCard key={i} resource={entry.resource} index={i} />
            ))}
          </div>

          {/* Full JSON */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-slate-800">Full FHIR Bundle (JSON)</h3>
              <span className="text-xs text-slate-400 font-mono">application/fhir+json</span>
            </div>
            <pre className="text-[11px] bg-slate-50 rounded-xl p-4 overflow-auto max-h-96 font-mono text-slate-600 leading-relaxed border border-slate-100">
              {JSON.stringify(fhirBundle, null, 2)}
            </pre>
          </div>
        </>
      )}
    </div>
  );
}
