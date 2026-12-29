import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { ApplicationStatus, TuitionStatus } from '../../common/enums';
import { TuitionsService } from '../tuitions/tuitions.service';
import { CreateApplicationDto } from './dto/create-application.dto';
import { QueryApplicationsDto } from './dto/query-applications.dto';
import { UpdateApplicationStatusDto } from './dto/update-application-status.dto';
import { Application, ApplicationDocument } from './schemas/application.schema';

@Injectable()
export class ApplicationsService {
  constructor(
    @InjectModel(Application.name)
    private readonly applicationModel: Model<ApplicationDocument>,
    private readonly tuitionsService: TuitionsService,
  ) {}

  async create(dto: CreateApplicationDto, tutorUserId: string) {
    const tuition = await this.tuitionsService.findByIdInternal(dto.tuitionId);
    if (tuition.status !== TuitionStatus.ACTIVE) {
      throw new BadRequestException('You can only apply to Active tuition listings.');
    }

    const tuitionObjectId = new Types.ObjectId(dto.tuitionId);
    const tutorObjectId = new Types.ObjectId(tutorUserId);

    const existing = await this.applicationModel
      .findOne({ tuitionId: tuitionObjectId, tutorId: tutorObjectId })
      .lean();
    if (existing) {
      throw new ConflictException('You have already applied for this tuition.');
    }

    let created: ApplicationDocument;
    try {
      created = await this.applicationModel.create({
        tuitionId: tuitionObjectId,
        tutorId: tutorObjectId,
        message: dto.message?.trim() ?? '',
        status: ApplicationStatus.PENDING,
        appliedAt: new Date(),
      });
    } catch (err: any) {
      if (err?.code === 11000) {
        throw new ConflictException('You have already applied for this tuition.');
      }
      throw err;
    }

    const application = await this.applicationModel
      .findById(created._id)
      .populate('tuitionId', 'title subjects classLevel location teachingMode expectedFee status')
      .populate('tutorId', 'name email role')
      .lean();

    return {
      message: 'Application submitted successfully.',
      application,
    };
  }

  async findMyApplications(tutorUserId: string, queryDto: QueryApplicationsDto = {}) {
    const page = Math.max(1, Number(queryDto.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(queryDto.limit) || 20));
    const filter: Record<string, any> = {
      tutorId: new Types.ObjectId(tutorUserId),
    };

    if (queryDto.status) {
      filter.status = queryDto.status;
    }

    const [items, total] = await Promise.all([
      this.applicationModel
        .find(filter)
        .populate('tuitionId', 'title subjects classLevel location teachingMode expectedFee status')
        .sort({ appliedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      this.applicationModel.countDocuments(filter),
    ]);

    return { items, total, page, limit };
  }

  async findAll(queryDto: QueryApplicationsDto = {}) {
    const page = Math.max(1, Number(queryDto.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(queryDto.limit) || 20));
    const filter: Record<string, any> = {};

    if (queryDto.status) {
      filter.status = queryDto.status;
    }
    if (queryDto.tuitionId) {
      filter.tuitionId = new Types.ObjectId(queryDto.tuitionId);
    }
    if (queryDto.tutorId) {
      filter.tutorId = new Types.ObjectId(queryDto.tutorId);
    }

    const [items, total] = await Promise.all([
      this.applicationModel
        .find(filter)
        .populate('tuitionId', 'title subjects classLevel location teachingMode expectedFee status')
        .populate('tutorId', 'name email role isActive')
        .sort({ appliedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      this.applicationModel.countDocuments(filter),
    ]);

    return { items, total, page, limit };
  }

  async updateStatus(id: string, dto: UpdateApplicationStatusDto) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid application ID.');
    }

    const updated = await this.applicationModel
      .findByIdAndUpdate(id, { $set: { status: dto.status } }, { new: true, runValidators: true })
      .populate('tuitionId', 'title subjects classLevel location teachingMode expectedFee status')
      .populate('tutorId', 'name email role')
      .lean();

    if (!updated) {
      throw new NotFoundException('Application not found.');
    }

    return {
      message: `Application status updated to ${dto.status}.`,
      application: updated,
    };
  }

  async countByStatus(status?: ApplicationStatus): Promise<number> {
    return this.applicationModel.countDocuments(status ? { status } : {});
  }
}
