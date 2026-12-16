import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    id_remitente: { type: String, required: true },
    id_destinatario: { type: String, required: true },
    id_publicacion: { type: String, default: 'PUBLICACION_1' },
    contenido: { type: String, required: true, trim: true },
    tipo: { type: String, default: 'texto' },
    leido: { type: Boolean, default: false },
    fecha_envio: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Message = mongoose.model('Message', messageSchema, 'mensajes');