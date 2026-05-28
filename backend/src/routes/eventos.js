const router = require('express').Router();
const { auth, admin } = require('../middleware/auth');

router.get('/', (req, res) => {
  const { categoria, estado } = req.query;
  const eventos = req.db.getEventos({ categoria, estado });
  res.json({ total: eventos.length, eventos });
});

router.get('/:id', (req, res) => {
  const e = req.db.getEvento(req.params.id);
  if (!e) return res.status(404).json({ mensaje: 'No encontrado' });
  res.json(e);
});

router.post('/', auth, admin, (req, res) => {
  const { titulo, descripcion, fecha, hora, lugar, imagen, categoria, estado } = req.body;
  if (!titulo || !descripcion || !fecha || !lugar)
    return res.status(400).json({ mensaje: 'Faltan campos obligatorios' });
  const e = req.db.crearEvento({ titulo, descripcion, fecha, hora: hora||'08:00', lugar, imagen: imagen||'', categoria: categoria||'academico', estado: estado||'activo', creadorId: req.usuario.id });
  req.io.emit('nuevo-evento', { mensaje: `📢 Nuevo evento: ${titulo}`, evento: e });
  res.status(201).json({ mensaje: 'Evento creado', evento: e });
});

router.put('/:id', auth, admin, (req, res) => {
  const e = req.db.actualizarEvento(req.params.id, req.body);
  if (!e) return res.status(404).json({ mensaje: 'No encontrado' });
  req.io.emit('evento-actualizado', { eventoId: req.params.id });
  res.json({ mensaje: 'Actualizado', evento: e });
});

router.delete('/:id', auth, admin, (req, res) => {
  const ok = req.db.eliminarEvento(req.params.id);
  if (!ok) return res.status(404).json({ mensaje: 'No encontrado' });
  req.io.emit('evento-eliminado', { eventoId: req.params.id });
  res.json({ mensaje: 'Eliminado' });
});

router.post('/:id/inscribir', auth, (req, res) => {
  const { id } = req.params;
  const uid = req.usuario.id;
  if (req.db.estaInscrito(uid, id)) {
    req.db.desinscribir(uid, id);
    return res.json({ mensaje: 'Inscripción cancelada', inscrito: false });
  }
  req.db.inscribir(uid, id);
  res.json({ mensaje: '¡Inscripción exitosa!', inscrito: true });
});

module.exports = router;
