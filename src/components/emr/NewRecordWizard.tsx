import React, { useState } from 'react';
import { useEMR } from '@/contexts/EMRContext';
import WizardStepper from './WizardStepper';
import PatientInfoStep from './steps/PatientInfoStep';
import ChiefComplaintStep from './steps/ChiefComplaintStep';
import MedicalHistoryStep from './steps/MedicalHistoryStep';
import MedicationsStep from './steps/MedicationsStep';
import ReviewOfSystemsStep from './steps/ReviewOfSystemsStep';
import SOAPNotesStep from './steps/SOAPNotesStep';
import { ArrowLeft, ArrowRight, Save, AlertTriangle, CheckCircle2, Loader2, PartyPopper, Download } from 'lucide-react';

export default function NewRecordWizard() {
  const {
    wizardStep, setWizardStep, validateCurrentStep, validateAll,
    completeness, saveRecord, convertToFHIR, fhirBundle,
    isSaving, errors, resetForm, setCurrentView,
  } = useEMR();

  const [showErrors, setShowErrors] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState('');

  const totalSteps = 6;

  const handleNext = () => {
    const valid = validateCurrentStep();
    if (!valid) {
      setShowErrors(true);
      return;
    }
    setShowErrors(false);
    if (wizardStep < totalSteps - 1) {
      setWizardStep(wizardStep + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrev = () => {
    if (wizardStep > 0) {
      setWizardStep(wizardStep - 1);
      setShowErrors(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSubmit = async () => {
    const valid = validateAll();
    if (!valid) {
      setShowErrors(true);
      setSaveError('Please complete all required fields before submitting.');
      return;
    }

    if (completeness.percentage < 100) {
      setSaveError(`Documentation is ${completeness.percentage}% complete. All fields must be filled (100%) before submission.`);
      return;
    }

    setSaveError('');
    const success = await saveRecord();
    if (success) {
      setSaveSuccess(true);
      await convertToFHIR();
    } else {
      setSaveError('Failed to save record. Please try again.');
    }
  };

  const handleDownloadFHIR = () => {
    if (!fhirBundle) return;
    const blob = new Blob([JSON.stringify(fhirBundle, null, 2)], { type: 'application/fhir+json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fhir-bundle-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleNewRecord = () => {
    resetForm();
    setSaveSuccess(false);
    setSaveError('');
    setShowErrors(false);
  };

  if (saveSuccess) {
    return (
      <div className="max-w-2xl mx-auto text-center py-12">
        <div className="bg-white rounded-2xl border border-slate-200 p-10 shadow-lg">
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-5">
            <PartyPopper size={36} className="text-emerald-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Record Saved Successfully!</h2>
          <p className="text-slate-500 mb-1">Documentation completeness: <span className="font-bold text-emerald-600">100%</span></p>
          <p className="text-slate-400 text-sm mb-6">The record has been saved to the database and converted to FHIR R4 format.</p>

          {fhirBundle && (
            <div className="bg-slate-50 rounded-xl p-4 mb-6 text-left">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-slate-700">FHIR Bundle Generated</span>
                <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-medium">
                  {fhirBundle.total} resources
                </span>
              </div>
              <pre className="text-xs text-slate-600 overflow-auto max-h-40 bg-white rounded-lg p-3 border border-slate-200">
                {JSON.stringify(fhirBundle, null, 2).substring(0, 500)}...
              </pre>
            </div>
          )}

          <div className="flex gap-3 justify-center">
            <button
              onClick={handleDownloadFHIR}
              className="flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-medium text-sm transition-colors"
            >
              <Download size={16} />
              Download FHIR JSON
            </button>
            <button
              onClick={handleNewRecord}
              className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium text-sm transition-colors"
            >
              New Record
            </button>
            <button
              onClick={() => { handleNewRecord(); setCurrentView('dashboard'); }}
              className="flex items-center gap-2 px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-medium text-sm transition-colors"
            >
              Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  const stepComponents = [
    <PatientInfoStep key={0} />,
    <ChiefComplaintStep key={1} />,
    <MedicalHistoryStep key={2} />,
    <MedicationsStep key={3} />,
    <ReviewOfSystemsStep key={4} />,
    <SOAPNotesStep key={5} />,
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">New Medical Record</h1>
          <p className="text-slate-500 text-sm">Complete all sections for 100% documentation completeness</p>
        </div>
        <button
          onClick={resetForm}
          className="text-sm text-slate-500 hover:text-red-600 transition-colors"
        >
          Reset Form
        </button>
      </div>

      <WizardStepper />

      {/* Error summary */}
      {showErrors && errors.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle size={16} className="text-red-600" />
            <span className="text-sm font-semibold text-red-800">
              {errors.length} validation {errors.length === 1 ? 'error' : 'errors'} found
            </span>
          </div>
          <ul className="space-y-1">
            {errors.slice(0, 5).map((err, i) => (
              <li key={i} className="text-xs text-red-600 flex items-center gap-1.5">
                <span className="w-1 h-1 bg-red-400 rounded-full flex-shrink-0" />
                <span className="font-medium">{err.section}:</span> {err.message}
              </li>
            ))}
            {errors.length > 5 && (
              <li className="text-xs text-red-500">...and {errors.length - 5} more</li>
            )}
          </ul>
        </div>
      )}

      {saveError && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 flex items-center gap-2">
          <AlertTriangle size={16} className="text-red-600 flex-shrink-0" />
          <span className="text-sm text-red-700">{saveError}</span>
        </div>
      )}

      {/* Step content */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6 min-h-[400px]">
        {stepComponents[wizardStep]}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={handlePrev}
          disabled={wizardStep === 0}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm transition-all ${
            wizardStep === 0
              ? 'text-slate-300 cursor-not-allowed'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <ArrowLeft size={16} />
          Previous
        </button>

        <div className="flex items-center gap-2">
          {/* Completeness badge */}
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
            completeness.percentage >= 100
              ? 'bg-emerald-50 text-emerald-700'
              : completeness.percentage >= 50
              ? 'bg-blue-50 text-blue-700'
              : 'bg-amber-50 text-amber-700'
          }`}>
            {completeness.percentage >= 100 ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
            {completeness.percentage}% Complete
          </div>
        </div>

        <div className="flex items-center gap-2">
          {wizardStep < totalSteps - 1 ? (
            <button
              onClick={handleNext}
              className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium text-sm transition-colors shadow-lg shadow-blue-600/25"
            >
              Next Step
              <ArrowRight size={16} />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={isSaving}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-medium text-sm transition-all shadow-lg ${
                completeness.percentage >= 100
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/25'
                  : 'bg-amber-600 hover:bg-amber-700 text-white shadow-amber-600/25'
              }`}
            >
              {isSaving ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={16} />
                  {completeness.percentage >= 100 ? 'Submit Record' : `Submit (${completeness.percentage}%)`}
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
