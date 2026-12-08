import mongoose, { Document, Schema } from 'mongoose';

export type UserRole = 'admin' | 'leader' | 'member';
export type AccountStatus = 'pending' | 'approved' | 'rejected' | 'suspended';

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  accountStatus: AccountStatus;
  phone?: string;
  profileImage?: string;
  skills: string[];
  experience?: string;
  specialization?: string;
  bio?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  portfolioUrl?: string;
  showOnPublicTeam: boolean;
  publicTitle?: string;
  teamOrder?: number;
  rejectionReason?: string;
  managedByLeader?: mongoose.Types.ObjectId | null;
  lastLoginAt?: Date;
  passwordChangedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['admin', 'leader', 'member'], default: 'leader', index: true },
    accountStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'suspended'],
      default: 'pending',
      index: true,
    },
    phone: { type: String, trim: true },
    profileImage: { type: String, trim: true },
    skills: { type: [String], default: [] },
    experience: { type: String, trim: true },
    specialization: { type: String, trim: true },
    bio: { type: String, trim: true, maxlength: 1500 },
    linkedinUrl: { type: String, trim: true },
    githubUrl: { type: String, trim: true },
    portfolioUrl: { type: String, trim: true },
    showOnPublicTeam: { type: Boolean, default: false },
    publicTitle: { type: String, trim: true },
    teamOrder: { type: Number, default: 0 },
    rejectionReason: { type: String, trim: true },
    managedByLeader: { type: Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    lastLoginAt: { type: Date },
    passwordChangedAt: { type: Date },
  },
  { timestamps: true }
);

userSchema.index({ name: 'text', email: 'text', specialization: 'text', skills: 'text' });

export const User = mongoose.model<IUser>('User', userSchema);
