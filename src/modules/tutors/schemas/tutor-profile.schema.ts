import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { TeachingMode, VerificationStatus } from '../../../common/enums';

export type TutorProfileDocument = HydratedDocument<TutorProfile>;

@Schema({ timestamps: true })
export class TutorProfile {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, unique: true, index: true })
  userId: Types.ObjectId;

  @Prop({ required: true, trim: true })
  qualification: string;

  @Prop({ type: [String], required: true, default: [] })
  subjects: string[];

  @Prop({ required: true, trim: true })
  experience: string;

  @Prop({ type: String, enum: TeachingMode, default: TeachingMode.BOTH })
  teachingMode: TeachingMode;

  @Prop({ required: true, trim: true, index: true })
  location: string;

  @Prop({ trim: true, default: '' })
  availability: string;

  @Prop({ trim: true, default: '' })
  bio: string;

  @Prop({
    type: String,
    enum: VerificationStatus,
    default: VerificationStatus.PENDING,
    index: true,
  })
  verificationStatus: VerificationStatus;

  createdAt: Date;
  updatedAt: Date;
}

export const TutorProfileSchema = SchemaFactory.createForClass(TutorProfile);
