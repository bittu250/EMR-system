import React, { useRef } from 'react';
import { Printer, X, Download } from 'lucide-react';

interface PrintableReportProps {
  record: any;
  onClose: () => void;
}

export default function PrintableReport({ record, onClose }: PrintableReportProps) {
  const printRef = useRef<HTMLDivElement>(null);

const patient = record.patients || record.patient || record;

const soapNote = Array.isArray(record.soap_notes)
  ? record.soap_notes[0] || {}
  : record.soap_notes || {};

const medications = Array.isArray(record.medications)
  ? record.medications
  : [];

const allergies = Array.isArray(record.allergies)
  ? record.allergies
  : [];

const vitals =
  typeof soapNote.vitals === 'string'
    ? JSON.parse(soapNote.vitals || '{}')
    : soapNote.vitals || {};
  const hasNoMeds =
  medications.length > 0 &&
  (medications[0]?.medication_name || '').trim().toLowerCase() === 'none';

const hasNkda =
  allergies.length > 0 &&
  ['nkda', 'none'].includes((allergies[0]?.allergen || '').trim().toLowerCase());
  
  const ros = record.review_of_systems || {};

  const handlePrint = () => {
    window.print();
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

  return (
    <div className="fixed inset-0 z-[100] bg-black/60 flex items-start justify-center overflow-auto py-8 print:p-0 print:bg-white print:static print:overflow-visible">
      {/* Toolbar - hidden when printing */}
      <div className="fixed top-4 right-4 z-[110] flex gap-2 print:hidden">
        <button
          onClick={handlePrint}
          className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium text-sm transition-colors shadow-xl"
        >
          <Printer size={16} />
          Print / Save as PDF
        </button>
        <button
          onClick={onClose}
          className="flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-slate-100 text-slate-700 rounded-xl font-medium text-sm transition-colors shadow-xl border border-slate-200"
        >
          <X size={16} />
          Close
        </button>
      </div>

      {/* Printable Document */}
      <div
        ref={printRef}
        className="bg-white w-full max-w-[850px] mx-auto shadow-2xl print:shadow-none print:max-w-none"
        style={{ fontFamily: "'Times New Roman', Georgia, serif" }}
      >
        {/* === PAGE 1: HEADER & DEMOGRAPHICS === */}
        <div className="p-10 print:p-[0.75in]">

          {/* Hospital Letterhead */}
          <div className="text-center border-b-[3px] border-blue-800 pb-4 mb-6">
            <div className="flex items-center justify-center gap-3 mb-1">
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none" className="print:w-[36px] print:h-[36px]">
                <rect width="40" height="40" rx="8" fill="#1e40af"/>
                <path d="M20 8v24M8 20h24" stroke="white" strokeWidth="4" strokeLinecap="round"/>
              </svg>
              <div>
                <h1 className="text-2xl font-bold text-blue-900 tracking-wide" style={{ fontFamily: "'Georgia', serif" }}>
                  HAMRO NYANO HOSPITAL
                </h1>
              </div>
            </div>
            <p className="text-xs text-slate-500 tracking-wider">
              Department of Internal Medicine &bull; Bharatpur,Chitwan
            </p>
            <p className="text-xs text-slate-500">
              Tel: (555) 100-2000 &bull; Fax: (555) 100-2001 &bull; www.nyano hospital.org
            </p>
          </div>

          {/* Document Title */}
          <div className="text-center mb-6">
            <h2 className="text-xl font-bold text-slate-800 uppercase tracking-widest">
              History &amp; Physical Examination
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Date of Service: {new Date(record.record_date || record.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>

          {/* Patient Demographics Header */}
          <div className="bg-slate-50 border border-slate-300 rounded-lg p-4 mb-6 print:bg-slate-50">
            <div className="grid grid-cols-3 gap-x-6 gap-y-2 text-sm">
              <div>
                <span className="font-bold text-slate-700">Patient Name:</span>{' '}
                <span className="text-slate-900">{patient.first_name} {patient.last_name}</span>
              </div>
              <div>
  <span className="font-bold text-slate-700">Age/Gender:</span>{' '}
  <span className="text-slate-900">
    {patient.age !== null && patient.age !== undefined
  ? `${patient.age} ${patient.age_unit || 'years'}`
  : 'N/A'}/ {patient.gender ? patient.gender.charAt(0).toUpperCase() + patient.gender.slice(1) : 'N/A'}
  </span>
</div>
              <div>
                <span className="font-bold text-slate-700">DOB:</span>{' '}
                <span className="text-slate-900">{patient.date_of_birth ? new Date(patient.date_of_birth).toLocaleDateString() : 'N/A'}</span>
              </div>
              <div>
                <span className="font-bold text-slate-700">Phone:</span>{' '}
                <span className="text-slate-900">{patient.phone || 'N/A'}</span>
              </div>
              <div>
                <span className="font-bold text-slate-700">Blood Type:</span>{' '}
                <span className="text-slate-900">{patient.blood_type || 'N/A'}</span>
              </div>
              <div>
  <span className="font-bold text-slate-700">MRN:</span>{' '}
  <span className="text-slate-900 font-mono text-xs">
    {patient.id ? String(patient.id).substring(0, 8).toUpperCase() : 'N/A'}
  </span>
</div>
              <div className="col-span-2">
                <span className="font-bold text-slate-700">Address:</span>{' '}
                <span className="text-slate-900">{patient.address || 'N/A'}</span>
              </div>
              <div>
                <span className="font-bold text-slate-700">Insurance:</span>{' '}
                <span className="text-slate-900">{patient.insurance_provider || 'N/A'}</span>
              </div>
              <div>
                <span className="font-bold text-slate-700">Emergency Contact:</span>{' '}
                <span className="text-slate-900">{patient.emergency_contact_name || 'N/A'} ({patient.emergency_contact_phone || 'N/A'})</span>
              </div>
              <div>
                <span className="font-bold text-slate-700">Attending:</span>{' '}
                <span className="text-slate-900">Dr. {record.created_by || 'N/A'}</span>
              </div>
              <div>
                <span className="font-bold text-slate-700">Completeness:</span>{' '}
                <span className={`font-bold ${(record.completeness_score || 0) >= 100 ? 'text-green-700' : 'text-amber-700'}`}>
                  {Math.round(record.completeness_score || 0)}%
                </span>
              </div>
            </div>
          </div>

       {/* ALLERGIES - Prominent Display */}
<div
  className={`border-2 rounded-lg p-3 mb-6 ${
    hasNkda
      ? 'border-green-600 bg-green-50'
      : allergies.length > 0
      ? 'border-red-600 bg-red-50'
      : 'border-slate-300 bg-slate-50'
  }`}
>
  <h3
    className={`text-sm font-bold uppercase tracking-wider mb-1 ${
      hasNkda
        ? 'text-green-800'
        : allergies.length > 0
        ? 'text-red-800'
        : 'text-slate-700'
    }`}
  >
    {hasNkda
      ? 'NO KNOWN DRUG ALLERGIES (NKDA)'
      : allergies.length > 0
      ? 'KNOWN ALLERGIES'
      : 'ALLERGY STATUS NOT DOCUMENTED'}
  </h3>

  {!hasNkda && allergies.length > 0 && (
    <div className="space-y-1">
      {allergies.map((a: any, i: number) => (
        <p key={i} className="text-sm text-red-900">
          <span className="font-bold">{a.allergen}</span> — {a.reaction} (Severity:{' '}
          <span className="font-semibold uppercase">{a.severity}</span>)
        </p>
      ))}
    </div>
  )}
</div>

          {/* Chief Complaint */}
          <section className="mb-5">
            <h3 className="text-base font-bold text-slate-800 uppercase border-b border-slate-300 pb-1 mb-2">
              Chief Complaint
            </h3>
            <p className="text-sm text-slate-800 leading-relaxed pl-2">{record.chief_complaint || 'Not documented'}</p>
          </section>

          {/* History of Presenting Illness */}
          <section className="mb-5">
            <h3 className="text-base font-bold text-slate-800 uppercase border-b border-slate-300 pb-1 mb-2">
              History of Presenting Illness (HPI)
            </h3>
            <p className="text-sm text-slate-800 leading-relaxed pl-2 whitespace-pre-wrap">{record.hpi || 'Not documented'}</p>
          </section>

          {/* Past Medical History */}
          <section className="mb-5">
            <h3 className="text-base font-bold text-slate-800 uppercase border-b border-slate-300 pb-1 mb-2">
              Past Medical History
            </h3>
            <p className="text-sm text-slate-800 leading-relaxed pl-2 whitespace-pre-wrap">{record.past_medical_history || 'Not documented'}</p>
          </section>

          {/* Medications */}
<section className="mb-5">
  <h3 className="text-base font-bold text-slate-800 uppercase border-b border-slate-300 pb-1 mb-2">
    Current Medications
  </h3>
  {hasNoMeds ? (
    <p className="text-sm text-slate-600 pl-2 italic">
      Patient reports no current medications.
    </p>
  ) : medications.length > 0 ? (
    <table className="w-full text-sm border-collapse mt-2">
      <thead>
        <tr className="bg-slate-100">
          <th className="text-left py-1.5 px-2 border border-slate-300 font-semibold text-slate-700">#</th>
          <th className="text-left py-1.5 px-2 border border-slate-300 font-semibold text-slate-700">Medication</th>
          <th className="text-left py-1.5 px-2 border border-slate-300 font-semibold text-slate-700">Dosage</th>
          <th className="text-left py-1.5 px-2 border border-slate-300 font-semibold text-slate-700">Frequency</th>
          <th className="text-left py-1.5 px-2 border border-slate-300 font-semibold text-slate-700">Route</th>
          <th className="text-left py-1.5 px-2 border border-slate-300 font-semibold text-slate-700">Status</th>
        </tr>
      </thead>
      <tbody>
        {medications.map((m: any, i: number) => (
          <tr key={i}>
            <td className="py-1 px-2 border border-slate-300 text-slate-600">{i + 1}</td>
            <td className="py-1 px-2 border border-slate-300 font-medium text-slate-800">{m.medication_name}</td>
            <td className="py-1 px-2 border border-slate-300 text-slate-700">{m.dosage}</td>
            <td className="py-1 px-2 border border-slate-300 text-slate-700">{m.frequency}</td>
            <td className="py-1 px-2 border border-slate-300 text-slate-700">{m.route}</td>
            <td className="py-1 px-2 border border-slate-300 text-slate-700">
              {m.is_current ? 'Active' : 'Discontinued'}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  ) : (
    <p className="text-sm text-slate-600 pl-2 italic">No medications documented</p>
  )}
</section>
          {/* Family History */}
          <section className="mb-5">
            <h3 className="text-base font-bold text-slate-800 uppercase border-b border-slate-300 pb-1 mb-2">
              Family History
            </h3>
            <p className="text-sm text-slate-800 leading-relaxed pl-2 whitespace-pre-wrap">{record.family_history || 'Not documented'}</p>
          </section>

          {/* Social History */}
          <section className="mb-5">
            <h3 className="text-base font-bold text-slate-800 uppercase border-b border-slate-300 pb-1 mb-2">
              Social History
            </h3>
            <p className="text-sm text-slate-800 leading-relaxed pl-2 whitespace-pre-wrap">{record.social_history || 'Not documented'}</p>
          </section>

          {/* Review of Systems */}
          <section className="mb-5 break-inside-avoid">
            <h3 className="text-base font-bold text-slate-800 uppercase border-b border-slate-300 pb-1 mb-2">
              Review of Systems
            </h3>
            <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 pl-2">
              {Object.entries(rosLabels).map(([key, label]) => (
                <div key={key} className="text-sm">
                  <span className="font-semibold text-slate-700">{label}:</span>{' '}
                  <span className="text-slate-800">{ros[key] || 'Not reviewed'}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Vital Signs */}
          <section className="mb-5 break-inside-avoid">
            <h3 className="text-base font-bold text-slate-800 uppercase border-b border-slate-300 pb-1 mb-2">
              Vital Signs
            </h3>
            <table className="w-full text-sm border-collapse mt-2">
              <thead>
                <tr className="bg-slate-100">
                  <th className="text-left py-1.5 px-3 border border-slate-300 font-semibold text-slate-700">Parameter</th>
                  <th className="text-left py-1.5 px-3 border border-slate-300 font-semibold text-slate-700">Value</th>
                  <th className="text-left py-1.5 px-3 border border-slate-300 font-semibold text-slate-700">Unit</th>
                  <th className="text-left py-1.5 px-3 border border-slate-300 font-semibold text-slate-700">Reference Range</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { label: 'Blood Pressure', value: vitals.blood_pressure_systolic && vitals.blood_pressure_diastolic ? `${vitals.blood_pressure_systolic}/${vitals.blood_pressure_diastolic}` : 'N/A', unit: 'mmHg', ref: '< 120/80' },
                  { label: 'Heart Rate', value: vitals.heart_rate || 'N/A', unit: 'bpm', ref: '60-100' },
                  { label: 'Temperature', value: vitals.temperature || 'N/A', unit: '°C', ref: '36.1-37.2' },
                  { label: 'Respiratory Rate', value: vitals.respiratory_rate || 'N/A', unit: '/min', ref: '12-20' },
                  { label: 'Oxygen Saturation', value: vitals.oxygen_saturation || 'N/A', unit: '%', ref: '95-100' },
                  { label: 'Weight', value: vitals.weight || 'N/A', unit: 'kg', ref: '—' },
                  { label: 'Height', value: vitals.height || 'N/A', unit: 'cm', ref: '—' },
                ].map((v, i) => (
                  <tr key={i}>
                    <td className="py-1 px-3 border border-slate-300 font-medium text-slate-800">{v.label}</td>
                    <td className="py-1 px-3 border border-slate-300 text-slate-800 font-semibold">{v.value}</td>
                    <td className="py-1 px-3 border border-slate-300 text-slate-600">{v.unit}</td>
                    <td className="py-1 px-3 border border-slate-300 text-slate-500 text-xs">{v.ref}</td>
                  </tr>
                ))}
                {vitals.weight && vitals.height && (
                  <tr className="bg-blue-50">
                    <td className="py-1 px-3 border border-slate-300 font-medium text-blue-800">BMI (calculated)</td>
                    <td className="py-1 px-3 border border-slate-300 text-blue-800 font-semibold">
                      {(Number(vitals.weight) / Math.pow(Number(vitals.height) / 100, 2)).toFixed(1)}
                    </td>
                    <td className="py-1 px-3 border border-slate-300 text-blue-600">kg/m²</td>
                    <td className="py-1 px-3 border border-slate-300 text-slate-500 text-xs">18.5-24.9</td>
                  </tr>
                )}
              </tbody>
            </table>
          </section>

          {/* SOAP Notes */}
          <section className="mb-5 break-inside-avoid">
            <h3 className="text-base font-bold text-slate-800 uppercase border-b border-slate-300 pb-1 mb-2">
              SOAP Notes
            </h3>

            <div className="space-y-3 pl-2">
              <div>
                <h4 className="text-sm font-bold text-blue-800 uppercase">Subjective (S)</h4>
                <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap mt-1">
                  {soapNote.subjective || 'Not documented'}
                </p>
              </div>
              <div>
                <h4 className="text-sm font-bold text-emerald-800 uppercase">Objective (O)</h4>
                <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap mt-1">
                  {soapNote.objective || 'Not documented'}
                </p>
              </div>
              <div>
                <h4 className="text-sm font-bold text-amber-800 uppercase">Assessment (A)</h4>
                <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap mt-1">
                  {soapNote.assessment || 'Not documented'}
                </p>
              </div>
              <div>
                <h4 className="text-sm font-bold text-violet-800 uppercase">Plan (P)</h4>
                <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap mt-1">
                  {soapNote.plan || 'Not documented'}
                </p>
              </div>
            </div>
          </section>

          {/* Signature Block */}
          <div className="mt-12 pt-6 border-t border-slate-300">
            <div className="grid grid-cols-2 gap-12">
              <div>
                <div className="border-b border-slate-400 mb-1 h-10"></div>
                <p className="text-sm text-slate-700 font-semibold">Dr. {record.created_by || '_______________'}</p>
                <p className="text-xs text-slate-500">Attending Physician</p>
                <p className="text-xs text-slate-500">License #: _______________</p>
              </div>
              <div>
                <div className="border-b border-slate-400 mb-1 h-10"></div>
                <p className="text-sm text-slate-700 font-semibold">Date & Time</p>
                <p className="text-xs text-slate-500">
                  {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })} at{' '}
                  {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-8 pt-3 border-t border-slate-200 text-center">
            <p className="text-[10px] text-slate-400">
               This document was generated electronically by MedRecord EMR System (HL7 FHIR R4 Compliant).
                Document ID: {record.id ? String(record.id).substring(0, 12).toUpperCase() : 'N/A'} &bull;
                Generated: {new Date().toISOString()} &bull;
                Completeness Score: {Math.round(record.completeness_score || 0)}%
          </p>
            <p className="text-[10px] text-slate-400 mt-0.5">
              CONFIDENTIAL: This document contains protected health information (PHI). Unauthorized disclosure is prohibited.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
