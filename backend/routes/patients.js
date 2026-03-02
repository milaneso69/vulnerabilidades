const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const {
  getAllPatients,
  getPatientById,
  createPatient,
  updatePatient,
  deletePatient
} = require('../controllers/patientController');

// Todas las rutas requieren autenticación
router.use(verifyToken);

// GET /api/patients - Obtener todos los pacientes
router.get('/', getAllPatients);

// GET /api/patients/:id - Obtener un paciente
router.get('/:id', getPatientById);

// POST /api/patients - Crear nuevo paciente
router.post('/', createPatient);

// PUT /api/patients/:id - Actualizar paciente
router.put('/:id', updatePatient);

// DELETE /api/patients/:id - Eliminar paciente
router.delete('/:id', deletePatient);

module.exports = router;
