const jwt = require('jsonwebtoken');
const SECRET = process.env.JWT_SECRET || 'uninpahu2024';

const auth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ mensaje: 'Token requerido' });
  try { req.usuario = jwt.verify(token, SECRET); next(); }
  catch { res.status(403).json({ mensaje: 'Token inválido' }); }
};

const admin = (req, res, next) => {
  if (req.usuario?.rol !== 'admin') return res.status(403).json({ mensaje: 'Solo administradores' });
  next();
};

module.exports = { auth, admin };
