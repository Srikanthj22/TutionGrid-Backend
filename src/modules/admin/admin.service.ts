import { Injectable } from '@nestjs/common';
import {
  ApplicationStatus,
  EnquiryStatus,
  Role,
  TuitionStatus,
  VerificationStatus,
} from '../../common/enums';
import { ApplicationsService } from '../applications/applications.service';
import { QueryApplicationsDto } from '../applications/dto/query-applications.dto';
import { EnquiriesService } from '../enquiries/enquiries.service';
import { QueryTutorsDto } from '../tutors/dto/query-tutors.dto';
import { TutorsService } from '../tutors/tutors.service';
import { TuitionsService } from '../tuitions/tuitions.service';
import { UsersService } from '../users/users.service';
import { QueryUsersDto } from './dto/query-users.dto';

@Injectable()
export class AdminService {
  constructor(
    private readonly usersService: UsersService,
    private readonly tutorsService: TutorsService,
    private readonly tuitionsService: TuitionsService,
    private readonly applicationsService: ApplicationsService,
    private readonly enquiriesService: EnquiriesService,
  ) {}

  async getDashboardStats() {
    const [
      totalUsers,
      totalTutors,
      totalAdmins,
      pendingTutorVerifications,
      verifiedTutors,
      rejectedTutors,
      totalTuitions,
      activeTuitions,
      draftTuitions,
      closedTuitions,
      totalApplications,
      pendingApplications,
      acceptedApplications,
      rejectedApplications,
      totalEnquiries,
      openEnquiries,
      recentTuitionsRes,
      recentApplicationsRes,
      recentTutorsRes,
    ] = await Promise.all([
      this.usersService.countByRole(),
      this.usersService.countByRole(Role.TUTOR),
      this.usersService.countByRole(Role.ADMIN),
      this.tutorsService.countByVerificationStatus(VerificationStatus.PENDING),
      this.tutorsService.countByVerificationStatus(VerificationStatus.VERIFIED),
      this.tutorsService.countByVerificationStatus(VerificationStatus.REJECTED),
      this.tuitionsService.countByStatus(),
      this.tuitionsService.countByStatus(TuitionStatus.ACTIVE),
      this.tuitionsService.countByStatus(TuitionStatus.DRAFT),
      this.tuitionsService.countByStatus(TuitionStatus.CLOSED),
      this.applicationsService.countByStatus(),
      this.applicationsService.countByStatus(ApplicationStatus.PENDING),
      this.applicationsService.countByStatus(ApplicationStatus.ACCEPTED),
      this.applicationsService.countByStatus(ApplicationStatus.REJECTED),
      this.enquiriesService.countByStatus(),
      this.enquiriesService.countByStatus(EnquiryStatus.OPEN),
      this.tuitionsService.findAll({ page: 1, limit: 5 }, { userId: '', email: '', name: '', role: Role.ADMIN }),
      this.applicationsService.findAll({ page: 1, limit: 5 }),
      this.tutorsService.findAll({ page: 1, limit: 5 }),
    ]);

    return {
      stats: {
        users: {
          total: totalUsers,
          tutors: totalTutors,
          admins: totalAdmins,
        },
        tutorProfiles: {
          pending: pendingTutorVerifications,
          verified: verifiedTutors,
          rejected: rejectedTutors,
        },
        tuitions: {
          total: totalTuitions,
          active: activeTuitions,
          draft: draftTuitions,
          closed: closedTuitions,
        },
        applications: {
          total: totalApplications,
          pending: pendingApplications,
          accepted: acceptedApplications,
          rejected: rejectedApplications,
        },
        enquiries: {
          total: totalEnquiries,
          open: openEnquiries,
        },
      },
      recentTuitions: recentTuitionsRes.items,
      recentApplications: recentApplicationsRes.items,
      recentTutors: recentTutorsRes.items,
    };
  }

  getUsers(query: QueryUsersDto) {
    return this.usersService.findAll(query);
  }

  getTutors(query: QueryTutorsDto) {
    return this.tutorsService.findAll(query);
  }

  getApplications(query: QueryApplicationsDto) {
    return this.applicationsService.findAll(query);
  }
}
