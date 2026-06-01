import React from 'react';
import { useEMR } from '@/contexts/EMRContext';
import { FormField, TextInput, SelectInput, SectionHeader } from '@/components/emr/FormField';
import { Pill, AlertTriangle, Plus, Trash2 } from 'lucide-react';

export default function MedicationsStep() {
  const {
    medications,
    addMedication,
    removeMedication,
    updateMedication,
    allergies,
    addAllergy,
    removeAllergy,
    updateAllergy,
  } = useEMR();

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Current Medications (Drug History)"
        description="Document all current and recent medications including dosage and frequency."
        icon={<Pill size={20} />}
      />

      <div className="space-y-4">
        {medications.map((med, i) => {
          const isNoneMedication = (med.medication_name || '').trim().toLowerCase() === 'none';

          return (
            <div key={i} className="bg-slate-50 border border-slate-200 rounded-xl p-4 relative group">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-slate-500 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                  Medication #{i + 1}
                </span>
                {medications.length > 1 && (
                  <button
                    onClick={() => removeMedication(i)}
                    className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <FormField label="Medication Name">
  <TextInput
    value={med.medication_name}
    onChange={v =>
      updateMedication(
        i,
        v.trim().toLowerCase() === 'none'
          ? {
              ...med,
              medication_name: 'None',
              dosage: 'None',
              frequency: 'none',
              route: 'none',
              notes: '',
              is_current: false,
            }
          : { ...med, medication_name: v }
      )
    }
    placeholder="e.g., Metformin or type None"
  />
</FormField>

                <FormField label="Dosage">
                  <TextInput
                    value={med.dosage}
                    onChange={v => updateMedication(i, { ...med, dosage: v })}
                    placeholder="e.g., 500mg"
                    disabled={isNoneMedication}
                  />
                </FormField>

                <FormField label="Frequency">
                  <SelectInput
                    value={med.frequency}
                    onChange={v => updateMedication(i, { ...med, frequency: v })}
                    options={[
                      { value: 'none', label: 'None' },
                      { value: 'once daily', label: 'Once Daily (QD)' },
                      { value: 'twice daily', label: 'Twice Daily (BID)' },
                      { value: 'three times daily', label: 'Three Times Daily (TID)' },
                      { value: 'four times daily', label: 'Four Times Daily (QID)' },
                      { value: 'every 4 hours', label: 'Every 4 Hours (Q4H)' },
                      { value: 'every 6 hours', label: 'Every 6 Hours (Q6H)' },
                      { value: 'every 8 hours', label: 'Every 8 Hours (Q8H)' },
                      { value: 'as needed', label: 'As Needed (PRN)' },
                      { value: 'at bedtime', label: 'At Bedtime (QHS)' },
                      { value: 'weekly', label: 'Weekly' },
                    ]}
                    placeholder="Select frequency"
                    disabled={isNoneMedication}
                  />
                </FormField>

                <FormField label="Route">
                  <SelectInput
                    value={med.route}
                    onChange={v => updateMedication(i, { ...med, route: v })}
                    options={[
                      { value: 'none', label: 'None' },
                      { value: 'oral', label: 'Oral (PO)' },
                      { value: 'intravenous', label: 'Intravenous (IV)' },
                      { value: 'intramuscular', label: 'Intramuscular (IM)' },
                      { value: 'subcutaneous', label: 'Subcutaneous (SC)' },
                      { value: 'topical', label: 'Topical' },
                      { value: 'inhaled', label: 'Inhaled' },
                      { value: 'rectal', label: 'Rectal (PR)' },
                      { value: 'sublingual', label: 'Sublingual (SL)' },
                    ]}
                    placeholder="Select route"
                    disabled={isNoneMedication}
                  />
                </FormField>
              </div>

              <div className="mt-3">
                <FormField label="Notes" required={false}>
                  <TextInput
                    value={med.notes}
                    onChange={v => updateMedication(i, { ...med, notes: v })}
                    placeholder="Additional notes (e.g., take with food)"
                    disabled={isNoneMedication}
                  />
                </FormField>
              </div>

              <div className="mt-3 flex items-center gap-3">
                <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={med.is_current}
                    onChange={e => updateMedication(i, { ...med, is_current: e.target.checked })}
                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    disabled={isNoneMedication}
                  />
                  Currently taking
                </label>
              </div>
            </div>
          );
        })}

        <button
          onClick={addMedication}
          className="flex items-center gap-2 px-4 py-2.5 border-2 border-dashed border-slate-300 rounded-xl text-sm text-slate-500 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50/50 transition-all w-full justify-center"
        >
          <Plus size={16} />
          Add Another Medication
        </button>
      </div>

      <SectionHeader
        title="Allergies"
        description="Document all known allergies including drug, food, and environmental allergies."
        icon={<AlertTriangle size={20} />}
      />

      <div className="space-y-4">
        {allergies.map((allergy, i) => {
          const isNkda = ['nkda', 'none'].includes((allergy.allergen || '').trim().toLowerCase());

          return (
            <div key={i} className="bg-red-50/50 border border-red-100 rounded-xl p-4 relative group">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-red-500 bg-white px-2 py-0.5 rounded-md border border-red-200">
                  Allergy #{i + 1}
                </span>
                {allergies.length > 1 && (
                  <button
                    onClick={() => removeAllergy(i)}
                    className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-100 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <FormField label="Allergen">
                  <SelectInput
                    value={allergy.allergen}
                    onChange={v =>
                      updateAllergy(
                        i,
                        v === 'NKDA'
                          ? {
                              ...allergy,
                              allergen: 'NKDA',
                              reaction: 'None',
                              severity: 'none',
                            }
                          : { ...allergy, allergen: v }
                      )
                    }
                    options={[
                      { value: 'NKDA', label: 'No Known Drug Allergies (NKDA)' },
                      { value: 'Penicillin', label: 'Penicillin' },
                      { value: 'Sulfa', label: 'Sulfa' },
                      { value: 'Peanuts', label: 'Peanuts' },
                      { value: 'Dust', label: 'Dust' },
                      { value: 'Seafood', label: 'Seafood' },
                    ]}
                    placeholder="Select allergen"
                  />
                </FormField>

                <FormField label="Reaction">
                  <TextInput
                    value={allergy.reaction}
                    onChange={v => updateAllergy(i, { ...allergy, reaction: v })}
                    placeholder="e.g., Rash, Anaphylaxis"
                    disabled={isNkda}
                  />
                </FormField>

                <FormField label="Severity">
                  <SelectInput
                    value={allergy.severity}
                    onChange={v => updateAllergy(i, { ...allergy, severity: v as any })}
                    options={[
                      { value: 'none', label: 'None' },
                      { value: 'mild', label: 'Mild' },
                      { value: 'moderate', label: 'Moderate' },
                      { value: 'severe', label: 'Severe' },
                      { value: 'life-threatening', label: 'Life-Threatening' },
                    ]}
                    placeholder="Select severity"
                    disabled={isNkda}
                  />
                </FormField>
              </div>
            </div>
          );
        })}

        <button
          onClick={addAllergy}
          className="flex items-center gap-2 px-4 py-2.5 border-2 border-dashed border-red-200 rounded-xl text-sm text-red-400 hover:border-red-400 hover:text-red-600 hover:bg-red-50 transition-all w-full justify-center"
        >
          <Plus size={16} />
          Add Another Allergy
        </button>
      </div>
    </div>
  );
}
