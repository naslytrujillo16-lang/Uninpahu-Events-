require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

const db = require('./data/db');
const authRoutes = require('./routes/auth');
const eventosRoutes = require('./routes/eventos');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(cors());
app.use(express.json());
app.use((req, _, next) => { req.io = io; req.db = db; next(); });

app.use('/api/auth', authRoutes);
app.use('/api/eventos', eventosRoutes);
app.get('/', (_, res) => res.json({ ok: true, msg: '🎓 UNINPAHU Events API' }));

io.on('connection', s => {
  console.log('🔌 Conectado:', s.id);
  s.on('disconnect', () => console.log('❌ Desconectado:', s.id));
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log('');
  console.log('🎓 ================================');
  console.log('🚀 UNINPAHU Events corriendo!');
  console.log(`📡 http://localhost:${PORT}`);
  console.log('👤 admin@uninpahu.edu.co / admin123');
  console.log('💾 Base de datos: db.json');
  console.log('🎓 ================================');
  console.log('');
});
