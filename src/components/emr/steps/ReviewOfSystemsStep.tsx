import React from 'react';
import { useEMR } from '@/contexts/EMRContext';
import { FormField, TextArea, SectionHeader } from '@/components/emr/FormField';
import { Stethoscope, Check } from 'lucide-react';
import type { ReviewOfSystems } from '@/types/emr';

const rosFields: { key: keyof ReviewOfSystems; label: string; placeholder: string }[] = [
  { key: 'general', label: 'General', placeholder: 'e.g., No fever, chills, fatigue, weight loss, or night sweats' },
  { key: 'heent', label: 'HEENT (Head, Eyes, Ears, Nose, Throat)', placeholder: 'e.g., No headaches, vision changes, hearing loss, nasal congestion, or sore throat' },
  { key: 'cardiovascular', label: 'Cardiovascular', placeholder: 'e.g., No chest pain, palpitations, dyspnea on exertion, orthopnea, or edema' },
  { key: 'respiratory', label: 'Respiratory', placeholder: 'e.g., No cough, shortness of breath, wheezing, or hemoptysis' },
  { key: 'gastrointestinal', label: 'Gastrointestinal', placeholder: 'e.g., No nausea, vomiting, diarrhea, constipation, abdominal pain, or blood in stool' },
  { key: 'genitourinary', label: 'Genitourinary', placeholder: 'e.g., No dysuria, frequency, urgency, hematuria, or incontinence' },
  { key: 'musculoskeletal', label: 'Musculoskeletal', placeholder: 'e.g., No joint pain, swelling, stiffness, or muscle weakness' },
  { key: 'neurological', label: 'Neurological', placeholder: 'e.g., No headaches, dizziness, numbness, tingling, or seizures' },
  { key: 'psychiatric', label: 'Psychiatric', placeholder: 'e.g., No depression, anxiety, sleep disturbances, or suicidal ideation' },
  { key: 'skin', label: 'Skin/Integumentary', placeholder: 'e.g., No rashes, lesions, itching, or changes in moles' },
  { key: 'endocrine', label: 'Endocrine', placeholder: 'e.g., No polyuria, polydipsia, heat/cold intolerance, or hair changes' },
  { key: 'hematologic', label: 'Hematologic/Lymphatic', placeholder: 'e.g., No easy bruising, bleeding, lymphadenopathy, or history of blood clots' },
];

export default function ReviewOfSystemsStep() {
  const { record, setRecord, errors } = useEMR();
  const ros = record.review_of_systems;

  const updateROS = (key: keyof ReviewOfSystems, value: string) => {
    setRecord({
      ...record,
      review_of_systems: { ...ros, [key]: value },
    });
  };

  const completedCount = rosFields.filter(f => ros[f.key]?.trim()).length;
  const getError = (field: string) => errors.find(e => e.field === field)?.message;

  const fillNegative = (key: keyof ReviewOfSystems, placeholder: string) => {
    updateROS(key, placeholder.replace('e.g., ', ''));
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Review of Systems (ROS)"
        description="Systematic review of each body system. All 12 systems must be documented."
        icon={<Stethoscope size={20} />}
      />

      {/* Progress */}
      <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-blue-800">
            {completedCount} of {rosFields.length} systems documented
          </p>
          <p className="text-xs text-blue-600">All systems must be reviewed before submission</p>
        </div>
        <div className="flex items-center gap-1">
          {rosFields.map((f, i) => (
            <div
              key={i}
              className={`w-3 h-3 rounded-full transition-colors ${
                ros[f.key]?.trim() ? 'bg-emerald-500' : 'bg-slate-200'
              }`}
              title={f.label}
            />
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {rosFields.map(field => (
          <div key={field.key} className={`rounded-xl border p-4 transition-all ${
            ros[field.key]?.trim()
              ? 'bg-emerald-50/50 border-emerald-200'
              : 'bg-white border-slate-200'
          }`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                {ros[field.key]?.trim() && (
                  <div className="w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center">
                    <Check size={12} className="text-white" />
                  </div>
                )}
                <span className="text-sm font-semibold text-slate-700">{field.label}</span>
              </div>
              <button
                onClick={() => fillNegative(field.key, field.placeholder)}
                className="text-[10px] px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-md transition-colors"
                title="Fill with negative findings"
              >
                Negative
              </button>
            </div>
            <FormField label="" required={true} error={getError(`ros_${field.key}`)}>
              <TextArea
                value={ros[field.key]}
                onChange={v => updateROS(field.key, v)}
                placeholder={field.placeholder}
                rows={2}
                error={!!getError(`ros_${field.key}`)}
              />
            </FormField>
          </div>
        ))}
      </div>
    </div>
  );
}
