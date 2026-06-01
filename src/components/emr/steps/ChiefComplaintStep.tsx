import React from 'react';
import { useEMR } from '@/contexts/EMRContext';
import { FormField, TextArea, TextInput, SectionHeader } from '@/components/emr/FormField';
import { MessageSquare } from 'lucide-react';

export default function ChiefComplaintStep() {
  const { record, setRecord, errors } = useEMR();
  const getError = (field: string) => errors.find(e => e.field === field)?.message;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Chief Complaint & History of Presenting Illness"
        description="Document the patient's primary reason for the visit and detailed history of the current illness."
        icon={<MessageSquare size={20} />}
      />

      <FormField label="Record Date">
        <TextInput
          type="date"
          value={record.record_date}
          onChange={v => setRecord({ ...record, record_date: v })}
        />
      </FormField>

      <FormField
        label="Chief Complaint (CC)"
        error={getError('chief_complaint')}
        hint="The patient's primary reason for seeking medical attention, in their own words"
      >
        <TextArea
          value={record.chief_complaint}
          onChange={v => setRecord({ ...record, chief_complaint: v })}
          placeholder='e.g., "I have been having chest pain for the past 3 days"'
          rows={3}
          error={!!getError('chief_complaint')}
        />
      </FormField>

      <FormField
        label="History of Presenting Illness (HPI)"
        error={getError('hpi')}
        hint="Detailed chronological description: onset, location, duration, character, aggravating/relieving factors, timing, severity (OLDCARTS)"
      >
        <TextArea
          value={record.hpi}
          onChange={v => setRecord({ ...record, hpi: v })}
          placeholder="Describe the history of the presenting illness in detail. Include:&#10;- Onset: When did it start?&#10;- Location: Where is the symptom?&#10;- Duration: How long does it last?&#10;- Character: What does it feel like?&#10;- Aggravating/Relieving factors&#10;- Timing: When does it occur?&#10;- Severity: Rate 1-10"
          rows={8}
          error={!!getError('hpi')}
        />
      </FormField>

      {/* HPI helper template */}
      <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
        <h4 className="text-sm font-semibold text-blue-800 mb-2">OLDCARTS Mnemonic Guide</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { letter: 'O', word: 'Onset', desc: 'When did it begin?' },
            { letter: 'L', word: 'Location', desc: 'Where is the problem?' },
            { letter: 'D', word: 'Duration', desc: 'How long does it last?' },
            { letter: 'C', word: 'Character', desc: 'What does it feel like?' },
            { letter: 'A', word: 'Aggravating', desc: 'What makes it worse?' },
            { letter: 'R', word: 'Relieving', desc: 'What makes it better?' },
            { letter: 'T', word: 'Timing', desc: 'When does it occur?' },
            { letter: 'S', word: 'Severity', desc: 'How bad is it (1-10)?' },
          ].map(item => (
            <div key={item.letter} className="flex items-start gap-2">
              <span className="w-6 h-6 bg-blue-600 text-white rounded-md flex items-center justify-center text-xs font-bold flex-shrink-0">
                {item.letter}
              </span>
              <div>
                <p className="text-xs font-semibold text-blue-800">{item.word}</p>
                <p className="text-[10px] text-blue-600">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
