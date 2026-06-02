import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

import type {
  Patient,
  MedicalRecord,
  Medication,
  Allergy,
  SOAPNote,
  ViewMode,
  ComparisonScore,
  ValidationError
} from '@/types/emr';

import {
  EMPTY_PATIENT,
  EMPTY_RECORD,
  EMPTY_SOAP,
  EMPTY_MEDICATION,
  EMPTY_ALLERGY
} from '@/types/emr';

import {
  validatePatient,
  validateMedicalHistory,
  validateReviewOfSystems,
  validateSOAPNote,
  calculateCompleteness
} from '@/lib/validation';

interface EMRContextType {
  currentView: ViewMode;
  setCurrentView: (view: ViewMode) => void;

  wizardStep: number;
  setWizardStep: (step: number) => void;

  patient: Patient;
  setPatient: (p: Patient) => void;

  record: MedicalRecord;
  setRecord: (r: MedicalRecord) => void;

  medications: Medication[];
  setMedications: (m: Medication[]) => void;
  addMedication: () => void;
  removeMedication: (index: number) => void;
  updateMedication: (index: number, med: Medication) => void;

  allergies: Allergy[];
  setAllergies: (a: Allergy[]) => void;
  addAllergy: () => void;
  removeAllergy: (index: number) => void;
  updateAllergy: (index: number, allergy: Allergy) => void;

  soapNote: SOAPNote;
  setSoapNote: (s: SOAPNote) => void;

  errors: ValidationError[];
  validateCurrentStep: () => boolean;
  validateAll: () => boolean;

  completeness: ReturnType<typeof calculateCompleteness>;

  fhirBundle: any;
  setFhirBundle: (b: any) => void;
  convertToFHIR: () => Promise<void>;

  saveRecord: () => Promise<boolean>;
  loadRecords: () => Promise<any[]>;
  deleteRecord: (id: string | number) => Promise<boolean>;

  savedRecords: any[];
  isLoading: boolean;
  isSaving: boolean;

  comparisonScores: ComparisonScore[];
  loadComparisonScores: () => Promise<void>;
  saveComparisonScore: (score: ComparisonScore) => Promise<boolean>;

  resetForm: () => void;

  isAuthenticated: boolean;
  doctorName: string;
  login: (name: string, password: string) => void;
  logout: () => void;
}

const EMRContext = createContext<EMRContextType | null>(null);

