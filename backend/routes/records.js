const express = require('express');
const router = express.Router();
const controller = require('../controllers/recordsController');

router.post('/save-record', controller.saveRecord);
router.get('/records', controller.getAllRecords);
router.get('/records/:id', controller.getRecordById);
router.delete('/records/:id', controller.deleteRecord);
router.post('/fhir-convert/:id', controller.convertToFHIR);
module.exports = router;