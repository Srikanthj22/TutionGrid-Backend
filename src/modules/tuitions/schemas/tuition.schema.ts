import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { TeachingMode, TuitionStatus } from '../../../common/enums';

export type TuitionDocument = HydratedDocument<Tuition>;

@Schema({ timestamps: true })
export class Tuition {
  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ required: true, trim: true })
  description: string;

  @Prop({ type: [String], required: true, default: [], index: true })
  subjects: string[];

  @Prop({ required: true, trim: true, index: true })
  classLevel: string;

  @Prop({ required: true, trim: true, index: true })
  location: string;

  @Prop({ type: String, enum: TeachingMode, required: true, index: true })
  teachingMode: TeachingMode;

  @Prop({ required: true, trim: true })
  expectedFee: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  postedBy: Types.ObjectId;

  @Prop({
    type: String,
    enum: TuitionStatus,
    default: TuitionStatus.DRAFT,
    index: true,
  })
  status: TuitionStatus;

  createdAt: Date;
  updatedAt: Date;
}

export const TuitionSchema = SchemaFactory.createForClass(Tuition);
TuitionSchema.index({ title: 'text', description: 'text', subjects: 'text', location: 'text' });
