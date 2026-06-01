import React from 'react';
import { useEMR } from '@/contexts/EMRContext';
import { User, MessageSquare, History, Pill, Stethoscope, ClipboardList, Check } from 'lucide-react';

const steps = [
  { title: 'Patient Info', icon: <User size={16} /> },
  { title: 'Chief Complaint', icon: <MessageSquare size={16} /> },
  { title: 'Medical History', icon: <History size={16} /> },
  { title: 'Meds & Allergies', icon: <Pill size={16} /> },
  { title: 'Review of Systems', icon: <Stethoscope size={16} /> },
  { title: 'SOAP Notes', icon: <ClipboardList size={16} /> },
];

export default function WizardStepper() {
  const { wizardStep, setWizardStep, completeness } = useEMR();

  const sectionKeys = Object.keys(completeness.sections);
  const getStepComplete = (stepIndex: number): boolean => {
    const section = completeness.sections[sectionKeys[stepIndex]];
    return section ? section.completed === section.total && section.total > 0 : false;
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6">
      <div className="flex items-center justify-between">
        {steps.map((step, i) => (
          <React.Fragment key={i}>
            <button
              onClick={() => setWizardStep(i)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200 ${
                wizardStep === i
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/25'
                  : getStepComplete(i)
                  ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  : 'text-slate-500 hover:bg-slate-50'
              }`}
            >
              <span className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                wizardStep === i
                  ? 'bg-white/20'
                  : getStepComplete(i)
                  ? 'bg-emerald-200/50'
                  : 'bg-slate-100'
              }`}>
                {getStepComplete(i) && wizardStep !== i ? <Check size={12} /> : step.icon}
              </span>
              <span className="hidden xl:inline">{step.title}</span>
            </button>
            {i < steps.length - 1 && (
              <div className={`flex-1 h-0.5 mx-1 rounded-full ${
                getStepComplete(i) ? 'bg-emerald-300' : 'bg-slate-200'
              }`} />
            )}
          </React.Fragment>
        ))}
      </div>
      {/* Progress bar */}
      <div className="mt-3 flex items-center gap-3">
        <div className="flex-1 bg-slate-100 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all duration-700 ease-out ${
              completeness.percentage >= 100 ? 'bg-emerald-500' :
              completeness.percentage >= 50 ? 'bg-blue-500' : 'bg-amber-500'
            }`}
            style={{ width: `${completeness.percentage}%` }}
          />
        </div>
        <span className={`text-xs font-bold min-w-[3rem] text-right ${
          completeness.percentage >= 100 ? 'text-emerald-600' :
          completeness.percentage >= 50 ? 'text-blue-600' : 'text-amber-600'
        }`}>
          {completeness.percentage}%
        </span>
      </div>
    </div>
  );
}
