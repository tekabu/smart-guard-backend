import mongoose, { Document, Schema } from 'mongoose';

export interface IRoom extends Document {
  room_number: string;
  device_id: string;
  last_opened_at?: Date;
  created_at: Date;
  updated_at: Date;
}

const roomSchema = new Schema<IRoom>({
  room_number: {
    type: String,
    required: true,
    unique: true,
    index: true,
    trim: true
  },
  device_id: {
    type: String,
    required: true,
    index: true,
    trim: true
  },
  last_opened_at: {
    type: Date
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
  collection: 'rooms',
  versionKey: false
});

roomSchema.pre('save', async function() {
  this.updated_at = new Date();
});

roomSchema.pre(['updateOne', 'updateMany', 'findOneAndUpdate'], async function() {
  this.set({ updated_at: new Date() });
});

export const Room = mongoose.model<IRoom>('Room', roomSchema);