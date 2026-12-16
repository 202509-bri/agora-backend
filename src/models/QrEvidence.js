import mongoose from 'mongoose';

const qrEvidenceSchema = new mongoose.Schema(
  {
    folio: { type: String, required: true, unique: true },
    id_transaccion: { type: String, required: true },
    tipo_evidencia: {
      type: String,
      enum: ['pedido', 'recibido', 'confirmacion'],
      required: true,
    },
    usuario: { type: String, required: true },
    payload_qr: { type: String, required: true },
    fecha_registro: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const QrEvidence = mongoose.model('QrEvidence', qrEvidenceSchema, 'evidencias_qr');