export function EMRProvider({ children }: { children: React.ReactNode }) {
  const [currentView, setCurrentView] = useState<ViewMode>('dashboard');
  const [wizardStep, setWizardStep] = useState(0);

  const [patient, setPatient] = useState<Patient>({ ...EMPTY_PATIENT });
  const [record, setRecord] = useState<MedicalRecord>({ ...EMPTY_RECORD });
  const [medications, setMedications] = useState<Medication[]>([{ ...EMPTY_MEDICATION }]);
  const [allergies, setAllergies] = useState<Allergy[]>([{ ...EMPTY_ALLERGY }]);
  const [soapNote, setSoapNote] = useState<SOAPNote>({ ...EMPTY_SOAP });

  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [fhirBundle, setFhirBundle] = useState<any>(null);
  const [savedRecords, setSavedRecords] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [comparisonScores, setComparisonScores] = useState<ComparisonScore[]>([]);

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return !!localStorage.getItem('emr_doctor');
  });

  const [doctorName, setDoctorName] = useState(() => {
    return localStorage.getItem('emr_doctor') || '';
  });

  const completeness = calculateCompleteness(patient, record, medications, allergies, soapNote);

  const login = useCallback((name: string, _password: string) => {
    localStorage.setItem('emr_doctor', name);
    setDoctorName(name);
    setIsAuthenticated(true);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('emr_doctor');
    setDoctorName('');
    setIsAuthenticated(false);
    setSavedRecords([]);
  }, []);

  const addMedication = useCallback(() => {
    setMedications(prev => [...prev, { ...EMPTY_MEDICATION }]);
  }, []);

  const removeMedication = useCallback((index: number) => {
    setMedications(prev => prev.filter((_, i) => i !== index));
  }, []);

  const updateMedication = useCallback((index: number, med: Medication) => {
    setMedications(prev => prev.map((m, i) => (i === index ? med : m)));
  }, []);

  const addAllergy = useCallback(() => {
    setAllergies(prev => [...prev, { ...EMPTY_ALLERGY }]);
  }, []);

  const removeAllergy = useCallback((index: number) => {
    setAllergies(prev => prev.filter((_, i) => i !== index));
  }, []);

  const updateAllergy = useCallback((index: number, allergy: Allergy) => {
    setAllergies(prev => prev.map((a, i) => (i === index ? allergy : a)));
  }, []);

  const validateCurrentStep = useCallback((): boolean => {
    let stepErrors: ValidationError[] = [];

    switch (wizardStep) {
      case 0:
        stepErrors = validatePatient(patient);
        break;
      case 1:
        stepErrors = validateMedicalHistory(record).filter(e => e.section === 'Chief Complaint');
        break;
      case 2:
        stepErrors = validateMedicalHistory(record).filter(e => e.section === 'Medical History');
        break;
      case 3:
        stepErrors = [];
        break;
      case 4:
        stepErrors = validateReviewOfSystems(record);
        break;
      case 5:
        stepErrors = validateSOAPNote(soapNote);
        break;
      default:
        stepErrors = [];
    }

    setErrors(stepErrors);
    return stepErrors.length === 0;
  }, [wizardStep, patient, record, soapNote]);

  const validateAll = useCallback((): boolean => {
    const allErrors = [
      ...validatePatient(patient),
      ...validateMedicalHistory(record),
      ...validateReviewOfSystems(record),
      ...validateSOAPNote(soapNote),
    ];

    setErrors(allErrors);
    return allErrors.length === 0;
  }, [patient, record, soapNote]);

  const loadRecords = useCallback(async (): Promise<any[]> => {
    setIsLoading(true);

    try {
      const { data, error } = await supabase
      
        .from('medical_records')
        .select(`
          *,
          patients (*),
          medications (*),
          allergies (*),
          soap_notes (*)
        `)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Load records error:', error);
        return [];
      }
      console.log('SUPABASE RECORDS:', data);
      console.log('SUPABASE LOAD ERROR:', error);
      setSavedRecords(data || []);
      return data || [];
    } catch (err) {
      console.error('Load records exception:', err);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  const saveRecord = useCallback(async (): Promise<boolean> => {
    setIsSaving(true);

    try {
      const isValid = validateAll();

      if (!isValid) {
        alert('Please complete all required fields before saving.');
        return false;
      }
  
      const patientPayload = {
  first_name: (patient as any).first_name,
  last_name: (patient as any).last_name,
  date_of_birth: (patient as any).date_of_birth,

  age:
    (patient as any).age !== '' &&
    (patient as any).age !== null &&
    (patient as any).age !== undefined
      ? Number((patient as any).age)
      : null,

  age_unit: (patient as any).age_unit || 'years',

  gender: (patient as any).gender,
  phone: (patient as any).phone,
  email: (patient as any).email || null,
  address: (patient as any).address || null,
  emergency_contact_name: (patient as any).emergency_contact_name || null,
  emergency_contact_phone: (patient as any).emergency_contact_phone || null,
  insurance_provider: (patient as any).insurance_provider || null,
  insurance_id: (patient as any).insurance_id || null,
  blood_type: (patient as any).blood_type || null,
  marital_status: (patient as any).marital_status || null,
  occupation: (patient as any).occupation || null,
};

      const { data: patientData, error: patientError } = await supabase
        .from('patients')
        .insert(patientPayload)
        .select()
        .single();

      if (patientError || !patientData) {
        console.error('Patient save error:', patientError);
        alert(patientError?.message || 'Failed to save patient');
        return false;
      }

      const recordPayload = {
        patient_id: patientData.id,
        record_date: (record as any).record_date || new Date().toISOString().split('T')[0],
        chief_complaint: (record as any).chief_complaint,
        hpi: (record as any).hpi,
        past_medical_history: (record as any).past_medical_history || null,
        family_history: (record as any).family_history || null,
        social_history: (record as any).social_history || null,
        review_of_systems: (record as any).review_of_systems || {},
        completeness_score:
          typeof completeness === 'number'
            ? completeness
            : (completeness as any)?.score ?? (completeness as any)?.percentage ?? 0,
        status:
          typeof completeness === 'number'
            ? completeness >= 100
              ? 'complete'
              : 'draft'
            : ((completeness as any)?.score ?? (completeness as any)?.percentage ?? 0) >= 100
              ? 'complete'
              : 'draft',
        created_by: doctorName || 'Unknown Doctor',
      };

      const { data: recordData, error: recordError } = await supabase
  .from('medical_records')
  .insert(recordPayload)
  .select()
  .single();

if (recordError || !recordData) {
  console.error('Medical record save error:', recordError);
  alert(recordError?.message || 'Failed to save medical record');
  return false;
}

console.log('SAVED MEDICAL RECORD:', recordData);

    const validMedications = medications
  .filter((med: any) =>
    med.medication_name ||
    med.dosage ||
    med.frequency ||
    med.route ||
    med.notes ||
    med.is_none
  )
  .map((med: any) => ({
    record_id: recordData.id,
    medication_name: med.medication_name || null,
    dosage: med.dosage || null,
    frequency: med.frequency || null,
    route: med.route || null,
    notes: med.notes || null,
    is_current: med.is_current ?? true,
    is_none: Boolean(med.is_none),
  }));

if (validMedications.length > 0) {
  const { error: medicationError } = await supabase
    .from('medications')
    .insert(validMedications);

  if (medicationError) {
    console.error(
      'Medication save error full:',
      JSON.stringify(medicationError, null, 2)
    );

    alert(
      'MESSAGE: ' + medicationError.message +
      '\n\nDETAILS: ' + medicationError.details +
      '\n\nHINT: ' + medicationError.hint +
      '\n\nCODE: ' + medicationError.code
    );

    return false;
  }
}

      const validAllergies = allergies.map((allergy: any) => ({
        record_id: recordData.id,
        allergen: allergy.allergen || null,
        reaction: allergy.reaction || null,
        severity: allergy.severity || 'mild',
        criticality: allergy.criticality || 'unable-to-assess',
        is_nkda: Boolean(allergy.is_nkda),
      }));

      if (validAllergies.length > 0) {
        const { error: allergyError } = await supabase
          .from('allergies')
          .insert(validAllergies);

        if (allergyError) {
          console.error('Allergy save error:', allergyError);
          alert(allergyError.message);
          return false;
        }
      }

const soapPayload = {
  record_id: recordData.id,
  subjective: (soapNote as any).subjective,
  objective: (soapNote as any).objective,
  assessment: (soapNote as any).assessment,
  plan: (soapNote as any).plan,
  vitals: (soapNote as any).vitals || {},
  diagnosis_codes: (soapNote as any).diagnosis_codes || [],
};                                                        

      const { error: soapError } = await supabase
        .from('soap_notes')
        .insert(soapPayload);

      if (soapError) {
        console.error('SOAP note save error:', soapError);
        alert(soapError.message);
        return false;
      }

      await loadRecords();
      alert('Record saved successfully to Supabase.');
      resetForm();

      return true;
    } catch (err) {
      console.error('Save record exception:', err);
      alert('Unexpected error while saving record.');
      return false;
    } finally {
      setIsSaving(false);
    }
  }, [
    patient,
    record,
    medications,
    allergies,
    soapNote,
    doctorName,
    completeness,
    validateAll,
    loadRecords,
  ]);

  const deleteRecord = useCallback(async (id: string | number): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('medical_records')
        .delete()
        .eq('id', String(id));

      if (error) {
        console.error('Delete failed:', error);
        alert(error.message);
        return false;
      }

      await loadRecords();
      return true;
    } catch (err) {
      console.error('Delete error:', err);
      return false;
    }
  }, [loadRecords]);

