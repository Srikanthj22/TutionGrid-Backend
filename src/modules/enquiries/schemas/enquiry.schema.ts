import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { EnquiryStatus } from '../../../common/enums';

export type EnquiryDocument = HydratedDocument<Enquiry>;

@Schema({ timestamps: true })
export class Enquiry {
  @Prop({ type: Types.ObjectId, ref: 'Tuition', required: true, index: true })
  tuitionId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId: Types.ObjectId;

  @Prop({ required: true, trim: true })
  message: string;

  @Prop({
    type: String,
    enum: EnquiryStatus,
    default: EnquiryStatus.OPEN,
    index: true,
  })
  status: EnquiryStatus;

  createdAt: Date;
  updatedAt: Date;
}

export const EnquirySchema = SchemaFactory.createForClass(Enquiry);
