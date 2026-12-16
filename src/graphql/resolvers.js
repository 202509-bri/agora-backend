import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { GraphQLError } from 'graphql';

const JWT_SECRET = process.env.JWT_SECRET || 'agora_cbtis122_secret_key_2026';

// --- MODELOS MONGOOSE (SEGUROS CONTRA DUPLICADOS O NOMBRES DISTINTOS) ---
const userSchema = new mongoose.Schema(
  {
    username: { type: String, trim: true, unique: true, sparse: true },
    nombre: { type: String, required: true, trim: true },
    apellido: { type: String, default: '', trim: true },
    correo: { type: String, required: true, unique: true, lowercase: true, trim: true },
    contraseña: { type: String, required: true },
    matricula: { type: String, default: 'CBTIS122-2026', trim: true },
    escuela: { type: String, default: 'CBTIS 122', trim: true },
    especialidad: { type: String, default: 'Programación', trim: true },
    telefono: { type: String, default: '', trim: true },
    role: { type: String, enum: ['USER', 'ADMIN'], default: 'USER' },
    rol: { type: String, default: 'estudiante', trim: true },
    estado: { type: String, enum: ['activo', 'inactivo'], default: 'activo' },
    isActive: { type: Boolean, default: true },
    deletedAt: { type: Date, default: null },
  },
  {
    timestamps: { createdAt: 'fecha_registro', updatedAt: 'updatedAt' },
    collection: 'usuarios',
  }
);
const User = mongoose.models.User || mongoose.model('User', userSchema);

const productoSchema = new mongoose.Schema(
  {
    titulo: { type: String, required: true, trim: true },
    descripcion: { type: String, default: '', trim: true },
    categoria: { type: String, required: true, trim: true },
    tipo: { type: String, required: true, trim: true },
    autor: { type: String, required: true, trim: true },
    autorId: { type: String, default: '' },
    autorNombre: { type: String, default: '' },
    autorMatricula: { type: String, default: '' },
    autorCorreo: { type: String, default: '' },
    autorTelefono: { type: String, default: '' },
    estado: { type: String, default: 'Disponible' },
    apartadoPor: { type: String, default: '' },
    apartadoPorNombre: { type: String, default: '' },
    pinEntrega: { type: String, default: '' },
    qrPayloadEntrega: { type: String, default: '' },
    imagenUrl: { type: String, default: '' },
  },
  {
    timestamps: { createdAt: 'fecha_publicacion', updatedAt: 'updatedAt' },
    collection: 'productos',
  }
);
const Producto = mongoose.models.Producto || mongoose.model('Producto', productoSchema);

const evidenciaQRSchema = new mongoose.Schema(
  {
    folio: { type: String, required: true },
    tipo_evidencia: { type: String, required: true },
    id_transaccion: { type: String, required: true },
    id_usuario: { type: String, required: true },
  },
  {
    timestamps: { createdAt: 'fecha_creacion', updatedAt: 'updatedAt' },
    collection: 'evidencias_qr',
  }
);
const EvidenciaQR =
  mongoose.models.EvidenciaQR || mongoose.model('EvidenciaQR', evidenciaQRSchema);

const calificacionSchema = new mongoose.Schema(
  {
    id_usuario_calificado: { type: String, required: true },
    id_usuario_calificador: { type: String, required: true },
    id_transaccion: { type: String, required: true },
    puntuacion: { type: Number, required: true, min: 1, max: 5 },
    comentario: { type: String, default: '' },
  },
  { collection: 'calificaciones' }
);
const Calificacion =
  mongoose.models.Calificacion || mongoose.model('Calificacion', calificacionSchema);

const mensajeSchema = new mongoose.Schema(
  {
    id_remitente: { type: String, required: true },
    id_destinatario: { type: String, required: true },
    id_publicacion: { type: String, default: 'GENERAL' },
    contenido: { type: String, required: true },
  },
  {
    timestamps: { createdAt: 'fecha_envio', updatedAt: 'updatedAt' },
    collection: 'mensajes',
  }
);
const Mensaje = mongoose.models.Mensaje || mongoose.model('Mensaje', mensajeSchema);