const convertToFHIR = useCallback(async () => {
  try {
    const patientId = `patient-${Date.now()}`;
    const encounterId = `encounter-${Date.now()}`;

    const bundle = {
      resourceType: 'Bundle',
      id: `bundle-${Date.now()}`,
      type: 'collection',
      timestamp: new Date().toISOString(),
      total: 0,
      entry: [] as any[],
    };

    const patientResource = {
      resourceType: 'Patient',
      id: patientId,
      name: [
        {
          use: 'official',
          given: [patient.first_name],
          family: patient.last_name,
        },
      ],
      gender: patient.gender,
      birthDate: patient.date_of_birth,
      telecom: [
        {
          system: 'phone',
          value: patient.phone,
        },
        {
          system: 'email',
          value: patient.email,
        },
      ].filter(t => t.value),
      address: patient.address
        ? [
            {
              text: patient.address,
            },
          ]
        : [],
    };

    bundle.entry.push({ resource: patientResource });

    const encounterResource = {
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
        start: record.record_date || new Date().toISOString(),
      },
    };

    bundle.entry.push({ resource: encounterResource });

    if (record.chief_complaint) {
      bundle.entry.push({
        resource: {
          resourceType: 'Condition',
          id: `condition-${Date.now()}`,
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
          note: [
            {
              text: record.hpi,
            },
          ],
        },
      });
    }

    Object.entries(record.review_of_systems || {}).forEach(([system, value]) => {
      if (value) {
        bundle.entry.push({
          resource: {
            resourceType: 'Observation',
            id: `ros-${system}-${Date.now()}`,
            status: 'final',
            code: {
              text: `Review of Systems - ${system}`,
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

    medications
      .filter((m: any) => !m.is_none && m.medication_name)
      .forEach((m: any, index: number) => {
        bundle.entry.push({
          resource: {
            resourceType: 'MedicationStatement',
            id: `medication-${index + 1}`,
            status: m.is_current ? 'active' : 'stopped',
            medicationCodeableConcept: {
              text: m.medication_name,
            },
            subject: {
              reference: `Patient/${patientId}`,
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

    allergies
      .filter((a: any) => !a.is_nkda && a.allergen)
      .forEach((a: any, index: number) => {
        bundle.entry.push({
          resource: {
            resourceType: 'AllergyIntolerance',
            id: `allergy-${index + 1}`,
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

    bundle.entry.push({
      resource: {
        resourceType: 'ClinicalImpression',
        id: `clinical-impression-${Date.now()}`,
        status: 'completed',
        subject: {
          reference: `Patient/${patientId}`,
        },
        encounter: {
          reference: `Encounter/${encounterId}`,
        },
        summary: soapNote.assessment || record.chief_complaint,
        description: soapNote.plan || '',
      },
    });

    bundle.total = bundle.entry.length;
    setFhirBundle(bundle);

    console.log('GENERATED FHIR BUNDLE:', bundle);
  } catch (err) {
    console.error('FHIR conversion error:', err);
    alert('FHIR conversion failed. Check console.');
  }
}, [patient, record, medications, allergies, soapNote]);

  const loadComparisonScores = useCallback(async () => {
    try {
      setComparisonScores([]);
    } catch (err) {
      console.error('Load comparison error:', err);
    }
  }, []);

  const saveComparisonScore = useCallback(async (_score: ComparisonScore): Promise<boolean> => {
    try {
      console.log('Comparison score saving not connected yet');
      return true;
    } catch (err) {
      console.error('Save comparison error:', err);
      return false;
    }
  }, []);

  const resetForm = useCallback(() => {
    setPatient({ ...EMPTY_PATIENT });
    setRecord({ ...EMPTY_RECORD });
    setMedications([{ ...EMPTY_MEDICATION }]);
    setAllergies([{ ...EMPTY_ALLERGY }]);
    setSoapNote({ ...EMPTY_SOAP });
    setErrors([]);
    setFhirBundle(null);
    setWizardStep(0);
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadRecords();
      loadComparisonScores();
    }
  }, [isAuthenticated, loadRecords, loadComparisonScores]);

  return (
    <EMRContext.Provider
      value={{
        currentView,
        setCurrentView,
        wizardStep,
        setWizardStep,

        patient,
        setPatient,

        record,
        setRecord,

        medications,
        setMedications,
        addMedication,
        removeMedication,
        updateMedication,

        allergies,
        setAllergies,
        addAllergy,
        removeAllergy,
        updateAllergy,

        soapNote,
        setSoapNote,

        errors,
        validateCurrentStep,
        validateAll,

        completeness,

        fhirBundle,
        setFhirBundle,
        convertToFHIR,

        saveRecord,
        loadRecords,
        deleteRecord,

        savedRecords,
        isLoading,
        isSaving,

        comparisonScores,
        loadComparisonScores,
        saveComparisonScore,

        resetForm,

        isAuthenticated,
        doctorName,
        login,
        logout,
      }}
    >
      {children}
    </EMRContext.Provider>
  );
}

export function useEMR() {
  const ctx = useContext(EMRContext);

  if (!ctx) {
    throw new Error('useEMR must be used within EMRProvider');
  }

  return ctx;
}