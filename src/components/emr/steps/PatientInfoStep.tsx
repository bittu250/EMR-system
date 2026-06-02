import React from 'react';
import { useEMR } from '@/contexts/EMRContext';
import { FormField, TextInput, SelectInput, SectionHeader } from '@/components/emr/FormField';
import { User, Phone, Shield } from 'lucide-react';

export default function PatientInfoStep() {
  const { patient, setPatient, errors } = useEMR();

  const getError = (field: string) => errors.find(e => e.field === field)?.message;

  const update = (field: string, value: any) => {
    setPatient({ ...patient, [field]: value });
  };

const handleDobChange = (dob: string) => {
  const age = dob
    ? Math.floor(
        (Date.now() - new Date(dob).getTime()) /
        (365.25 * 24 * 60 * 60 * 1000)
      )
    : '';

  setPatient({
    ...patient,
    date_of_birth: dob,
    age: age ? String(age) : '',
    age_unit: 'years',
  });
};

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Patient Demographics"
        description="Enter the patient's personal and contact information. All required fields must be completed."
        icon={<User size={20} />}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField label="First Name" error={getError('first_name')}>
          <TextInput value={patient.first_name} onChange={v => update('first_name', v)} placeholder="John" error={!!getError('first_name')} />
        </FormField>
        <FormField label="Last Name" error={getError('last_name')}>
          <TextInput value={patient.last_name} onChange={v => update('last_name', v)} placeholder="Doe" error={!!getError('last_name')} />
        </FormField>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <FormField label="Date of Birth" error={getError('date_of_birth')}>
          <TextInput type="date" value={patient.date_of_birth} onChange={handleDobChange} error={!!getError('date_of_birth')} />
        </FormField>
        <FormField label="Age" error={getError('age')} hint="Auto-calculated from DOB, but editable">
  <TextInput
  type="number"
  value={patient.age || ''}
    onChange={v => update('age', v)}
    placeholder="e.g. 25 years or 2 months"
    error={!!getError('age')}
  />
</FormField>
        <FormField label="Gender" error={getError('gender')}>
          <SelectInput
            value={patient.gender}
            onChange={v => update('gender', v)}
            options={[
              { value: 'male', label: 'Male' },
              { value: 'female', label: 'Female' },
              { value: 'other', label: 'Other' },
            ]}
            placeholder="Select gender"
            error={!!getError('gender')}
          />
        </FormField>
      </div>

      <SectionHeader title="Contact Information" icon={<Phone size={20} />} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField label="Phone Number" error={getError('phone')}>
          <TextInput value={patient.phone} onChange={v => update('phone', v)} placeholder="+1 (555) 123-4567" error={!!getError('phone')} />
        </FormField>
        <FormField label="Email" required={false} error={getError('email')}>
          <TextInput type="email" value={patient.email} onChange={v => update('email', v)} placeholder="patient@email.com" error={!!getError('email')} />
        </FormField>
      </div>

      <FormField label="Address" error={getError('address')}>
        <TextInput value={patient.address} onChange={v => update('address', v)} placeholder="123 Main St, City, State 12345" error={!!getError('address')} />
      </FormField>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField label="Emergency Contact Name" error={getError('emergency_contact_name')}>
          <TextInput value={patient.emergency_contact_name} onChange={v => update('emergency_contact_name', v)} placeholder="Jane Doe" error={!!getError('emergency_contact_name')} />
        </FormField>
        <FormField label="Emergency Contact Phone" error={getError('emergency_contact_phone')}>
          <TextInput value={patient.emergency_contact_phone} onChange={v => update('emergency_contact_phone', v)} placeholder="+1 (555) 987-6543" error={!!getError('emergency_contact_phone')} />
        </FormField>
      </div>

      <SectionHeader title="Additional Information" description="Optional but recommended for complete records" icon={<Shield size={20} />} />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <FormField label="Blood Type" required={false}>
          <SelectInput
            value={patient.blood_type}
            onChange={v => update('blood_type', v)}
            options={[
              { value: 'A+', label: 'A+' }, { value: 'A-', label: 'A-' },
              { value: 'B+', label: 'B+' }, { value: 'B-', label: 'B-' },
              { value: 'AB+', label: 'AB+' }, { value: 'AB-', label: 'AB-' },
              { value: 'O+', label: 'O+' }, { value: 'O-', label: 'O-' },
            ]}
            placeholder="Select blood type"
          />
        </FormField>
        <FormField label="Marital Status" required={false}>
          <SelectInput
            value={patient.marital_status}
            onChange={v => update('marital_status', v)}
            options={[
              { value: 'single', label: 'Single' },
              { value: 'married', label: 'Married' },
              { value: 'divorced', label: 'Divorced' },
              { value: 'widowed', label: 'Widowed' },
            ]}
            placeholder="Select status"
          />
        </FormField>
        <FormField label="Occupation" required={false}>
          <TextInput value={patient.occupation} onChange={v => update('occupation', v)} placeholder="e.g., Teacher" />
        </FormField>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField label="Insurance Provider" required={false}>
          <TextInput value={patient.insurance_provider} onChange={v => update('insurance_provider', v)} placeholder="e.g., Blue Cross" />
        </FormField>
        <FormField label="Insurance ID" required={false}>
          <TextInput value={patient.insurance_id} onChange={v => update('insurance_id', v)} placeholder="e.g., BC123456789" />
        </FormField>
      </div>
    </div>
  );
}
