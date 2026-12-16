import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    titulo: { type: String, required: true, trim: true },
    descripcion: { type: String, default: '', trim: true },
    categoria: { type: String, required: true, trim: true },
    tipo: { type: String, required: true, trim: true },
    autor: { type: String, required: true, trim: true },
    autorId: { type: String, default: '', trim: true },
    autorNombre: { type: String, default: '', trim: true },
    autorMatricula: { type: String, default: '', trim: true },
    autorCorreo: { type: String, default: '', trim: true },
    autorTelefono: { type: String, default: '', trim: true },
    estado: { type: String, default: 'Disponible' },
    apartadoPor: { type: String, default: '' },
    apartadoPorNombre: { type: String, default: '' },
    pinEntrega: { type: String, default: '' },
    qrPayloadEntrega: { type: String, default: '' },
    imagenUrl: { type: String, default: '' },
    fecha_publicacion: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Product = mongoose.model('Product', productSchema, 'productos');