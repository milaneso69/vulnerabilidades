const pool = require('../config/database');

/**
 * Obtener todos los pacientes del médico autenticado
 */
const getAllPatients = async (req, res) => {
  try {
    const doctorId = req.user.id;

    const result = await pool.query(
      'SELECT id_paciente, nombre, apellidoPaterno, apellidoMaterno, fecha_nacimiento, genero, telefono, direccion, fecha_registro, id_medico FROM paciente WHERE id_medico = $1 ORDER BY fecha_registro DESC',
      [doctorId]
    );

    // Mapear a formato usado por Angular
    const patients = result.rows.map(p => ({
      id: p.id_paciente.toString(),
      name: `${p.nombre} ${p.apellidoPaterno} ${p.apellidoMaterno || ''}`.trim(),
      email: p.email || '', // Los pacientes no tienen email en la tabla
      phone: p.telefono,
      age: calculateAge(p.fecha_nacimiento),
      dateOfBirth: p.fecha_nacimiento,
      address: p.direccion,
      medicalHistory: p.genero, // O puedes dejarlo vacío
      createdAt: p.fecha_registro,
      doctorId: p.id_medico.toString()
    }));

    res.json(patients);
  } catch (error) {
    console.error('Get patients error:', error);
    res.status(500).json({ 
      message: 'Error al obtener pacientes',
      error: error.message 
    });
  }
};

/**
 * Obtener un paciente por ID
 */
const getPatientById = async (req, res) => {
  try {
    const { id } = req.params;
    const doctorId = req.user.id;

    const result = await pool.query(
      'SELECT * FROM paciente WHERE id_paciente = $1 AND id_medico = $2',
      [id, doctorId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Paciente no encontrado' });
    }

    const p = result.rows[0];
    const patient = {
      id: p.id_paciente.toString(),
      name: `${p.nombre} ${p.apellidoPaterno} ${p.apellidoMaterno || ''}`.trim(),
      email: p.email || '',
      phone: p.telefono,
      age: calculateAge(p.fecha_nacimiento),
      dateOfBirth: p.fecha_nacimiento,
      address: p.direccion,
      medicalHistory: p.genero,
      createdAt: p.fecha_registro,
      doctorId: p.id_medico.toString()
    };

    res.json(patient);
  } catch (error) {
    console.error('Get patient error:', error);
    res.status(500).json({ 
      message: 'Error al obtener paciente',
      error: error.message 
    });
  }
};

/**
 * Crear nuevo paciente
 */
const createPatient = async (req, res) => {
  try {
    const { name, phone, dateOfBirth, address, medicalHistory } = req.body;
    const doctorId = req.user.id;

    // Validar campos obligatorios
    if (!name || !dateOfBirth) {
      return res.status(400).json({ message: 'Nombre y fecha de nacimiento son requeridos' });
    }

    // Separar nombre en partes (simple)
    const nameParts = name.trim().split(' ');
    const nombre = nameParts[0];
    const apellidoPaterno = nameParts[1] || '';
    const apellidoMaterno = nameParts.slice(2).join(' ') || null;

    // medicalHistory aquí sería el genero
    const genero = medicalHistory || 'Otro';

    const result = await pool.query(
      'INSERT INTO paciente (nombre, apellidoPaterno, apellidoMaterno, fecha_nacimiento, genero, telefono, direccion, id_medico) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *',
      [nombre, apellidoPaterno, apellidoMaterno, dateOfBirth, genero, phone || null, address || null, doctorId]
    );

    const p = result.rows[0];
    const patient = {
      id: p.id_paciente.toString(),
      name: `${p.nombre} ${p.apellidoPaterno} ${p.apellidoMaterno || ''}`.trim(),
      email: '',
      phone: p.telefono,
      age: calculateAge(p.fecha_nacimiento),
      dateOfBirth: p.fecha_nacimiento,
      address: p.direccion,
      medicalHistory: p.genero,
      createdAt: p.fecha_registro,
      doctorId: p.id_medico.toString()
    };

    res.status(201).json({
      message: 'Paciente creado exitosamente',
      patient
    });
  } catch (error) {
    console.error('Create patient error:', error);
    res.status(500).json({ 
      message: 'Error al crear paciente',
      error: error.message 
    });
  }
};

/**
 * Actualizar paciente
 */
const updatePatient = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, dateOfBirth, address, medicalHistory } = req.body;
    const doctorId = req.user.id;

    // Verificar que el paciente existe y pertenece al médico
    const checkResult = await pool.query(
      'SELECT * FROM paciente WHERE id_paciente = $1 AND id_medico = $2',
      [id, doctorId]
    );

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ message: 'Paciente no encontrado' });
    }

    // Separar nombre
    const nameParts = name.trim().split(' ');
    const nombre = nameParts[0];
    const apellidoPaterno = nameParts[1] || '';
    const apellidoMaterno = nameParts.slice(2).join(' ') || null;
    const genero = medicalHistory || 'Otro';

    const result = await pool.query(
      'UPDATE paciente SET nombre = $1, apellidoPaterno = $2, apellidoMaterno = $3, fecha_nacimiento = $4, genero = $5, telefono = $6, direccion = $7 WHERE id_paciente = $8 AND id_medico = $9 RETURNING *',
      [nombre, apellidoPaterno, apellidoMaterno, dateOfBirth, genero, phone || null, address || null, id, doctorId]
    );

    const p = result.rows[0];
    const patient = {
      id: p.id_paciente.toString(),
      name: `${p.nombre} ${p.apellidoPaterno} ${p.apellidoMaterno || ''}`.trim(),
      email: '',
      phone: p.telefono,
      age: calculateAge(p.fecha_nacimiento),
      dateOfBirth: p.fecha_nacimiento,
      address: p.direccion,
      medicalHistory: p.genero,
      createdAt: p.fecha_registro,
      doctorId: p.id_medico.toString()
    };

    res.json({
      message: 'Paciente actualizado exitosamente',
      patient
    });
  } catch (error) {
    console.error('Update patient error:', error);
    res.status(500).json({ 
      message: 'Error al actualizar paciente',
      error: error.message 
    });
  }
};

/**
 * Eliminar paciente
 */
const deletePatient = async (req, res) => {
  try {
    const { id } = req.params;
    const doctorId = req.user.id;

    // Verificar que el paciente existe y pertenece al médico
    const checkResult = await pool.query(
      'SELECT * FROM paciente WHERE id_paciente = $1 AND id_medico = $2',
      [id, doctorId]
    );

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ message: 'Paciente no encontrado' });
    }

    await pool.query(
      'DELETE FROM paciente WHERE id_paciente = $1 AND id_medico = $2',
      [id, doctorId]
    );

    res.json({ message: 'Paciente eliminado exitosamente' });
  } catch (error) {
    console.error('Delete patient error:', error);
    res.status(500).json({ 
      message: 'Error al eliminar paciente',
      error: error.message 
    });
  }
};

/**
 * Calcular edad a partir de fecha de nacimiento
 */
function calculateAge(birthDate) {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  
  return age;
}

module.exports = {
  getAllPatients,
  getPatientById,
  createPatient,
  updatePatient,
  deletePatient
};
