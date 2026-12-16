import mongoose from 'mongoose';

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

export const User = mongoose.models.User || mongoose.model('User', userSchema);