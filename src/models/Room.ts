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
  collection: 'rooms'
});

roomSchema.pre('save', function(next) {
  this.updated_at = new Date();
  next();
});

roomSchema.pre(['updateOne', 'updateMany', 'findOneAndUpdate'], function(next) {
  this.set({ updated_at: new Date() });
  next();
});

export const Room = mongoose.model<IRoom>('Room', roomSchema);