import mongoose, { Document, Schema } from 'mongoose';

export interface ISchedule extends Document {
  _id: string;
  subject_id: string;
  faculty_id: string;
  room_id: string;
  day: string;
  start_time: string;
  end_time: string;
  created_at: Date;
  updated_at: Date;
}

const ScheduleSchema: Schema = new Schema(
  {
    subject_id: {
      type: String,
      required: true,
      trim: true,
    },
    faculty_id: {
      type: String,
      required: true,
      trim: true,
    },
    room_id: {
      type: String,
      required: true,
      trim: true,
    },
    day: {
      type: String,
      required: true,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      trim: true,
    },
    start_time: {
      type: String,
      required: true,
      trim: true,
    },
    end_time: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

export const Schedule = mongoose.model<ISchedule>('Schedule', ScheduleSchema);