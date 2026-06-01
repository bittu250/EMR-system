import type { Patient, MedicalRecord, SOAPNote, Medication, Allergy, ValidationError } from '@/types/emr';

export function validatePatient(patient: Patient): ValidationError[] {
  const errors: ValidationError[] = [];
  const section = 'Patient Information';

  if (!patient.first_name.trim()) errors.push({ field: 'first_name', message: 'First name is required', section });
  if (!patient.last_name.trim()) errors.push({ field: 'last_name', message: 'Last name is required', section });
  if (!patient.date_of_birth) errors.push({ field: 'date_of_birth', message: 'Date of birth is required', section });
const age = (patient.age || '').trim();

if (age === '') {
  errors.push({
    field: 'age',
    message: 'Age is required',
    section,
  });
}

  if (patient.gender === 'unknown') errors.push({ field: 'gender', message: 'Gender must be selected', section });
  if (!patient.phone.trim()) errors.push({ field: 'phone', message: 'Phone number is required', section });
  const email = (patient.email || '').trim();
if (email !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  errors.push({ field: 'email', message: 'Invalid email format', section });
}
  if (!patient.address.trim()) errors.push({ field: 'address', message: 'Address is required', section });
  if (!patient.emergency_contact_name.trim()) errors.push({ field: 'emergency_contact_name', message: 'Emergency contact name is required', section });
  if (!patient.emergency_contact_phone.trim()) errors.push({ field: 'emergency_contact_phone', message: 'Emergency contact phone is required', section });

  return errors;
}

export function validateMedicalHistory(record: MedicalRecord): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!record.chief_complaint.trim()) errors.push({ field: 'chief_complaint', message: 'Chief complaint is required', section: 'Chief Complaint' });
  if (!record.hpi.trim()) errors.push({ field: 'hpi', message: 'History of presenting illness is required', section: 'Chief Complaint' });
  if (!record.past_medical_history.trim()) errors.push({ field: 'past_medical_history', message: 'Past medical history is required', section: 'Medical History' });
  if (!record.family_history.trim()) errors.push({ field: 'family_history', message: 'Family history is required', section: 'Medical History' });
  if (!record.social_history.trim()) errors.push({ field: 'social_history', message: 'Social history is required', section: 'Medical History' });

  return errors;
}

export function validateReviewOfSystems(record: MedicalRecord): ValidationError[] {
  const errors: ValidationError[] = [];
  const section = 'Review of Systems';
  const ros = record.review_of_systems;

  const rosFields: { key: keyof typeof ros; label: string }[] = [
    { key: 'general', label: 'General' },
    { key: 'heent', label: 'HEENT' },
    { key: 'cardiovascular', label: 'Cardiovascular' },
    { key: 'respiratory', label: 'Respiratory' },
    { key: 'gastrointestinal', label: 'Gastrointestinal' },
    { key: 'genitourinary', label: 'Genitourinary' },
    { key: 'musculoskeletal', label: 'Musculoskeletal' },
    { key: 'neurological', label: 'Neurological' },
    { key: 'psychiatric', label: 'Psychiatric' },
    { key: 'skin', label: 'Skin' },
    { key: 'endocrine', label: 'Endocrine' },
    { key: 'hematologic', label: 'Hematologic/Lymphatic' },
  ];

  for (const f of rosFields) {
    if (!ros[f.key]?.trim()) {
      errors.push({ field: `ros_${f.key}`, message: `${f.label} review is required`, section });
    }
  }

  return errors;
}

export function validateSOAPNote(soap: SOAPNote): ValidationError[] {
  const errors: ValidationError[] = [];
  const section = 'SOAP Notes';

  if (!soap.subjective.trim()) errors.push({ field: 'subjective', message: 'Subjective section is required', section });
  if (!soap.objective.trim()) errors.push({ field: 'objective', message: 'Objective section is required', section });
  if (!soap.assessment.trim()) errors.push({ field: 'assessment', message: 'Assessment section is required', section });
  if (!soap.plan.trim()) errors.push({ field: 'plan', message: 'Plan section is required', section });

  const v = soap.vitals;
  if (!v.blood_pressure_systolic) errors.push({ field: 'bp_systolic', message: 'Systolic BP is required', section: 'Vitals' });
  if (!v.blood_pressure_diastolic) errors.push({ field: 'bp_diastolic', message: 'Diastolic BP is required', section: 'Vitals' });
  if (!v.heart_rate) errors.push({ field: 'heart_rate', message: 'Heart rate is required', section: 'Vitals' });
  if (!v.temperature) errors.push({ field: 'temperature', message: 'Temperature is required', section: 'Vitals' });
  if (!v.respiratory_rate) errors.push({ field: 'respiratory_rate', message: 'Respiratory rate is required', section: 'Vitals' });
  if (!v.oxygen_saturation) errors.push({ field: 'oxygen_saturation', message: 'Oxygen saturation is required', section: 'Vitals' });

  // Logical validation
  if (v.heart_rate && (Number(v.heart_rate) < 20 || Number(v.heart_rate) > 300)) {
    errors.push({ field: 'heart_rate', message: 'Heart rate must be between 20-300 bpm', section: 'Vitals' });
  }
  if (v.temperature && (Number(v.temperature) < 30 || Number(v.temperature) > 45)) {
    errors.push({ field: 'temperature', message: 'Temperature must be between 30-45°C', section: 'Vitals' });
  }
  if (v.oxygen_saturation && (Number(v.oxygen_saturation) < 50 || Number(v.oxygen_saturation) > 100)) {
    errors.push({ field: 'oxygen_saturation', message: 'SpO2 must be between 50-100%', section: 'Vitals' });
  }

  return errors;
}

