const db = require('../db');
const { validatePatient, validateRecord } = require('../validation');

// SAVE RECORD
exports.saveRecord = async (req, res) => {
  const connection = await db.getConnection();

  try {
    const { patient, record, medications, allergies, soapNote, doctorName, completeness } = req.body;

    const patientErrors = validatePatient(patient || {});
    const recordErrors = validateRecord(record || {});

    if (patientErrors.length || recordErrors.length) {
      return res.status(400).json({
        success: false,
        errors: [...patientErrors, ...recordErrors],
      });
    }

    await connection.beginTransaction();

    // 1. Save patient
    const [p] = await connection.query(
      `INSERT INTO patients (
        first_name,
        last_name,
        date_of_birth,
        age,
        gender,
        phone,
        email,
        address,
        emergency_contact_name,
        emergency_contact_phone,
        insurance_provider,
        insurance_id,
        blood_type,
        marital_status,
        occupation
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        patient.first_name || null,
        patient.last_name || null,
        patient.date_of_birth || null,
        patient.age ? String(patient.age).trim() : null,
        patient.gender || null,
        patient.phone || null,
        patient.email || null,
        patient.address || null,
        patient.emergency_contact_name || null,
        patient.emergency_contact_phone || null,
        patient.insurance_provider || null,
        patient.insurance_id || null,
        patient.blood_type || null,
        patient.marital_status || null,
        patient.occupation || null,
      ]
    );

    const patientId = p.insertId;

    // 2. Save medical record
    const [r] = await connection.query(
      `INSERT INTO medical_records (
        patient_id,
        record_date,
        chief_complaint,
        hpi,
        past_medical_history,
        family_history,
        social_history,
        review_of_systems,
        completeness_score,
        status,
        created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        patientId,
        record.record_date || null,
        record.chief_complaint || null,
        record.hpi || null,
        record.past_medical_history || null,
        record.family_history || null,
        record.social_history || null,
        JSON.stringify(record.review_of_systems || {}),
        completeness?.percentage ?? 0,
        completeness?.percentage === 100 ? 'complete' : 'draft',
        doctorName || null,
      ]
    );

    const recordId = r.insertId;

    // 3. Save medications
    if (Array.isArray(medications)) {
      for (const m of medications) {
        if (!m?.medication_name?.trim()) continue;

        await connection.query(
          `INSERT INTO medications (
            record_id,
            medication_name,
            dosage,
            frequency,
            route,
            start_date,
            end_date,
            is_current,
            notes
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            recordId,
            m.medication_name,
            m.dosage || null,
            m.frequency || null,
            m.route || null,
            m.start_date || null,
            m.end_date || null,
            m.is_current ?? true,
            m.notes || null,
          ]
        );
      }
    }

    // 4. Save allergies
    if (Array.isArray(allergies)) {
      for (const a of allergies) {
        if (!a?.allergen?.trim()) continue;

        await connection.query(
          `INSERT INTO allergies (
            record_id,
            allergen,
            reaction,
            severity,
            onset_date,
            notes
          ) VALUES (?, ?, ?, ?, ?, ?)`,
          [
            recordId,
            a.allergen,
            a.reaction || null,
            a.severity || null,
            a.onset_date || null,
            a.notes || null,
          ]
        );
      }
    }

    // 5. Save SOAP
    await connection.query(
      `INSERT INTO soap_notes (
        record_id,
        subjective,
        objective,
        assessment,
        plan,
        vitals,
        diagnosis_codes
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        recordId,
        soapNote?.subjective || null,
        soapNote?.objective || null,
        soapNote?.assessment || null,
        soapNote?.plan || null,
        JSON.stringify(soapNote?.vitals || {}),
        JSON.stringify(soapNote?.diagnosis_codes || []),
      ]
    );

    await connection.commit();

    return res.json({
      success: true,
      message: 'Record saved successfully',
      patientId,
      recordId,
    });
  } catch (err) {
    await connection.rollback();
    console.error('saveRecord error:', err);
    return res.status(500).json({
      success: false,
      error: 'Save failed',
      details: err.message,
    });
  } finally {
    connection.release();
  }
};

// GET ALL RECORDS
// GET ALL RECORDS
exports.getAllRecords = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        mr.id,
        mr.patient_id,
        mr.record_date,
        mr.chief_complaint,
        mr.hpi,
        mr.completeness_score,
        mr.status,
        mr.created_by,
        mr.created_at,
        p.first_name,
        p.last_name,
        p.age,
        p.gender,
        p.phone
      FROM medical_records mr
      JOIN patients p ON mr.patient_id = p.id
      ORDER BY mr.created_at DESC
    `);

    res.json(rows);
  } catch (err) {
    console.error('getAllRecords error:', err);
    res.status(500).json({
      error: 'Fetch failed',
      details: err.message,
    });
  }
};

// GET SINGLE RECORD
exports.getRecordById = async (req, res) => {
  const { id } = req.params;

  try {
    const [records] = await db.query(
      `
      SELECT
        mr.*,
        p.*
      FROM medical_records mr
      JOIN patients p ON mr.patient_id = p.id
      WHERE mr.id = ?
      `,
      [id]
    );

    if (!records.length) {
      return res.status(404).json({
        success: false,
        error: 'Record not found',
      });
    }

    const record = records[0];

    const [medications] = await db.query(
      `SELECT * FROM medications WHERE record_id = ?`,
      [id]
    );

    const [allergies] = await db.query(
      `SELECT * FROM allergies WHERE record_id = ?`,
      [id]
    );

    const [soapNotes] = await db.query(
      `SELECT * FROM soap_notes WHERE record_id = ?`,
      [id]
    );

    res.json({
      ...record,

      // 🔥 FIX 1: parse ROS
      review_of_systems:
        typeof record.review_of_systems === 'string'
          ? JSON.parse(record.review_of_systems)
          : record.review_of_systems,

      // keep arrays
      medications,
      allergies,

      // 🔥 FIX 2: convert SOAP properly
      soap_note: soapNotes.length
        ? {
            ...soapNotes[0],

            vitals:
              typeof soapNotes[0].vitals === 'string'
                ? JSON.parse(soapNotes[0].vitals)
                : soapNotes[0].vitals,

            diagnosis_codes:
              typeof soapNotes[0].diagnosis_codes === 'string'
                ? JSON.parse(soapNotes[0].diagnosis_codes)
                : soapNotes[0].diagnosis_codes,
          }
        : null,
    });
  } catch (err) {
    console.error('getRecordById error:', err);
    res.status(500).json({
      success: false,
      error: 'Fetch failed',
      details: err.message,
    });
  }
};
// DELETE RECORD
exports.deleteRecord = async (req, res) => {
  const { id } = req.params;
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    await connection.query('DELETE FROM medications WHERE record_id = ?', [id]);
    await connection.query('DELETE FROM allergies WHERE record_id = ?', [id]);
    await connection.query('DELETE FROM soap_notes WHERE record_id = ?', [id]);
    await connection.query('DELETE FROM medical_records WHERE id = ?', [id]);

    await connection.commit();

    res.json({
      success: true,
      message: 'Record deleted successfully',
    });
  } catch (err) {
    await connection.rollback();
    console.error('deleteRecord error:', err);
    res.status(500).json({
      success: false,
      error: 'Delete failed',
      details: err.message,
    });
  } finally {
    connection.release();
  }
};

exports.convertToFHIR = async (req, res) => {
  const { id } = req.params;

  try {
    const [records] = await db.query(
      `
      SELECT mr.*, p.*
      FROM medical_records mr
      JOIN patients p ON mr.patient_id = p.id
      WHERE mr.id = ?
      `,
      [id]
    );

    if (!records.length) {
      return res.status(404).json({
        success: false,
        error: 'Record not found',
      });
    }

    const record = records[0];

    const [medications] = await db.query(
      `SELECT * FROM medications WHERE record_id = ?`,
      [id]
    );

    const [allergies] = await db.query(
      `SELECT * FROM allergies WHERE record_id = ?`,
      [id]
    );

    const [soapNotes] = await db.query(
      `SELECT * FROM soap_notes WHERE record_id = ?`,
      [id]
    );

    const reviewOfSystems =
      typeof record.review_of_systems === 'string'
        ? JSON.parse(record.review_of_systems)
        : record.review_of_systems || {};

    const soapNote = soapNotes.length ? soapNotes[0] : null;

    const vitals =
      soapNote?.vitals && typeof soapNote.vitals === 'string'
        ? JSON.parse(soapNote.vitals)
        : soapNote?.vitals || {};

    const diagnosisCodes =
      soapNote?.diagnosis_codes && typeof soapNote.diagnosis_codes === 'string'
        ? JSON.parse(soapNote.diagnosis_codes)
        : soapNote?.diagnosis_codes || [];

    // Filter out sentinel / placeholder values
    const activeMedications = medications.filter(
      m => (m.medication_name || '').trim().toLowerCase() !== 'none'
    );

    const activeAllergies = allergies.filter(
      a => !['nkda', 'none'].includes((a.allergen || '').trim().toLowerCase())
    );

    const patientUrn = `urn:uuid:patient-${record.patient_id}`;
    const conditionUrn = `urn:uuid:condition-${id}`;
    const observationUrn = `urn:uuid:observation-vitals-${id}`;
    const compositionUrn = `urn:uuid:composition-${id}`;

    const bundle = {
      resourceType: 'Bundle',
      type: 'transaction',
      entry: [
        {
          fullUrl: patientUrn,
          resource: {
            resourceType: 'Patient',
            name: [
              {
                family: record.last_name || undefined,
                given: record.first_name ? [record.first_name] : undefined,
              },
            ],
            gender: ['male', 'female', 'other', 'unknown'].includes(
              (record.gender || '').toLowerCase()
            )
              ? record.gender.toLowerCase()
              : 'unknown',
            birthDate: record.date_of_birth
              ? new Date(record.date_of_birth).toISOString().split('T')[0]
              : undefined,
            telecom: [
              record.phone
                ? {
                    system: 'phone',
                    value: record.phone,
                  }
                : null,
              record.email
                ? {
                    system: 'email',
                    value: record.email,
                  }
                : null,
            ].filter(Boolean),
            address: record.address
              ? [
                  {
                    text: record.address,
                  },
                ]
              : undefined,
          },
          request: {
            method: 'POST',
            url: 'Patient',
          },
        },

        {
          fullUrl: conditionUrn,
          resource: {
            resourceType: 'Condition',
            clinicalStatus: {
              coding: [
                {
                  system: 'http://terminology.hl7.org/CodeSystem/condition-clinical',
                  code: 'active',
                },
              ],
            },
            verificationStatus: {
              coding: [
                {
                  system: 'http://terminology.hl7.org/CodeSystem/condition-ver-status',
                  code: 'confirmed',
                },
              ],
            },
            subject: {
              reference: patientUrn,
            },
            code: {
              text: record.chief_complaint || 'Unknown complaint',
            },
            note: record.hpi
              ? [
                  {
                    text: record.hpi,
                  },
                ]
              : undefined,
          },
          request: {
            method: 'POST',
            url: 'Condition',
          },
        },

        {
          fullUrl: observationUrn,
          resource: {
            resourceType: 'Observation',
            status: 'final',
            code: {
              text: 'Vital Signs',
            },
            subject: {
              reference: patientUrn,
            },
            component: Object.entries(vitals)
              .filter(([, value]) => value !== null && value !== undefined && String(value).trim() !== '')
              .map(([key, value]) => ({
                code: { text: key },
                valueString: String(value),
              })),
          },
          request: {
            method: 'POST',
            url: 'Observation',
          },
        },

        ...activeMedications.map((m, index) => {
          const frequency = (m.frequency || '').trim().toLowerCase();
          const route = (m.route || '').trim().toLowerCase();

          const dosageText = [
            (m.dosage || '').trim(),
            frequency === 'none' ? '' : m.frequency,
          ]
            .filter(Boolean)
            .join(' ');

          return {
            fullUrl: `urn:uuid:medication-${id}-${index + 1}`,
            resource: {
              resourceType: 'MedicationStatement',
              status: m.is_current ? 'active' : 'completed',
              subject: {
                reference: patientUrn,
              },
              medicationCodeableConcept: {
                text: m.medication_name,
              },
              ...(dosageText || (route && route !== 'none')
                ? {
                    dosage: [
                      {
                        ...(dosageText ? { text: dosageText } : {}),
                        ...(route && route !== 'none'
                          ? {
                              route: {
                                text: m.route,
                              },
                            }
                          : {}),
                      },
                    ],
                  }
                : {}),
            },
            request: {
              method: 'POST',
              url: 'MedicationStatement',
            },
          };
        }),

        ...activeAllergies.map((a, index) => ({
          fullUrl: `urn:uuid:allergy-${id}-${index + 1}`,
          resource: {
            resourceType: 'AllergyIntolerance',
            patient: {
              reference: patientUrn,
            },
            code: {
              text: a.allergen,
            },
            ...(a.reaction
              ? {
                  reaction: [
                    {
                      manifestation: [
                        {
                          text: a.reaction,
                        },
                      ],
                    },
                  ],
                }
              : {}),
          },
          request: {
            method: 'POST',
            url: 'AllergyIntolerance',
          },
        })),

        {
          fullUrl: compositionUrn,
          resource: {
            resourceType: 'Composition',
            status: 'final',
            type: {
              text: 'History and Physical',
            },
            subject: {
              reference: patientUrn,
            },
            date: record.created_at
              ? new Date(record.created_at).toISOString()
              : new Date().toISOString(),
            title: 'History and Physical Report',
            section: [
              {
                title: 'Chief Complaint',
                text: {
                  status: 'generated',
                  div: `<div xmlns="http://www.w3.org/1999/xhtml">${record.chief_complaint || ''}</div>`,
                },
              },
              {
                title: 'History of Present Illness',
                text: {
                  status: 'generated',
                  div: `<div xmlns="http://www.w3.org/1999/xhtml">${record.hpi || ''}</div>`,
                },
              },
              {
                title: 'Past Medical History',
                text: {
                  status: 'generated',
                  div: `<div xmlns="http://www.w3.org/1999/xhtml">${record.past_medical_history || ''}</div>`,
                },
              },
              {
                title: 'Family History',
                text: {
                  status: 'generated',
                  div: `<div xmlns="http://www.w3.org/1999/xhtml">${record.family_history || ''}</div>`,
                },
              },
              {
                title: 'Social History',
                text: {
                  status: 'generated',
                  div: `<div xmlns="http://www.w3.org/1999/xhtml">${record.social_history || ''}</div>`,
                },
              },
              {
                title: 'Review of Systems',
                text: {
                  status: 'generated',
                  div: `<div xmlns="http://www.w3.org/1999/xhtml">${Object.entries(reviewOfSystems)
                    .map(([k, v]) => `<p><strong>${k}:</strong> ${v || ''}</p>`)
                    .join('')}</div>`,
                },
              },
              {
                title: 'Assessment',
                text: {
                  status: 'generated',
                  div: `<div xmlns="http://www.w3.org/1999/xhtml">${soapNote?.assessment || ''}</div>`,
                },
              },
              {
                title: 'Plan',
                text: {
                  status: 'generated',
                  div: `<div xmlns="http://www.w3.org/1999/xhtml">${soapNote?.plan || ''}</div>`,
                },
              },
            ],
          },
          request: {
            method: 'POST',
            url: 'Composition',
          },
        },
      ],
    };

    res.json({
      success: true,
      bundle,
      diagnosisCodes,
    });
  } catch (err) {
    console.error('convertToFHIR error:', err);
    res.status(500).json({
      success: false,
      error: 'FHIR conversion failed',
      details: err.message,
    });
  }
};