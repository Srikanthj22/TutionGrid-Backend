import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TuitionsModule } from '../tuitions/tuitions.module';
import { EnquiriesController } from './enquiries.controller';
import { EnquiriesService } from './enquiries.service';
import { Enquiry, EnquirySchema } from './schemas/enquiry.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Enquiry.name, schema: EnquirySchema }]),
    TuitionsModule,
  ],
  controllers: [EnquiriesController],
  providers: [EnquiriesService],
  exports: [EnquiriesService, MongooseModule],
})
export class EnquiriesModule {}
