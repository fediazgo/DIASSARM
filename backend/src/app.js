const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs'); // 🔐 Para encriptar contraseñas
const jwt = require('jsonwebtoken'); // 🎫 Para generar tokens de sesión

const app = express();
const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET;

// 🛠️ Función de utilidad: Convierte "kateri JULIET" a "Kateri Juliet"
const capitalizar = (texto) => {
  if (!texto) return texto;
  return texto
    .toLowerCase()
    .split(' ')
    .map(palabra => palabra.charAt(0).toUpperCase() + palabra.slice(1))
    .join(' ');
};

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// RUTA DE PRUEBA
app.get('/api/salud', (req, res) => {
  res.json({ estado: 'ok', mensaje: 'API funcionando' });
});

// ==========================================
// RUTAS DE AUTENTICACIÓN (NUEVAS)
// ==========================================

// RUTA TEMPORAL: Crear el primer administrador
app.post('/api/auth/crear-admin', async (req, res) => {
  try {
    const passwordEncriptada = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
    const admin = await prisma.usuario.create({
      data: {
        email: 'fernando.diaz@famsalud.org',
        passwordHash: passwordEncriptada,
        nombre: 'Fernando Díaz',
        rol: 'ADMINISTRADOR'
      }
    });
    res.json({ mensaje: 'Administrador creado', admin });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(400).json({ error: 'El administrador ya existe.' });
    }
    res.status(500).json({ error: 'Error al crear admin', detalle: error.message });
  }
});

// RUTA DE LOGIN
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Buscar al usuario en MySQL
    const usuario = await prisma.usuario.findUnique({ where: { email } });
    if (!usuario) {
      return res.status(401).json({ error: 'Credenciales inválidas.' });
    }

    // 2. Verificar si la cuenta está activa
    if (!usuario.activo) {
      return res.status(403).json({ error: 'La cuenta está desactivada.' });
    }

    // 3. Comparar la contraseña ingresada con la encriptada
    const passwordValida = await bcrypt.compare(password, usuario.passwordHash);
    if (!passwordValida) {
      return res.status(401).json({ error: 'Credenciales inválidas.' });
    }

    // 4. Generar el Token JWT
    const token = jwt.sign(
      { id: usuario.id, rol: usuario.rol, email: usuario.email },
      JWT_SECRET,
      { expiresIn: '2h' }
    );

    // 5. Responder al frontend
    res.json({
      mensaje: 'Login exitoso',
      token,
      usuario: { id: usuario.id, nombre: usuario.nombre, rol: usuario.rol }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error interno del servidor.' });
  }
});

// ==========================================
// RUTAS DE MIEMBROS
// ==========================================

app.post('/api/miembros', async (req, res) => {
  try {
    const datos = req.body;
    if (!datos.nombres || !datos.numeroDocumento) {
      return res.status(400).json({ error: 'Faltan datos obligatorios (nombres, numeroDocumento)' });
    }

    let familia = await prisma.familia.findFirst();
    if (!familia) {
      familia = await prisma.familia.create({ data: { nombre: 'Familia Diaz' } });
    }

    const nuevo = await prisma.miembro.create({
      data: {
        familiaId: familia.id,
        nombres: capitalizar(datos.nombres),
        apellidos: capitalizar(datos.apellidos || 'Sin apellido'),
        tipoDocumento: datos.tipoDocumento || 'CC',
        numeroDocumento: datos.numeroDocumento,
        fechaNacimiento: new Date(datos.fechaNacimiento + 'T12:00:00Z'), 
        sexoBiologico: datos.sexoBiologico || 'Masculino',
        rolFamiliar: datos.rolFamiliar || 'Padre',
        permisosDissarm: datos.permisosDissarm || 'TOTAL',
        telefono: datos.telefono || null,
        email: datos.email || null,
        grupoSanguineo: datos.grupoSanguineo || null,
      }
    });

    res.status(201).json({ mensaje: 'Éxito', miembro: nuevo });
  } catch (error) {
    console.error(error);
    if (error.code === 'P2002') {
      return res.status(400).json({ error: 'El número de documento ya está registrado.' });
    }
    res.status(500).json({ error: 'Error interno', detalle: error.message });
  }
});

module.exports = app;