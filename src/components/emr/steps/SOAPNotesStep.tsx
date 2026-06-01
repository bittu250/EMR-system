import React from 'react';
import { useEMR } from '@/contexts/EMRContext';
import { FormField, TextArea, TextInput, SectionHeader } from '@/components/emr/FormField';
import { ClipboardList, Heart, Thermometer } from 'lucide-react';

export default function SOAPNotesStep() {
  const { soapNote, setSoapNote, errors } = useEMR();
  const getError = (field: string) => errors.find(e => e.field === field)?.message;

  const updateVital = (key: string, value: string) => {
    setSoapNote({
      ...soapNote,
      vitals: { ...soapNote.vitals, [key]: value },
    });
  };

  return (
    <div className="space-y-6">
      {/* Vitals */}
      <SectionHeader
        title="Vital Signs"
        description="Record the patient's current vital signs."
        icon={<Heart size={20} />}
      />

      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-xl p-5">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <FormField label="Systolic BP (mmHg)" error={getError('bp_systolic')}>
              <TextInput
                type="number"
                value={soapNote.vitals.blood_pressure_systolic}
                onChange={v => updateVital('blood_pressure_systolic', v)}
                placeholder="120"
                error={!!getError('bp_systolic')}
              />
            </FormField>
          </div>
          <div>
            <FormField label="Diastolic BP (mmHg)" error={getError('bp_diastolic')}>
              <TextInput
                type="number"
                value={soapNote.vitals.blood_pressure_diastolic}
                onChange={v => updateVital('blood_pressure_diastolic', v)}
                placeholder="80"
                error={!!getError('bp_diastolic')}
              />
            </FormField>
          </div>
          <div>
            <FormField label="Heart Rate (bpm)" error={getError('heart_rate')}>
              <TextInput
                type="number"
                value={soapNote.vitals.heart_rate}
                onChange={v => updateVital('heart_rate', v)}
                placeholder="72"
                error={!!getError('heart_rate')}
              />
            </FormField>
          </div>
          <div>
            <FormField label="Temperature (°C)" error={getError('temperature')}>
              <TextInput
                type="number"
                value={soapNote.vitals.temperature}
                onChange={v => updateVital('temperature', v)}
                placeholder="36.8"
                error={!!getError('temperature')}
              />
            </FormField>
          </div>
          <div>
            <FormField label="Respiratory Rate (/min)" error={getError('respiratory_rate')}>
              <TextInput
                type="number"
                value={soapNote.vitals.respiratory_rate}
                onChange={v => updateVital('respiratory_rate', v)}
                placeholder="16"
                error={!!getError('respiratory_rate')}
              />
            </FormField>
          </div>
          <div>
            <FormField label="SpO2 (%)" error={getError('oxygen_saturation')}>
              <TextInput
                type="number"
                value={soapNote.vitals.oxygen_saturation}
                onChange={v => updateVital('oxygen_saturation', v)}
                placeholder="98"
                error={!!getError('oxygen_saturation')}
              />
            </FormField>
          </div>
          <div>
            <FormField label="Weight (kg)" required={false}>
              <TextInput
                type="number"
                value={soapNote.vitals.weight}
                onChange={v => updateVital('weight', v)}
                placeholder="70"
              />
            </FormField>
          </div>
          <div>
            <FormField label="Height (cm)" required={false}>
              <TextInput
                type="number"
                value={soapNote.vitals.height}
                onChange={v => updateVital('height', v)}
                placeholder="175"
              />
            </FormField>
          </div>
        </div>

        {/* BMI Calculator */}
        {soapNote.vitals.weight && soapNote.vitals.height && (
          <div className="mt-3 pt-3 border-t border-blue-200">
            <div className="flex items-center gap-2">
              <Thermometer size={14} className="text-blue-600" />
              <span className="text-sm text-blue-800 font-medium">
                BMI: {(Number(soapNote.vitals.weight) / Math.pow(Number(soapNote.vitals.height) / 100, 2)).toFixed(1)} kg/m²
              </span>
              <span className="text-xs text-blue-600">
                ({(() => {
                  const bmi = Number(soapNote.vitals.weight) / Math.pow(Number(soapNote.vitals.height) / 100, 2);
                  if (bmi < 18.5) return 'Underweight';
                  if (bmi < 25) return 'Normal';
                  if (bmi < 30) return 'Overweight';
                  return 'Obese';
                })()})
              </span>
            </div>
          </div>
        )}
      </div>

      {/* SOAP Notes */}
      <SectionHeader
        title="SOAP Notes"
        description="Document the clinical encounter using the Subjective, Objective, Assessment, Plan format."
        icon={<ClipboardList size={20} />}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-4">
          <FormField
            label="Subjective (S)"
            error={getError('subjective')}
            hint="Patient's description of symptoms, concerns, and history"
          >
            <TextArea
              value={soapNote.subjective}
              onChange={v => setSoapNote({ ...soapNote, subjective: v })}
              placeholder="Patient reports...&#10;- Chief complaint in patient's words&#10;- Associated symptoms&#10;- Relevant history"
              rows={6}
              error={!!getError('subjective')}
            />
          </FormField>
        </div>

        <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-4">
          <FormField
            label="Objective (O)"
            error={getError('objective')}
            hint="Physical examination findings, lab results, imaging"
          >
            <TextArea
              value={soapNote.objective}
              onChange={v => setSoapNote({ ...soapNote, objective: v })}
              placeholder="Physical Exam:&#10;- General appearance&#10;- Vital signs (see above)&#10;- System-specific findings&#10;&#10;Lab/Imaging:&#10;- Results"
              rows={6}
              error={!!getError('objective')}
            />
          </FormField>
        </div>

        <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-4">
          <FormField
            label="Assessment (A)"
            error={getError('assessment')}
            hint="Clinical diagnosis, differential diagnoses, clinical reasoning"
          >
            <TextArea
              value={soapNote.assessment}
              onChange={v => setSoapNote({ ...soapNote, assessment: v })}
              placeholder="1. Primary diagnosis&#10;2. Differential diagnoses&#10;3. Clinical reasoning&#10;4. Prognosis"
              rows={6}
              error={!!getError('assessment')}
            />
          </FormField>
        </div>

        <div className="bg-violet-50/50 border border-violet-100 rounded-xl p-4">
          <FormField
            label="Plan (P)"
            error={getError('plan')}
            hint="Treatment plan, medications, follow-up, referrals, patient education"
          >
            <TextArea
              value={soapNote.plan}
              onChange={v => setSoapNote({ ...soapNote, plan: v })}
              placeholder="1. Medications prescribed&#10;2. Diagnostic tests ordered&#10;3. Referrals&#10;4. Follow-up schedule&#10;5. Patient education"
              rows={6}
              error={!!getError('plan')}
            />
          </FormField>
        </div>
      </div>
    </div>
  );
}