export function validateMedication(med: Medication): ValidationError[] {
  const errors: ValidationError[] = [];
  const section = 'Medications';

  const name = (med.medication_name || '').trim().toLowerCase();

  if (name === 'none') return [];

  if (!(med.medication_name || '').trim()) {
    errors.push({ field: 'medication_name', message: 'Medication name is required', section });
  }
  if (!(med.dosage || '').trim()) {
    errors.push({ field: 'dosage', message: 'Dosage is required', section });
  }
  if (!(med.frequency || '').trim()) {
    errors.push({ field: 'frequency', message: 'Frequency is required', section });
  }
  if (!(med.route || '').trim()) {
    errors.push({ field: 'route', message: 'Route is required', section });
  }

  return errors;
}

export function validateAllergy(allergy: Allergy): ValidationError[] {
  const errors: ValidationError[] = [];
  const section = 'Allergies';

  const allergen = (allergy.allergen || '').trim().toLowerCase();

  if (allergen === 'nkda' || allergen === 'none') return [];

  if (!(allergy.allergen || '').trim()) {
    errors.push({ field: 'allergen', message: 'Allergen is required', section });
  }
  if (!(allergy.reaction || '').trim()) {
    errors.push({ field: 'reaction', message: 'Reaction is required', section });
  }
  if (!(allergy.severity || '').trim()) {
    errors.push({ field: 'severity', message: 'Severity is required', section });
  }

  return errors;
}

export function calculateCompleteness(
  patient: Patient,
  record: MedicalRecord,
  medications: Medication[],
  allergies: Allergy[],
  soap: SOAPNote
): { percentage: number; totalFields: number; completedFields: number; sections: Record<string, { total: number; completed: number }> } {
  const sections: Record<string, { total: number; completed: number }> = {};

  // Patient fields
  const patientFields = ['first_name', 'last_name', 'date_of_birth', 'gender', 'phone', 'address', 'emergency_contact_name', 'emergency_contact_phone'] as const;
  const patientCompleted = patientFields.filter(f => {
    const val = patient[f];
    if (f === 'gender') return val !== 'unknown';
    if (typeof val === 'number') return val > 0;
    return typeof val === 'string' && val.trim() !== '';
  }).length;
  sections['Patient Information'] = { total: patientFields.length, completed: patientCompleted };

  // Chief complaint & HPI
  const ccFields = [record.chief_complaint, record.hpi];
  const ccCompleted = ccFields.filter(f => f.trim() !== '').length;
  sections['Chief Complaint & HPI'] = { total: 2, completed: ccCompleted };

  // Medical history
  const mhFields = [record.past_medical_history, record.family_history, record.social_history];
  const mhCompleted = mhFields.filter(f => f.trim() !== '').length;
  sections['Medical History'] = { total: 3, completed: mhCompleted };

  // Medications & Allergies
  const medTotal = 1;
  const medCompleted = medications.length > 0 && medications.every(m => m.medication_name.trim() !== '') ? 1 : 0;
  const allergyCompleted = allergies.length > 0 && allergies.every(a => a.allergen.trim() !== '') ? 1 : 0;
  sections['Medications & Allergies'] = { total: 2, completed: medCompleted + allergyCompleted };

  // Review of Systems
  const rosKeys = Object.keys(record.review_of_systems) as (keyof typeof record.review_of_systems)[];
  const rosCompleted = rosKeys.filter(k => record.review_of_systems[k]?.trim() !== '').length;
  sections['Review of Systems'] = { total: rosKeys.length, completed: rosCompleted };

  // SOAP Notes
  const soapFields = [soap.subjective, soap.objective, soap.assessment, soap.plan];
  const soapCompleted = soapFields.filter(f => f.trim() !== '').length;
  const vitalFields = [soap.vitals.blood_pressure_systolic, soap.vitals.blood_pressure_diastolic, soap.vitals.heart_rate, soap.vitals.temperature, soap.vitals.respiratory_rate, soap.vitals.oxygen_saturation];
  const vitalsCompleted = vitalFields.filter(f => f.trim() !== '').length;
  sections['SOAP Notes & Vitals'] = { total: soapFields.length + vitalFields.length, completed: soapCompleted + vitalsCompleted };

  let totalFields = 0;
  let completedFields = 0;
  for (const s of Object.values(sections)) {
    totalFields += s.total;
    completedFields += s.completed;
  }

  return {
    percentage: totalFields > 0 ? Math.round((completedFields / totalFields) * 100) : 0,
    totalFields,
    completedFields,
    sections,
  };
}

export function getCompletenessColor(percentage: number): string {
  if (percentage >= 100) return 'text-emerald-600';
  if (percentage >= 75) return 'text-blue-600';
  if (percentage >= 50) return 'text-amber-600';
  return 'text-red-600';
}

export function getCompletenessBg(percentage: number): string {
  if (percentage >= 100) return 'bg-emerald-500';
  if (percentage >= 75) return 'bg-blue-500';
  if (percentage >= 50) return 'bg-amber-500';
  return 'bg-red-500';
}
