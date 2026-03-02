const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const pool = require('../config/database');

// Configurar tu SECRET_KEY de reCAPTCHA aquí
const RECAPTCHA_SECRET_KEY = process.env.RECAPTCHA_SECRET_KEY;

/**
 * Verificar token de reCAPTCHA v2 con Google
 */
const verifyRecaptcha = async (token) => {
  try {
    const response = await axios.post(
      `https://www.google.com/recaptcha/api/siteverify`,
      null,
      {
        params: {
          secret: RECAPTCHA_SECRET_KEY,
          response: token
        }
      }
    );

    // reCAPTCHA v2 devuelve success: true/false
    const isValid = response.data.success;
    const score = response.data.score || 0; // v2 no tiene score

    return { isValid, score };
  } catch (error) {
    console.error('reCAPTCHA verification error:', error);
    return { isValid: false, score: 0 };
  }
};

/**
 * Registrar nuevo médico
 */
const register = async (req, res) => {
  try {
    const { email, password, name, apellidoPaterno, apellidoMaterno, telefono } = req.body;

    // Validar campos
    if (!email || !password || !name || !apellidoPaterno) {
      return res.status(400).json({ message: 'Email, password, nombre y apellidoPaterno son requeridos' });
    }

    // Verificar si el usuario ya existe
    const userExists = await pool.query(
      'SELECT * FROM medico WHERE email = $1',
      [email]
    );

    if (userExists.rows.length > 0) {
      return res.status(400).json({ message: 'El email ya está registrado' });
    }

    // Hashear contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    // Crear médico con password hasheado
    const result = await pool.query(
      'INSERT INTO medico (nombre, apellidoPaterno, apellidoMaterno, email, password, telefono) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id_medico, nombre, apellidoPaterno, apellidoMaterno, email, telefono',
      [name, apellidoPaterno, apellidoMaterno || null, email, hashedPassword, telefono || null]
    );

    const doctor = result.rows[0];
    
    // Crear token JWT
    const token = jwt.sign(
      { id: doctor.id_medico, email: doctor.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'Médico registrado exitosamente',
      token,
      doctor: {
        id: doctor.id_medico,
        email: doctor.email,
        name: doctor.nombre,
        apellidoPaterno: doctor.apellidoPaterno,
        apellidoMaterno: doctor.apellidoMaterno,
        telefono: doctor.telefono
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ 
      message: 'Error durante el registro',
      error: error.message 
    });
  }
};

/**
 * Login de médico
 */
const login = async (req, res) => {
  try {
    const { email, password, recaptchaToken } = req.body;

    // Validar campos
    if (!email || !password) {
      return res.status(400).json({ message: 'Email y contraseña son requeridos' });
    }

    // Verificar reCAPTCHA
    if (recaptchaToken) {
      const { isValid, score } = await verifyRecaptcha(recaptchaToken);
      
      if (!isValid) {
        return res.status(403).json({ 
          message: 'Validación de reCAPTCHA fallida. Intenta de nuevo.',
          score 
        });
      }

      console.log(`Login attempt for ${email} - reCAPTCHA score: ${score}`);
    } else {
      return res.status(400).json({ message: 'Token de reCAPTCHA requerido' });
    }

    // Buscar médico
    const result = await pool.query(
      'SELECT * FROM medico WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ message: 'Email o contraseña inválidos' });
    }

    const doctor = result.rows[0];

    // Verificar contraseña con bcrypt
    const isPasswordValid = await bcrypt.compare(password, doctor.password);

    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Email o contraseña inválidos' });
    }

    // Crear token JWT
    const token = jwt.sign(
      { id: doctor.id_medico, email: doctor.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login exitoso',
      token,
      doctor: {
        id: doctor.id_medico,
        email: doctor.email,
        name: doctor.nombre,
        apellidoPaterno: doctor.apellidoPaterno,
        apellidoMaterno: doctor.apellidoMaterno,
        telefono: doctor.telefono
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      message: 'Error durante el login',
      error: error.message 
    });
  }
};

module.exports = { register, login };