// --- FUNCIONES AUXILIARES ---
function generarToken(usuario) {
  return jwt.sign(
    {
      id: usuario._id.toString(),
      correo: usuario.correo,
      role: usuario.role || 'USER',
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

function formatearUsuario(u) {
  const obj = u.toObject ? u.toObject() : u;
  const roleUpper = (obj.role || (obj.rol === 'administrador' ? 'ADMIN' : 'USER')).toUpperCase();
  const rolTexto = roleUpper === 'ADMIN' ? 'administrador' : 'estudiante';

  return {
    id: obj._id.toString(),
    username: obj.username || obj.correo.split('@')[0],
    email: obj.correo,
    nombre: obj.nombre,
    apellido: obj.apellido || '',
    correo: obj.correo,
    matricula: obj.matricula || 'CBTIS122-2026',
    escuela: obj.escuela || 'CBTIS 122',
    especialidad: obj.especialidad || 'Programación',
    telefono: obj.telefono || '',
    role: roleUpper,
    rol: rolTexto,
    isActive: obj.isActive !== false && obj.estado !== 'inactivo',
    deletedAt: obj.deletedAt ? new Date(obj.deletedAt).toISOString() : null,
    profile: {
      firstName: obj.nombre,
      lastName: obj.apellido || '',
      phone: obj.telefono || '',
      matricula: obj.matricula || 'CBTIS122-2026',
      escuela: obj.escuela || 'CBTIS 122',
      especialidad: obj.especialidad || 'Programación',
    },
  };
}

function requireAuth(context) {
  if (!context || !context.user) {
    throw new GraphQLError('No autenticado. Inicia sesión para continuar.', {
      extensions: { code: 'UNAUTHENTICATED' },
    });
  }
  return context.user;
}

async function requireAdmin(context) {
  const tokenUser = requireAuth(context);
  const dbUser = await User.findById(tokenUser.id);
  if (!dbUser || dbUser.deletedAt || dbUser.isActive === false) {
    throw new GraphQLError('Usuario no válido o cuenta desactivada.', {
      extensions: { code: 'FORBIDDEN' },
    });
  }
  const esAdmin =
    (dbUser.role || '').toUpperCase() === 'ADMIN' ||
    (dbUser.rol || '').toLowerCase() === 'administrador';

  if (!esAdmin) {
    throw new GraphQLError('Acceso denegado. Se requieren permisos de Administrador.', {
      extensions: { code: 'FORBIDDEN' },
    });
  }
  return dbUser;
}

async function ejecutarRegistro(_parent, args) {
  const email = (args.email || args.correo || '').trim().toLowerCase();
  const password = args.password;
  const firstName = (args.firstName || args.nombre || '').trim();
  const lastName = (args.lastName || args.apellido || '').trim();
  const phone = (args.phone || args.telefono || '').trim();
  const matricula = (args.matricula || 'CBTIS122-2026').trim();
  const especialidad = (args.especialidad || 'Programación').trim();

  if (!email || !password || !firstName) {
    throw new GraphQLError('Correo, contraseña y nombre son obligatorios.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }

  if (password.length < 8) {
    throw new GraphQLError('La contraseña debe tener al menos 8 caracteres.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }

  const existente = await User.findOne({ correo: email });
  if (existente) {
    throw new GraphQLError('Este correo ya se encuentra registrado en ÁGORA.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }

  const totalUsuarios = await User.countDocuments();
  const roleAsignado = totalUsuarios === 0 ? 'ADMIN' : 'USER';
  const rolAsignado = roleAsignado === 'ADMIN' ? 'administrador' : 'estudiante';

  const usernameBase = (args.username || email.split('@')[0]).trim();
  let usernameFinal = usernameBase;
  const usernameOcupado = await User.findOne({ username: usernameFinal });
  if (usernameOcupado) {
    usernameFinal = `${usernameBase}_${Date.now().toString().slice(-4)}`;
  }

  const hash = await bcrypt.hash(password, 10);
  const nuevoUsuario = await User.create({
    username: usernameFinal,
    nombre: firstName,
    apellido: lastName,
    correo: email,
    contraseña: hash,
    matricula,
    escuela: 'CBTIS 122',
    especialidad,
    telefono: phone,
    role: roleAsignado,
    rol: rolAsignado,
    estado: 'activo',
    isActive: true,
    deletedAt: null,
  });

  const token = generarToken(nuevoUsuario);
  const userFormatted = formatearUsuario(nuevoUsuario);

  return {
    token,
    user: userFormatted,
    usuario: userFormatted,
  };
}

async function ejecutarLogin(_parent, args) {
  const email = (args.email || args.correo || '').trim().toLowerCase();
  const password = args.password;

  const usuario = await User.findOne({ correo: email });
  if (!usuario) {
    throw new GraphQLError('Correo o contraseña incorrectos.', {
      extensions: { code: 'UNAUTHENTICATED' },
    });
  }

  if (usuario.deletedAt) {
    throw new GraphQLError('Esta cuenta fue eliminada. Contacta al administrador.', {
      extensions: { code: 'FORBIDDEN' },
    });
  }

  if (usuario.isActive === false || usuario.estado === 'inactivo') {
    throw new GraphQLError('Tu cuenta está desactivada. Contacta al administrador.', {
      extensions: { code: 'FORBIDDEN' },
    });
  }

  const passwordValido = await bcrypt.compare(password, usuario.contraseña);
  if (!passwordValido) {
    throw new GraphQLError('Correo o contraseña incorrectos.', {
      extensions: { code: 'UNAUTHENTICATED' },
    });
  }

  const token = generarToken(usuario);
  const userFormatted = formatearUsuario(usuario);

  return {
    token,
    user: userFormatted,
    usuario: userFormatted,
  };
}

export const resolvers = {
  Query: {
    me: async (_parent, _args, context) => {
      const tokenUser = requireAuth(context);
      const user = await User.findById(tokenUser.id);
      if (!user || user.deletedAt) return null;
      return formatearUsuario(user);
    },

    usuarios: async () => {
      const lista = await User.find({ deletedAt: null }).sort({ fecha_registro: -1 });
      return lista.map(formatearUsuario);
    },

    productos: async () => {
      return await Producto.find().sort({ fecha_publicacion: -1 });
    },

    evidenciasQR: async () => {
      return await EvidenciaQR.find().sort({ fecha_creacion: -1 });
    },

    calificaciones: async () => {
      return await Calificacion.find().sort({ _id: -1 });
    },

    mensajes: async () => {
      return await Mensaje.find().sort({ fecha_envio: 1 });
    },
  },

  Mutation: {
    register: ejecutarRegistro,
    registrarUsuario: ejecutarRegistro,

    login: ejecutarLogin,
    loginUsuario: ejecutarLogin,

    updateMyProfile: async (_parent, args, context) => {
      const tokenUser = requireAuth(context);
      const user = await User.findById(tokenUser.id);
      if (!user || user.deletedAt) {
        throw new GraphQLError('Usuario no encontrado.', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }
      if (args.firstName !== undefined) user.nombre = args.firstName.trim();
      if (args.lastName !== undefined) user.apellido = args.lastName.trim();
      if (args.phone !== undefined) user.telefono = args.phone.trim();
      if (args.especialidad !== undefined) user.especialidad = args.especialidad.trim();
      await user.save();
      return formatearUsuario(user);
    },

    adminSetUserRole: async (_parent, { userId, role }, context) => {
      await requireAdmin(context);
      const roleNormalizado = role.toUpperCase();
      if (!['USER', 'ADMIN'].includes(roleNormalizado)) {
        throw new GraphQLError('Rol inválido. Usa USER o ADMIN.', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }
      const user = await User.findById(userId);
      if (!user || user.deletedAt) {
        throw new GraphQLError('Usuario no encontrado.', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }
      user.role = roleNormalizado;
      user.rol = roleNormalizado === 'ADMIN' ? 'administrador' : 'estudiante';
      await user.save();
      return formatearUsuario(user);
    },

    adminSetUserActive: async (_parent, { userId, isActive }, context) => {
      await requireAdmin(context);
      const user = await User.findById(userId);
      if (!user || user.deletedAt) {
        throw new GraphQLError('Usuario no encontrado.', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }
      user.isActive = isActive;
      user.estado = isActive ? 'activo' : 'inactivo';
      await user.save();
      return formatearUsuario(user);
    },

    softDeleteMyAccount: async (_parent, _args, context) => {
      const tokenUser = requireAuth(context);
      const user = await User.findById(tokenUser.id);
      if (!user) return false;
      user.deletedAt = new Date();
      user.isActive = false;
      user.estado = 'inactivo';
      await user.save();
      return true;
    },

    adminSoftDeleteUser: async (_parent, { userId }, context) => {
      await requireAdmin(context);
      const user = await User.findById(userId);
      if (!user) return false;
      user.deletedAt = new Date();
      user.isActive = false;
      user.estado = 'inactivo';
      await user.save();
      return true;
    },

    crearProducto: async (_parent, args) => {
      const pendientes = await Producto.find({
        estado: 'Apartado',
        $or: [
          ...(args.autorMatricula ? [{ autorMatricula: args.autorMatricula }] : []),
          ...(args.autorCorreo ? [{ autorCorreo: args.autorCorreo }] : []),
          ...(args.autorId ? [{ autorId: args.autorId }] : []),
        ],
      });

      if (pendientes.length > 0) {
        throw new GraphQLError(
          `Tienes ${pendientes.length} entrega(s) pendiente(s) por confirmar con QR o PIN ("${pendientes[0].titulo}"). Confirma la entrega antes de publicar otro artículo.`,
          { extensions: { code: 'FORBIDDEN' } }
        );
      }

      return await Producto.create({
        titulo: args.titulo,
        descripcion: args.descripcion || '',
        categoria: args.categoria,
        tipo: args.tipo,
        autor: args.autor,
        autorId: args.autorId || '',
        autorNombre: args.autorNombre || args.autor,
        autorMatricula: args.autorMatricula || '',
        autorCorreo: args.autorCorreo || '',
        autorTelefono: args.autorTelefono || '',
        estado: 'Disponible',
        imagenUrl: args.imagenUrl || '',
      });
    },

    apartarProducto: async (_parent, { productoId, matriculaUsuario, nombreUsuario }) => {
      if (!mongoose.Types.ObjectId.isValid(productoId)) {
        throw new GraphQLError('ID de producto inválido.', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }

      const prod = await Producto.findById(productoId);
      if (!prod) {
        throw new GraphQLError('Artículo no encontrado.', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }

      if ((prod.estado || '').toLowerCase() !== 'disponible') {
        throw new GraphQLError('Este artículo ya no está disponible para apartar.', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }

      if (prod.autorMatricula && prod.autorMatricula === matriculaUsuario) {
        throw new GraphQLError('No puedes apartar tu propio artículo.', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }

      const pin = Math.floor(1000 + Math.random() * 9000).toString();
      const qrPayload = `AGORA-ENTREGA | ID: ${prod._id.toString()} | PIN: ${pin} | COMPRADOR: ${matriculaUsuario}`;

      prod.estado = 'Apartado';
      prod.apartadoPor = matriculaUsuario;
      prod.apartadoPorNombre = nombreUsuario;
      prod.pinEntrega = pin;
      prod.qrPayloadEntrega = qrPayload;
      await prod.save();

      return prod;
    },

    confirmarEntregaQR: async (_parent, { productoId, codigoIngresado }) => {
      if (!mongoose.Types.ObjectId.isValid(productoId)) {
        throw new GraphQLError('ID de producto inválido.', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }

      const prod = await Producto.findById(productoId);
      if (!prod) {
        throw new GraphQLError('Artículo no encontrado.', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }

      const limpio = (codigoIngresado || '').trim();
      const coincidePin = limpio === prod.pinEntrega;
      const coincideQr =
        limpio === prod.qrPayloadEntrega ||
        (prod.pinEntrega && limpio.includes(`PIN: ${prod.pinEntrega}`));

      if (!coincidePin && !coincideQr) {
        throw new GraphQLError(
          'Código QR o PIN incorrecto. Verifica el código en el teléfono del comprador.',
          { extensions: { code: 'BAD_USER_INPUT' } }
        );
      }

      prod.estado = 'Entregado';
      await prod.save();

      try {
        await EvidenciaQR.create({
          folio: `ENT-${prod._id.toString().slice(-5).toUpperCase()}-${prod.pinEntrega}`,
          tipo_evidencia: 'ENTREGA_CONFIRMADA',
          id_transaccion: prod._id.toString(),
          id_usuario: prod.apartadoPor || 'COMPRADOR',
        });
      } catch {
        // Ignorar si falla registro secundario
      }

      return prod;
    },

    cambiarEstadoProducto: async (_parent, { productoId, estado }) => {
      if (!mongoose.Types.ObjectId.isValid(productoId)) {
        throw new GraphQLError('ID de producto inválido.', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }

      const updateData = { estado };
      if (estado.toLowerCase() === 'disponible') {
        updateData.apartadoPor = '';
        updateData.apartadoPorNombre = '';
        updateData.pinEntrega = '';
        updateData.qrPayloadEntrega = '';
      }

      const actualizado = await Producto.findByIdAndUpdate(
        productoId,
        updateData,
        { new: true }
      );
      if (!actualizado) {
        throw new GraphQLError('No se encontró la publicación.', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }
      return actualizado;
    },

    eliminarProducto: async (_parent, { productoId }, context) => {
      await requireAdmin(context);
      if (!mongoose.Types.ObjectId.isValid(productoId)) {
        throw new GraphQLError('ID de producto inválido.', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }
      const eliminado = await Producto.findByIdAndDelete(productoId);
      return Boolean(eliminado);
    },

    crearEvidenciaQR: async (_parent, args) => {
      return await EvidenciaQR.create(args);
    },

    crearCalificacion: async (_parent, args) => {
      return await Calificacion.create(args);
    },

    enviarMensaje: async (_parent, args) => {
      return await Mensaje.create({
        id_remitente: args.id_remitente,
        id_destinatario: args.id_destinatario,
        id_publicacion: args.id_publicacion || 'GENERAL',
        contenido: args.contenido,
      });
    },
  },
};