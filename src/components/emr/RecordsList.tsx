import React, { useState } from 'react';
import { useEMR } from '@/contexts/EMRContext';
import {
  FolderOpen,
  Search,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ChevronDown,
  ChevronUp,
  Download,
  Code2,
  RefreshCw,
  Printer,
} from 'lucide-react';

import PrintableReport from './PrintableReport';

export default function RecordsList() {
  const { savedRecords, loadRecords, isLoading, setFhirBundle, setCurrentView } = useEMR();

  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState<number | string | null>(null);
  const [filter, setFilter] = useState<'all' | 'complete' | 'draft'>('all');
  const [printRecord, setPrintRecord] = useState<any>(null);

  const handleGenerateHP = (record: any) => {
    console.log('H&P RECORD:', record);
    setPrintRecord(record);
  };

  const handleConvertToFHIR = (record: any) => {
  const patient = record.patients || record.patient || record;
  const soapNote = Array.isArray(record.soap_notes)
    ? record.soap_notes[0] || {}
    : record.soap_notes || {};

  const patientId = `patient-${patient.id || record.patient_id || record.id}`;
  const encounterId = `encounter-${record.id}`;

  const entry: any[] = [];

  const safeXhtml = (text: any) => {
  const escaped = String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  return `<div xmlns="http://www.w3.org/1999/xhtml">${escaped}</div>`;
};

const rosLabels: Record<string, string> = {
  general: 'General',
  heent: 'HEENT',
  cardiovascular: 'Cardiovascular',
  respiratory: 'Respiratory',
  gastrointestinal: 'Gastrointestinal',
  genitourinary: 'Genitourinary',
  musculoskeletal: 'Musculoskeletal',
  neurological: 'Neurological',
  psychiatric: 'Psychiatric',
  skin: 'Skin/Integumentary',
  endocrine: 'Endocrine',
  hematologic: 'Hematologic/Lymphatic',
};

const vitalCodes: Record<string, any> = {
  heart_rate: {
    system: 'http://loinc.org',
    code: '8867-4',
    display: 'Heart rate',
    unit: 'beats/minute',
  },
  temperature: {
    system: 'http://loinc.org',
    code: '8310-5',
    display: 'Body temperature',
    unit: '°C',
  },
  respiratory_rate: {
    system: 'http://loinc.org',
    code: '9279-1',
    display: 'Respiratory rate',
    unit: 'breaths/minute',
  },
  oxygen_saturation: {
    system: 'http://loinc.org',
    code: '59408-5',
    display: 'Oxygen saturation in Arterial blood by Pulse oximetry',
    unit: '%',
  },
  blood_pressure_systolic: {
    system: 'http://loinc.org',
    code: '8480-6',
    display: 'Systolic blood pressure',
    unit: 'mmHg',
  },
  blood_pressure_diastolic: {
    system: 'http://loinc.org',
    code: '8462-4',
    display: 'Diastolic blood pressure',
    unit: 'mmHg',
  },
  weight: {
    system: 'http://loinc.org',
    code: '29463-7',
    display: 'Body weight',
    unit: 'kg',
  },
  height: {
    system: 'http://loinc.org',
    code: '8302-2',
    display: 'Body height',
    unit: 'cm',
  },
};

  entry.push({
    resource: {
      resourceType: 'Patient',
      id: patientId,
      name: [
        {
          use: 'official',
          given: [patient.first_name || ''],
          family: patient.last_name || '',
        },
      ],
      gender: patient.gender || 'unknown',
      birthDate: patient.date_of_birth || undefined,
      telecom: [
        patient.phone
          ? { system: 'phone', value: patient.phone }
          : null,
        patient.email
          ? { system: 'email', value: patient.email }
          : null,
      ].filter(Boolean),
      address: patient.address ? [{ text: patient.address }] : [],
    },
  });

  entry.push({
    resource: {
      resourceType: 'Encounter',
      id: encounterId,
      status: 'finished',
      class: {
        system: 'http://terminology.hl7.org/CodeSystem/v3-ActCode',
        code: 'AMB',
        display: 'ambulatory',
      },
      subject: {
        reference: `Patient/${patientId}`,
      },
      period: {
        start: record.record_date || record.created_at || new Date().toISOString(),
      },
    },
  });

  if (record.chief_complaint) {
    entry.push({
      resource: {
        resourceType: 'Condition',
        id: `condition-${record.id}`,
        clinicalStatus: {
          coding: [
            {
              system: 'http://terminology.hl7.org/CodeSystem/condition-clinical',
              code: 'active',
              display: 'Active',
            },
          ],
        },
        code: {
          text: record.chief_complaint,
        },
        subject: {
          reference: `Patient/${patientId}`,
        },
        encounter: {
          reference: `Encounter/${encounterId}`,
        },
        note: record.hpi ? [{ text: record.hpi }] : [],
      },
    });
  }

if (record.family_history && String(record.family_history).trim()) {
  entry.push({
    resource: {
      resourceType: 'FamilyMemberHistory',
      id: `family-history-${record.id}`,
      status: 'completed',
      patient: {
        reference: `Patient/${patientId}`,
      },
      relationship: {
        text: 'Family member',
      },
      condition: [
        {
          code: {
            text: record.family_history,
          },
        },
      ],
      note: [
        {
          text: record.family_history,
        },
      ],
    },
  });
}

  Object.entries(record.review_of_systems || {}).forEach(([key, value]) => {
    if (value) {
      entry.push({
        resource: {
          resourceType: 'Observation',
          id: `ros-${key}-${record.id}`,
          status: 'final',
          code: {
  text: `Review of Systems - ${rosLabels[key] || key}`,
},
          subject: {
            reference: `Patient/${patientId}`,
          },
          encounter: {
            reference: `Encounter/${encounterId}`,
          },
          valueString: String(value),
        },
      });
    }
  });

  const vitals = soapNote.vitals || {};

Object.entries(vitals).forEach(([key, value]) => {
  if (!value) return;

  const observation: any = {
    resourceType: 'Observation',
    id: `vital-${key}-${record.id}`,
    status: 'final',
    code: {
      coding: vitalCodes[key]
        ? [
            {
              system: vitalCodes[key].system,
              code: vitalCodes[key].code,
              display: vitalCodes[key].display,
            },
          ]
        : [],
      text: vitalCodes[key]?.display || key.replace(/_/g, ' '),
    },
    subject: {
      reference: `Patient/${patientId}`,
    },
    encounter: {
      reference: `Encounter/${encounterId}`,
    },
  };

  if (vitalCodes[key]) {
    observation.valueQuantity = {
      value: Number(value),
      unit: vitalCodes[key].unit,
    };
  } else {
    observation.valueString = String(value);
  }

  entry.push({
    resource: observation,
  });
});
  (record.medications || [])
  .filter((m: any) => {
    const medName = String(m.medication_name || '').trim().toLowerCase();

    return (
      !m.is_none &&
      medName &&
      medName !== 'none' &&
      medName !== 'no medication' &&
      medName !== 'no current medication'
    );
  })
  .forEach((m: any, index: number) => {
    entry.push({
      resource: {
        resourceType: 'MedicationStatement',
        id: `medication-${index + 1}-${record.id}`,
        status: m.is_current === false ? 'stopped' : 'active',
        medicationCodeableConcept: {
          text: m.medication_name,
        },
        subject: {
          reference: `Patient/${patientId}`,
        },
        context: {
          reference: `Encounter/${encounterId}`,
        },
        dosage: [
          {
            text: `${m.dosage || ''} ${m.frequency || ''} ${m.route || ''}`.trim(),
          },
        ],
        note: m.notes ? [{ text: m.notes }] : [],
      },
    });
  });

(record.allergies || [])
  .filter((a: any) => {
    const allergen = String(a.allergen || '').trim().toLowerCase();

    return (
      !a.is_nkda &&
      allergen &&
      allergen !== 'nkda' &&
      allergen !== 'none' &&
      allergen !== 'no known drug allergies'
    );
  })
    .forEach((a: any, index: number) => {
      entry.push({
        resource: {
          resourceType: 'AllergyIntolerance',
          id: `allergy-${index + 1}-${record.id}`,
          clinicalStatus: {
            coding: [
              {
                system: 'http://terminology.hl7.org/CodeSystem/allergyintolerance-clinical',
                code: 'active',
                display: 'Active',
              },
            ],
          },
          verificationStatus: {
            coding: [
              {
                system: 'http://terminology.hl7.org/CodeSystem/allergyintolerance-verification',
                code: 'confirmed',
                display: 'Confirmed',
              },
            ],
          },
          criticality: a.criticality || 'unable-to-assess',
          code: {
            text: a.allergen,
          },
          patient: {
            reference: `Patient/${patientId}`,
          },
          reaction: [
            {
              manifestation: [
                {
                  text: a.reaction || 'Reaction not documented',
                },
              ],
              severity: a.severity || 'mild',
            },
          ],
        },
      });
    });

  entry.push({
    resource: {
      resourceType: 'ClinicalImpression',
      id: `clinical-impression-${record.id}`,
      status: 'completed',
      subject: {
        reference: `Patient/${patientId}`,
      },
      encounter: {
        reference: `Encounter/${encounterId}`,
      },
      summary: soapNote.assessment || record.chief_complaint || 'Clinical assessment not documented',
      description: soapNote.plan || '',
    },
  });

  entry.push({
    resource: {
      resourceType: 'Composition',
      id: `h-and-p-${record.id}`,
      status: 'final',
      type: {
        text: 'History and Physical Examination',
      },
      title: 'History and Physical Examination',
      date: new Date().toISOString(),
      subject: {
        reference: `Patient/${patientId}`,
      },
      encounter: {
        reference: `Encounter/${encounterId}`,
      },
      author: [
        {
          display: `Dr. ${record.created_by || 'Unknown'}`,
        },
      ],
      section: [
       { title: 'Chief Complaint', text: { status: 'generated', div: safeXhtml(record.chief_complaint) } },
{ title: 'History of Present Illness', text: { status: 'generated', div: safeXhtml(record.hpi) } },
{ title: 'Past Medical History', text: { status: 'generated', div: safeXhtml(record.past_medical_history) } },
{ title: 'Family History', text: { status: 'generated', div: safeXhtml(record.family_history) } },
{ title: 'Social History', text: { status: 'generated', div: safeXhtml(record.social_history) } },
{ title: 'SOAP Assessment', text: { status: 'generated', div: safeXhtml(soapNote.assessment) } },
{ title: 'Plan', text: { status: 'generated', div: safeXhtml(soapNote.plan) } },
      ],
    },
  });

  const bundle = {
    resourceType: 'Bundle',
    id: `bundle-${record.id}`,
    type: 'collection',
    timestamp: new Date().toISOString(),
    total: entry.length,
    entry,
  };

  console.log('FHIR BUNDLE:', bundle);
  setFhirBundle(bundle);
  setCurrentView('fhir');
};

  const handleDownload = (record: any) => {
    const blob = new Blob([JSON.stringify(record, null, 2)], {
      type: 'application/json',
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');

    a.href = url;
    a.download = `record-${record.id || 'unknown'}.json`;
    a.click();

    URL.revokeObjectURL(url);
  };

  const getPatient = (record: any) => record.patients || record.patient || record;

  const filtered = savedRecords.filter((r: any) => {
    const p = getPatient(r);

    const fullName = `${p.first_name ?? ''} ${p.last_name ?? ''}`.toLowerCase();

    const matchesSearch =
      search === '' ||
      fullName.includes(search.toLowerCase()) ||
      r.chief_complaint?.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === 'all' ||
      (filter === 'complete' && (r.status === 'complete' || r.status === 'submitted')) ||
      (filter === 'draft' && r.status === 'draft');

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6">
      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          .fixed.inset-0.z-\\[100\\],
          .fixed.inset-0.z-\\[100\\] * { visibility: visible !important; }
          .fixed.inset-0.z-\\[100\\] {
            position: absolute !important;
            inset: 0 !important;
            background: white !important;
            overflow: visible !important;
            padding: 0 !important;
          }
          .print\\:hidden { display: none !important; }
          @page {
            size: A4;
            margin: 0.5in;
          }
          .break-inside-avoid { break-inside: avoid; }
          table { page-break-inside: auto; }
          tr { page-break-inside: avoid; page-break-after: auto; }
        }
      `}</style>

      {printRecord && (
        <PrintableReport record={printRecord} onClose={() => setPrintRecord(null)} />
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Medical Records</h1>
          <p className="text-slate-500 text-sm">{savedRecords.length} total records</p>
        </div>

        <button
          onClick={() => loadRecords()}
          className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-medium transition-colors"
        >
          <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      <div className="flex gap-3">
        <div className="flex-1 relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by patient name or complaint..."
            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </div>

        <div className="flex bg-slate-100 rounded-xl p-1">
          {(['all', 'complete', 'draft'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors capitalize ${
                filter === f
                  ? 'bg-white text-slate-800 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <RefreshCw size={24} className="animate-spin text-blue-600 mx-auto mb-2" />
          <p className="text-slate-500 text-sm">Loading records...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
          <FolderOpen size={40} className="text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500 font-medium">No records found</p>
          <p className="text-slate-400 text-sm">
            {search ? 'Try a different search term' : 'Create your first medical record'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((record: any) => {
            const p = getPatient(record);

            return (
              <div
                key={record.id}
                className="bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-md transition-shadow"
              >
                <button
                  onClick={() => setExpandedId(expandedId === record.id ? null : record.id)}
                  className="w-full p-4 flex items-center gap-4 text-left"
                >
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      record.status === 'complete' || record.status === 'submitted'
                        ? 'bg-emerald-50'
                        : 'bg-amber-50'
                    }`}
                  >
                    {record.status === 'complete' || record.status === 'submitted' ? (
                      <CheckCircle2 size={18} className="text-emerald-600" />
                    ) : (
                      <AlertTriangle size={18} className="text-amber-600" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800">
                      {p.first_name || 'Unknown'} {p.last_name || ''}
                      <span className="text-slate-400 font-normal ml-2">
                        ({p.age || 'N/A'}y, {p.gender || 'N/A'})
                      </span>
                    </p>

                    <p className="text-xs text-slate-500 truncate">
                      {record.chief_complaint || 'No chief complaint'}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 flex-shrink-0">
                    <div
                      className={`text-sm font-bold ${
                        (record.completeness_score || 0) >= 100
                          ? 'text-emerald-600'
                          : 'text-amber-600'
                      }`}
                    >
                      {Math.round(record.completeness_score || 0)}%
                    </div>

                    <div className="flex items-center gap-1 text-xs text-slate-400">
                      <Clock size={12} />
                      {record.created_at
                        ? new Date(record.created_at).toLocaleDateString()
                        : 'N/A'}
                    </div>

                    {expandedId === record.id ? (
                      <ChevronUp size={16} className="text-slate-400" />
                    ) : (
                      <ChevronDown size={16} className="text-slate-400" />
                    )}
                  </div>
                </button>

                {expandedId === record.id && (
                  <div className="px-4 pb-4 border-t border-slate-100">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                      <div>
                        <h4 className="text-xs font-semibold text-slate-500 uppercase mb-1">
                          Chief Complaint
                        </h4>
                        <p className="text-sm text-slate-700">
                          {record.chief_complaint || 'Not documented'}
                        </p>
                      </div>

                      <div>
                        <h4 className="text-xs font-semibold text-slate-500 uppercase mb-1">
                          HPI
                        </h4>
                        <p className="text-sm text-slate-700 line-clamp-3">
                          {record.hpi || 'Not documented'}
                        </p>
                      </div>

                      <div>
                        <h4 className="text-xs font-semibold text-slate-500 uppercase mb-1">
                          Past Medical History
                        </h4>
                        <p className="text-sm text-slate-700 line-clamp-2">
                          {record.past_medical_history || 'Not documented'}
                        </p>
                      </div>

                      <div>
                        <h4 className="text-xs font-semibold text-slate-500 uppercase mb-1">
                          Created By
                        </h4>
                        <p className="text-sm text-slate-700">
                          Dr. {record.created_by || 'Unknown'}
                        </p>
                      </div>

                      {record.medications?.length > 0 && (
                        <div>
                          <h4 className="text-xs font-semibold text-slate-500 uppercase mb-1">
                            Medications ({record.medications.length})
                          </h4>

                          <div className="space-y-1">
                            {record.medications.map((m: any, i: number) => (
                              <p key={i} className="text-xs text-slate-600">
                                {m.medication_name || 'None'} - {m.dosage || ''}{' '}
                                {m.frequency || ''}
                              </p>
                            ))}
                          </div>
                        </div>
                      )}

                      {record.allergies?.length > 0 && (
                        <div>
                          <h4 className="text-xs font-semibold text-slate-500 uppercase mb-1">
                            Allergies ({record.allergies.length})
                          </h4>

                          <div className="space-y-1">
                            {record.allergies.map((a: any, i: number) => (
                              <p key={i} className="text-xs text-slate-600">
                                {a.allergen || 'NKDA'} - {a.severity || ''}
                              </p>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t border-slate-100">
                      <button
                        onClick={() => handleGenerateHP(record)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700 transition-colors shadow-sm"
                      >
                        <Printer size={14} />
                        Generate H&P Report
                      </button>

                      <button
                        onClick={() => handleConvertToFHIR(record)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-violet-50 text-violet-700 rounded-lg text-xs font-medium hover:bg-violet-100 transition-colors"
                      >
                        <Code2 size={14} />
                        Convert to FHIR
                      </button>

                      <button
                        onClick={() => handleDownload(record)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 text-slate-700 rounded-lg text-xs font-medium hover:bg-slate-100 transition-colors"
                      >
                        <Download size={14} />
                        Download JSON
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}