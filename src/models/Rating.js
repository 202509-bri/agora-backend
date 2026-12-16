import mongoose from 'mongoose';

const ratingSchema = new mongoose.Schema(
  {
    id_usuario_calificado: { type: String, required: true },
    id_usuario_calificador: { type: String, required: true },
    id_transaccion: { type: String, required: true },
    puntuacion: { type: Number, min: 1, max: 5, required: true },
    comentario: { type: String, default: '', trim: true },
    fecha_calificacion: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Rating = mongoose.model('Rating', ratingSchema, 'calificaciones');