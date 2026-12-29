import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { AuthenticatedUser } from '../../common/decorators/current-user.decorator';
import { Role, VerificationStatus } from '../../common/enums';
import { QueryTutorsDto } from './dto/query-tutors.dto';
import { UpdateTutorVerificationDto } from './dto/update-tutor-verification.dto';
import { UpsertTutorProfileDto } from './dto/upsert-tutor-profile.dto';
import { TutorProfile, TutorProfileDocument } from './schemas/tutor-profile.schema';

@Injectable()
export class TutorsService {
  constructor(
    @InjectModel(TutorProfile.name)
    private readonly tutorProfileModel: Model<TutorProfileDocument>,
  ) {}

  async findAll(queryDto: QueryTutorsDto = {}) {
    const page = Math.max(1, Number(queryDto.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(queryDto.limit) || 20));
    const filter: Record<string, any> = {};

    if (queryDto.verificationStatus) {
      filter.verificationStatus = queryDto.verificationStatus;
    }
    if (queryDto.teachingMode) {
      filter.teachingMode = queryDto.teachingMode;
    }
    if (queryDto.location?.trim()) {
      filter.location = new RegExp(this.escapeRegex(queryDto.location.trim()), 'i');
    }
    if (queryDto.subject?.trim()) {
      filter.subjects = new RegExp(this.escapeRegex(queryDto.subject.trim()), 'i');
    }
    if (queryDto.search?.trim()) {
      const regex = new RegExp(this.escapeRegex(queryDto.search.trim()), 'i');
      filter.$or = [{ qualification: regex }, { location: regex }, { bio: regex }, { subjects: regex }];
    }

    const [items, total] = await Promise.all([
      this.tutorProfileModel
        .find(filter)
        .populate('userId', 'name email role isActive createdAt')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      this.tutorProfileModel.countDocuments(filter),
    ]);

    return { items, total, page, limit };
  }

  async findMyProfile(userId: string) {
    const profile = await this.tutorProfileModel
      .findOne({ userId: new Types.ObjectId(userId) })
      .populate('userId', 'name email role isActive createdAt')
      .lean();

    if (!profile) {
      throw new NotFoundException('Tutor profile not created yet. Use PUT /tutors/profile to create one.');
    }

    return profile;
  }

  async findById(id: string, requester: AuthenticatedUser) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid tutor profile ID.');
    }

    const profile = await this.tutorProfileModel
      .findById(id)
      .populate('userId', 'name email role isActive createdAt')
      .lean();

    if (!profile) {
      throw new NotFoundException('Tutor profile not found.');
    }

    // Tutors may only view their own profile; Admins can view all
    const ownerId =
      typeof profile.userId === 'object' && profile.userId !== null && '_id' in profile.userId
        ? String((profile.userId as any)._id)
        : String(profile.userId);

    if (requester.role !== Role.ADMIN && ownerId !== requester.userId) {
      throw new ForbiddenException('You can only view your own tutor profile.');
    }

    return profile;
  }

  /**
   * Creates or updates the authenticated tutor's own profile.
   * Never trusts client-supplied userId or verificationStatus.
   */
  async upsertMyProfile(userId: string, dto: UpsertTutorProfileDto) {
    const ownerObjectId = new Types.ObjectId(userId);
    const cleanedSubjects = dto.subjects.map((s) => s.trim()).filter(Boolean);

    const updateFields: Record<string, any> = {
      qualification: dto.qualification.trim(),
      subjects: cleanedSubjects,
      experience: dto.experience.trim(),
      location: dto.location.trim(),
      availability: dto.availability?.trim() ?? '',
      bio: dto.bio?.trim() ?? '',
    };

    if (dto.teachingMode) {
      updateFields.teachingMode = dto.teachingMode;
    }

    const profile = await this.tutorProfileModel
      .findOneAndUpdate(
        { userId: ownerObjectId },
        {
          $set: updateFields,
          $setOnInsert: {
            userId: ownerObjectId,
            verificationStatus: VerificationStatus.PENDING,
          },
        },
        { new: true, upsert: true, runValidators: true },
      )
      .populate('userId', 'name email role isActive createdAt')
      .lean();

    return {
      message: 'Tutor profile saved successfully.',
      profile,
    };
  }

  async updateVerification(id: string, dto: UpdateTutorVerificationDto) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid tutor profile ID.');
    }

    const updated = await this.tutorProfileModel
      .findByIdAndUpdate(
        id,
        { $set: { verificationStatus: dto.verificationStatus } },
        { new: true, runValidators: true },
      )
      .populate('userId', 'name email role isActive createdAt')
      .lean();

    if (!updated) {
      throw new NotFoundException('Tutor profile not found.');
    }

    return {
      message: `Tutor verification status updated to ${dto.verificationStatus}.`,
      profile: updated,
    };
  }

  async countByVerificationStatus(status?: VerificationStatus): Promise<number> {
    return this.tutorProfileModel.countDocuments(status ? { verificationStatus: status } : {});
  }

  private escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
}
