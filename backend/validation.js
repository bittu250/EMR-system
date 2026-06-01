function validatePatient(patient) {
  const errors = [];

  if (!patient.first_name) errors.push("First name required");
  if (!patient.last_name) errors.push("Last name required");
  if (!patient.phone) errors.push("Phone required");

  return errors;
}

function validateRecord(record) {
  const errors = [];

  if (!record.chief_complaint) errors.push("Chief complaint required");
  if (!record.hpi) errors.push("HPI required");

  return errors;
}

module.exports = { validatePatient, validateRecord };