import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
  role: 'student' | 'faculty';
  card_id: string;
  name: string;
  email?: string;
  active: boolean;
  created_at: Date;
  updated_at: Date;
  last_access?: Date;

  // Student fields
  student_id?: string;
  course?: string;
  year_level?: string;
  fingerprints?: {
    [key: string]: boolean;
  };
  access_count?: number;
  attendance_rate?: number;

  // Faculty fields
  department?: string;
  faculty_id?: string;
  clearance?: boolean;

  // Password field (used by both students and faculty)
  password?: string;

  comparePassword(candidatePassword: string): Promise<boolean>;
}

const userSchema = new Schema<IUser>({
  role: { 
    type: String, 
    required: true, 
    enum: ['student', 'faculty'],
    index: true
  },
  card_id: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  name: { 
    type: String, 
    required: true,
    trim: true
  },
  email: { 
    type: String, 
    sparse: true, 
    unique: true,
    lowercase: true,
    trim: true
  },
  active: { 
    type: Boolean, 
    required: true, 
    default: true,
    index: true
  },
  created_at: {
    type: Date,
    required: true,
    default: Date.now
  },
  updated_at: {
    type: Date,
    required: true,
    default: Date.now
  },
  last_access: {
    type: Date
  },

  // Student fields
  student_id: {
    type: String,
    sparse: true,
    unique: true
  },
  course: { 
    type: String,
    trim: true
  },
  year_level: { 
    type: String,
    trim: true
  },
  fingerprints: { 
    type: Map,
    of: Boolean,
    default: new Map(),
    validate: {
      validator: function(v: Map<string, boolean>) {
        // Validate fingerprint IDs are strings and values are booleans
        for (const [key, value] of v.entries()) {
          if (typeof key !== 'string' || !/^[a-zA-Z0-9_]+$/.test(key)) {
            return false;
          }
          if (typeof value !== 'boolean') {
            return false;
          }
        }
        return true;
      },
      message: 'Invalid fingerprint data format'
    }
  },
  access_count: { 
    type: Number, 
    default: 0 
  },
  attendance_rate: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },

  // Password field (used by both students and faculty)
  password: { 
    type: String,
    required: function(this: IUser) {
      return this.role === 'student' || this.role === 'faculty';
    }
  },
  department: { 
    type: String,
    required: function(this: IUser) {
      return this.role === 'faculty';
    },
    trim: true
  },
  faculty_id: { 
    type: String, 
    sparse: true, 
    unique: true,
    index: true
  },
  clearance: { 
    type: Boolean,
    default: false
  }
}, {
  timestamps: false,
  collection: 'users'
});

userSchema.pre('save', async function(next) {
  // Update updated_at timestamp
  this.updated_at = new Date();

  // Hash password for both students and faculty
  if (this.isModified('password') && this.password) {
    try {
      const salt = await bcrypt.genSalt(12);
      this.password = await bcrypt.hash(this.password, salt);
    } catch (error) {
      return next(error as Error);
    }
  }

  next();
});

userSchema.pre(['updateOne', 'updateMany', 'findOneAndUpdate'], function(next) {
  this.set({ updated_at: new Date() });
  next();
});

userSchema.methods.comparePassword = async function(candidatePassword: string): Promise<boolean> {
  if (!this.password) {
    throw new Error('Password field is missing');
  }
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.index({ updated_at: 1 });

export const User = mongoose.model<IUser>('User', userSchema);