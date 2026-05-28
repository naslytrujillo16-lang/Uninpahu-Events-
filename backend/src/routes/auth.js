const router = require('express').Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { auth } = require('../middleware/auth');
const SECRET = process.env.JWT_SECRET || 'uninpahu2024';

router.post('/login', (req, res) => {
  const { email, password } = req.body;
  const db = req.db;
  const u = db.findUsuario(email);
  if (!u || !bcrypt.compareSync(password, u.password))
    return res.status(401).json({ mensaje: 'Credenciales incorrectas' });
  const payload = { id: u.id, nombre: u.nombre, email: u.email, rol: u.rol };
  res.json({ mensaje: 'Login exitoso', token: jwt.sign(payload, SECRET, { expiresIn: '24h' }), usuario: payload });
});

router.post('/register', (req, res) => {
  const { nombre, email, password, codigo, rol, claveAdmin } = req.body;
  const db = req.db;
  if (!nombre || !email || !password) return res.status(400).json({ mensaje: 'Faltan campos' });
  if (db.findUsuario(email)) return res.status(400).json({ mensaje: 'Email ya registrado' });
  const rolFinal = rol === 'admin' && claveAdmin === 'UNINPAHU2024' ? 'admin' : 'estudiante';
  const u = db.crearUsuario({ nombre, email, password: bcrypt.hashSync(password, 10), rol: rolFinal, codigo: codigo || '' });
  const payload = { id: u.id, nombre: u.nombre, email: u.email, rol: u.rol };
  res.status(201).json({ mensaje: 'Registro exitoso', token: jwt.sign(payload, SECRET, { expiresIn: '24h' }), usuario: payload });
});

router.get('/perfil', auth, (req, res) => {
  const u = req.db.findUsuarioPorId(req.usuario.id);
  if (!u) return res.status(404).json({ mensaje: 'No encontrado' });
  const { password, ...rest } = u;
  res.json(rest);
});

module.exports = router;
