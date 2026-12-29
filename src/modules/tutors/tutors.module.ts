import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TutorProfile, TutorProfileSchema } from './schemas/tutor-profile.schema';
import { TutorsController } from './tutors.controller';
import { TutorsService } from './tutors.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: TutorProfile.name, schema: TutorProfileSchema }]),
  ],
  controllers: [TutorsController],
  providers: [TutorsService],
  exports: [TutorsService, MongooseModule],
})
export class TutorsModule {}
