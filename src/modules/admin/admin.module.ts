import { Module } from '@nestjs/common';
import { ApplicationsModule } from '../applications/applications.module';
import { EnquiriesModule } from '../enquiries/enquiries.module';
import { TuitionsModule } from '../tuitions/tuitions.module';
import { TutorsModule } from '../tutors/tutors.module';
import { UsersModule } from '../users/users.module';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';

@Module({
  imports: [UsersModule, TutorsModule, TuitionsModule, ApplicationsModule, EnquiriesModule],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
