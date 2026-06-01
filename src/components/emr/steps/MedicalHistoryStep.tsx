import React from 'react';
import { useEMR } from '@/contexts/EMRContext';
import { FormField, TextArea, SectionHeader } from '@/components/emr/FormField';
import { History, Users, Wine } from 'lucide-react';

export default function MedicalHistoryStep() {
  const { record, setRecord, errors } = useEMR();
  const getError = (field: string) => errors.find(e => e.field === field)?.message;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Past Medical History (PMH)"
        description="Document all significant past medical conditions, surgeries, and hospitalizations."
        icon={<History size={20} />}
      />

      <FormField
        label="Past Medical History"
        error={getError('past_medical_history')}
        hint="Include chronic conditions, previous surgeries, hospitalizations, and significant past illnesses"
      >
        <TextArea
          value={record.past_medical_history}
          onChange={v => setRecord({ ...record, past_medical_history: v })}
          placeholder="e.g., Hypertension (diagnosed 2018), Type 2 Diabetes (diagnosed 2020), Appendectomy (2015), No previous hospitalizations for cardiac events"
          rows={5}
          error={!!getError('past_medical_history')}
        />
      </FormField>

      <SectionHeader
        title="Family History"
        description="Document relevant family medical history including hereditary conditions."
        icon={<Users size={20} />}
      />

      <FormField
        label="Family History"
        error={getError('family_history')}
        hint="Include conditions in first-degree relatives (parents, siblings, children) and age of onset"
      >
        <TextArea
          value={record.family_history}
          onChange={v => setRecord({ ...record, family_history: v })}
          placeholder="e.g., Father: MI at age 55, Hypertension&#10;Mother: Type 2 Diabetes, Breast cancer at age 62&#10;Siblings: Brother with hyperlipidemia&#10;No family history of: stroke, kidney disease"
          rows={5}
          error={!!getError('family_history')}
        />
      </FormField>

      <SectionHeader
        title="Social History"
        description="Document lifestyle factors, habits, and social determinants of health."
        icon={<Wine size={20} />}
      />

      <FormField
        label="Social History"
        error={getError('social_history')}
        hint="Include tobacco use, alcohol use, drug use, exercise, diet, occupation, living situation"
      >
        <TextArea
          value={record.social_history}
          onChange={v => setRecord({ ...record, social_history: v })}
          placeholder="e.g., Tobacco: Former smoker, quit 5 years ago (10 pack-year history)&#10;Alcohol: Social drinker, 2-3 drinks/week&#10;Drugs: Denies illicit drug use&#10;Exercise: Walks 30 min 3x/week&#10;Diet: Regular diet, no restrictions&#10;Occupation: Office worker&#10;Living: Lives with spouse, 2 children"
          rows={6}
          error={!!getError('social_history')}
        />
      </FormField>

      {/* Quick reference */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
        <h4 className="text-sm font-semibold text-slate-700 mb-2">Social History Checklist</h4>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {['Tobacco Use', 'Alcohol Use', 'Illicit Drugs', 'Exercise Habits', 'Diet/Nutrition', 'Occupation', 'Living Situation', 'Sexual History', 'Travel History'].map(item => (
            <div key={item} className="flex items-center gap-2 text-xs text-slate-600">
              <div className="w-4 h-4 border border-slate-300 rounded flex items-center justify-center flex-shrink-0">
                {record.social_history.toLowerCase().includes(item.split(' ')[0].toLowerCase()) && (
                  <div className="w-2.5 h-2.5 bg-emerald-500 rounded-sm" />
                )}
              </div>
              {item}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
