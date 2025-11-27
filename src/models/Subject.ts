import mongoose, { Document, Schema } from 'mongoose';

export interface ISubject extends Document {
  subject: string;
  created_at: Date;
  updated_at: Date;
}

const SubjectSchema: Schema = new Schema(
  {
    subject: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

export const Subject = mongoose.model<ISubject>('Subject', SubjectSchema);
