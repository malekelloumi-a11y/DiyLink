import { Schema, model, Types } from 'mongoose';
import type { Role, UserStatus, Locale } from '../types';

export interface UserDoc {
  _id: Types.ObjectId;
  email: string;
  passwordHash: string;
  role: Role;
  locale: Locale;
  status: UserStatus;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<UserDoc>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['patient', 'medecin', 'admin'], required: true },
    locale: { type: String, enum: ['fr', 'ar', 'en', 'de'], default: 'fr' },
    status: {
      type: String,
      enum: ['active', 'pending', 'rejected', 'suspended'],
      default: 'active',
    },
    lastLoginAt: { type: Date },
  },
  { timestamps: true },
);

export const User = model<UserDoc>('User', userSchema);
