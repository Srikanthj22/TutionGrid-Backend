import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { ApplicationStatus } from '../../../common/enums';

export type ApplicationDocument = HydratedDocument<Application>;

@Schema({ timestamps: false })
export class Application {
  @Prop({ type: Types.ObjectId, ref: 'Tuition', required: true, index: true })
  tuitionId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  tutorId: Types.ObjectId;

  @Prop({ trim: true, default: '' })
  message: string;

  @Prop({
    type: String,
    enum: ApplicationStatus,
    default: ApplicationStatus.PENDING,
    index: true,
  })
  status: ApplicationStatus;

  @Prop({ type: Date, default: () => new Date() })
  appliedAt: Date;
}

export const ApplicationSchema = SchemaFactory.createForClass(Application);
// Prevent duplicate applications by the same tutor for the same tuition
ApplicationSchema.index({ tuitionId: 1, tutorId: 1 }, { unique: true });
