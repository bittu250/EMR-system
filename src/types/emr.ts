// 🔹 Basic Types
export type Gender = 'male' | 'female' | 'other' | 'unknown';

export type ViewMode =
  | 'dashboard'
  | 'wizard'
  | 'records'
  | 'comparison'
  | 'fhir';

// 🔹 Patient
export interface Patient {
  first_name: string;
  last_name: string;
  date_of_birth: string;
  age: string;
  age_unit: 'years' | 'months';
  gender: Gender;
  phone: string;
  email?: string;
  address: string;
  emergency_contact_name: string;
  emergency_contact_phone: string;
  insurance_provider?: string;
  insurance_id?: string;
  blood_type?: string;
  marital_status?: string;
  occupation?: string;
}

// 🔹 Medical Record
export interface MedicalRecord {
  record_date: string;
  chief_complaint: string;
  hpi: string;
  past_medical_history: string;
  family_history: string;
  social_history: string;

  review_of_systems: {
    general: string;
    heent: string;
    cardiovascular: string;
    respiratory: string;
    gastrointestinal: string;
    genitourinary: string;
    musculoskeletal: string;
    neurological: string;
    psychiatric: string;
    skin: string;
    endocrine: string;
    hematologic: string;
  };
}

// 🔹 Medication
export interface Medication {
  medication_name: string;
  dosage: string;
  frequency: string;
  route: string;
  start_date?: string;
  end_date?: string;
  is_current: boolean;
  is_none?: boolean;
  notes?: string;
}

// 🔹 Allergy
export interface Allergy {
  allergen: string;
  reaction: string;
  severity: string;
  criticality?: 'low' | 'high' | 'unable-to-assess';
  is_nkda?: boolean;
  onset_date?: string;
  notes?: string;
}

// 🔹 SOAP Vitals
export interface SOAPVitals {
  blood_pressure_systolic: string;
  blood_pressure_diastolic: string;
  heart_rate: string;
  temperature: string;
  respiratory_rate: string;
  oxygen_saturation: string;
}

// 🔹 SOAP Note
export interface SOAPNote {
  subjective: string;
  objective: string;
  assessment: string;
  plan: string;
  vitals: SOAPVitals;
  diagnosis_codes: string[];
}

// 🔹 Validation Error
export interface ValidationError {
  field: string;
  message: string;
  section: string;
}

// 🔹 Comparison Score
export interface ComparisonScore {
  paper_score: number;
  digital_score: number;
  paper_total: number;
  digital_total: number;
  notes?: string;
  evaluator_name: string;
}

// 🔹 EMPTY DEFAULT OBJECTS

export const EMPTY_PATIENT: Patient = {
  first_name: '',
  last_name: '',
  date_of_birth: '',
  age: '',
  age_unit: 'years',
  gender: 'unknown',
  phone: '',
  email: '',
  address: '',
  emergency_contact_name: '',
  emergency_contact_phone: '',
  insurance_provider: '',
  insurance_id: '',
  blood_type: '',
  marital_status: '',
  occupation: '',
};

export const EMPTY_RECORD: MedicalRecord = {
  record_date: '',
  chief_complaint: '',
  hpi: '',
  past_medical_history: '',
  family_history: '',
  social_history: '',
  review_of_systems: {
    general: '',
    heent: '',
    cardiovascular: '',
    respiratory: '',
    gastrointestinal: '',
    genitourinary: '',
    musculoskeletal: '',
    neurological: '',
    psychiatric: '',
    skin: '',
    endocrine: '',
    hematologic: '',
  },
};

export const EMPTY_MEDICATION: Medication = {
  medication_name: '',
  dosage: '',
  frequency: '',
  route: '',
  start_date: '',
  end_date: '',
  is_current: true,
  is_none: false,
  notes: '',
};

export const EMPTY_ALLERGY: Allergy = {
  allergen: '',
  reaction: '',
  severity: '',
  criticality: 'unable-to-assess',
  is_nkda: false,
  onset_date: '',
  notes: '',
};

export const EMPTY_SOAP: SOAPNote = {
  subjective: '',
  objective: '',
  assessment: '',
  plan: '',
  vitals: {
    blood_pressure_systolic: '',
    blood_pressure_diastolic: '',
    heart_rate: '',
    temperature: '',
    respiratory_rate: '',
    oxygen_saturation: '',
  },
  diagnosis_codes: [],
};