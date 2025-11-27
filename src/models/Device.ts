import mongoose, { Document, Schema } from 'mongoose';

export interface IDevice extends Document {
  device_id: string;
  name: string;
  last_seen_at: Date;
  door_open_time_secs?: number;
  created_at: Date;
  updated_at: Date;
}

const deviceSchema = new Schema<IDevice>({
  device_id: {
    type: String,
    required: true,
    unique: true,
    index: true,
    trim: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  last_seen_at: {
    type: Date,
    required: true,
    default: Date.now
  },
  door_open_time_secs: {
    type: Number,
    min: 1,
    max: 300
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
  }
}, {
  timestamps: false,
  collection: 'devices',
  versionKey: false
});

deviceSchema.pre('save', async function() {
  this.updated_at = new Date();
});

deviceSchema.pre(['updateOne', 'updateMany', 'findOneAndUpdate'], async function() {
  this.set({ updated_at: new Date() });
});

export const Device = mongoose.model<IDevice>('Device', deviceSchema);