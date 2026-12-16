import mongoose from 'mongoose';

const accessLogSchema = new mongoose.Schema(
  {
    usernameOrEmail: { type: String, required: true, trim: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    action: { type: String, enum: ['LOGIN', 'REGISTER', 'TOKEN_CHECK'], default: 'LOGIN' },
    status: { type: String, enum: ['SUCCESS', 'FAILED'], required: true },
    reason: { type: String, default: '' },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const AccessLog = mongoose.model('AccessLog', accessLogSchema, 'AccessLog');

