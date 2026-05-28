const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const DB_PATH = path.join(__dirname, '../../db.json');

// Estructura inicial
const dbInicial = {
  usuarios: [],
  eventos: [],
  inscripciones: [],
  _nextId: { usuarios: 1, eventos: 1, inscripciones: 1 }
};

// Cargar o crear DB
function cargar() {
  try {
    if (fs.existsSync(DB_PATH)) {
      return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
    }
  } catch (e) {}
  return JSON.parse(JSON.stringify(dbInicial));
}

function guardar(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

// Inicializar
let db = cargar();

// Crear admin por defecto
if (!db.usuarios.find(u => u.email === 'admin@uninpahu.edu.co')) {
  db.usuarios.push({
    id: db._nextId.usuarios++,
    nombre: 'Administrador UNINPAHU',
    email: 'admin@uninpahu.edu.co',
    password: bcrypt.hashSync('admin123', 10),
    rol: 'admin',
    codigo: '',
    createdAt: new Date().toISOString()
  });
  console.log('✅ Admin creado: admin@uninpahu.edu.co / admin123');
}

// Eventos de ejemplo
if (db.eventos.length === 0) {
  const ejemplos = [
    {
      titulo: 'Semana de la Ingeniería 2024',
      descripcion: 'Una semana llena de conferencias, talleres y actividades relacionadas con el mundo de la tecnología. Contaremos con expertos del sector y empresas líderes del mercado colombiano.',
      fecha: '2024-11-15',
      hora: '08:00',
      lugar: 'Auditorio Principal UNINPAHU',
      imagen: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80',
      categoria: 'academico',
      estado: 'activo'
    },
    {
      titulo: 'Festival Cultural Universitario',
      descripcion: 'Celebra la diversidad cultural con presentaciones artísticas, exposiciones y gastronomía típica de Colombia. Un espacio para compartir y aprender de nuestras raíces.',
      fecha: '2024-11-20',
      hora: '10:00',
      lugar: 'Plaza Central UNINPAHU',
      imagen: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&q=80',
      categoria: 'cultural',
      estado: 'activo'
    },
    {
      titulo: 'Torneo Interuniversitario de Fútbol',
      descripcion: 'Participa en el torneo deportivo más importante del semestre. Inscribe tu equipo y representa a tu facultad en esta gran competencia.',
      fecha: '2024-11-25',
      hora: '07:00',
      lugar: 'Canchas Deportivas UNINPAHU',
      imagen: 'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?w=800&q=80',
      categoria: 'deportivo',
      estado: 'activo'
    },
    {
      titulo: 'Conferencia: Inteligencia Artificial en Colombia',
      descripcion: 'Expertos nacionales e internacionales debatirán sobre el impacto de la IA en el mercado laboral colombiano y las oportunidades para los profesionales del futuro.',
      fecha: '2024-12-03',
      hora: '14:00',
      lugar: 'Sala de Conferencias Bloque B',
      imagen: 'https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=800&q=80',
      categoria: 'academico',
      estado: 'activo'
    },
    {
      titulo: 'Ceremonia de Grados',
      descripcion: 'Ceremonia oficial de grados para los estudiantes que culminaron exitosamente su proceso académico. Un día especial para celebrar los logros de nuestra comunidad UNINPAHU.',
      fecha: '2024-12-10',
      hora: '09:00',
      lugar: 'Teatro UNINPAHU',
      imagen: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&q=80',
      categoria: 'institucional',
      estado: 'activo'
    }
  ];

  ejemplos.forEach(e => {
    db.eventos.push({ id: db._nextId.eventos++, ...e, creadorId: 1, createdAt: new Date().toISOString() });
  });
  console.log('✅ Eventos de ejemplo cargados');
}

guardar(db);

// API simple
module.exports = {
  // Usuarios
  findUsuario: (email) => db.usuarios.find(u => u.email === email),
  findUsuarioPorId: (id) => db.usuarios.find(u => u.id === id),
  crearUsuario: (data) => {
    const u = { id: db._nextId.usuarios++, ...data, createdAt: new Date().toISOString() };
    db.usuarios.push(u);
    guardar(db);
    return u;
  },

  // Eventos
  getEventos: (filtros = {}) => {
    let ev = db.eventos.filter(e => {
      if (filtros.categoria && e.categoria !== filtros.categoria) return false;
      if (filtros.estado !== undefined) return e.estado === filtros.estado;
      return e.estado === 'activo';
    });
    return ev.map(e => ({
      ...e,
      total_inscritos: db.inscripciones.filter(i => i.eventoId === e.id).length
    })).sort((a, b) => a.fecha.localeCompare(b.fecha));
  },
  getEvento: (id) => {
    const e = db.eventos.find(e => e.id === parseInt(id));
    if (!e) return null;
    return { ...e, total_inscritos: db.inscripciones.filter(i => i.eventoId === e.id).length };
  },
  crearEvento: (data) => {
    const e = { id: db._nextId.eventos++, ...data, createdAt: new Date().toISOString() };
    db.eventos.push(e);
    guardar(db);
    return e;
  },
  actualizarEvento: (id, data) => {
    const idx = db.eventos.findIndex(e => e.id === parseInt(id));
    if (idx === -1) return null;
    db.eventos[idx] = { ...db.eventos[idx], ...data };
    guardar(db);
    return db.eventos[idx];
  },
  eliminarEvento: (id) => {
    const idx = db.eventos.findIndex(e => e.id === parseInt(id));
    if (idx === -1) return false;
    db.eventos.splice(idx, 1);
    db.inscripciones = db.inscripciones.filter(i => i.eventoId !== parseInt(id));
    guardar(db);
    return true;
  },

  // Inscripciones
  estaInscrito: (usuarioId, eventoId) => !!db.inscripciones.find(i => i.usuarioId === usuarioId && i.eventoId === parseInt(eventoId)),
  inscribir: (usuarioId, eventoId) => {
    const ins = { id: db._nextId.inscripciones++, usuarioId, eventoId: parseInt(eventoId), createdAt: new Date().toISOString() };
    db.inscripciones.push(ins);
    guardar(db);
    return ins;
  },
  desinscribir: (usuarioId, eventoId) => {
    db.inscripciones = db.inscripciones.filter(i => !(i.usuarioId === usuarioId && i.eventoId === parseInt(eventoId)));
    guardar(db);
  }
};
