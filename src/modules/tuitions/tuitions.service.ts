import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { AuthenticatedUser } from '../../common/decorators/current-user.decorator';
import { Role, TuitionStatus } from '../../common/enums';
import { CreateTuitionDto } from './dto/create-tuition.dto';
import { QueryTuitionsDto } from './dto/query-tuitions.dto';
import { UpdateTuitionStatusDto } from './dto/update-tuition-status.dto';
import { UpdateTuitionDto } from './dto/update-tuition.dto';
import { Tuition, TuitionDocument } from './schemas/tuition.schema';

@Injectable()
export class TuitionsService {
  constructor(
    @InjectModel(Tuition.name)
    private readonly tuitionModel: Model<TuitionDocument>,
  ) {}

  async findAll(queryDto: QueryTuitionsDto, requester: AuthenticatedUser) {
    const page = Math.max(1, Number(queryDto.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(queryDto.limit) || 20));
    const filter: Record<string, any> = {};

    // Tutors can only view Active tuition listings
    if (requester.role === Role.ADMIN) {
      if (queryDto.status) {
        filter.status = queryDto.status;
      }
    } else {
      filter.status = TuitionStatus.ACTIVE;
    }

    if (queryDto.subject?.trim()) {
      filter.subjects = new RegExp(this.escapeRegex(queryDto.subject.trim()), 'i');
    }
    if (queryDto.classLevel?.trim()) {
      filter.classLevel = new RegExp(this.escapeRegex(queryDto.classLevel.trim()), 'i');
    }
    if (queryDto.location?.trim()) {
      filter.location = new RegExp(this.escapeRegex(queryDto.location.trim()), 'i');
    }
    if (queryDto.teachingMode) {
      filter.teachingMode = queryDto.teachingMode;
    }
    if (queryDto.search?.trim()) {
      const regex = new RegExp(this.escapeRegex(queryDto.search.trim()), 'i');
      filter.$or = [
        { title: regex },
        { description: regex },
        { subjects: regex },
        { classLevel: regex },
        { location: regex },
      ];
    }

    const [items, total] = await Promise.all([
      this.tuitionModel
        .find(filter)
        .populate('postedBy', 'name email role')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      this.tuitionModel.countDocuments(filter),
    ]);

    return { items, total, page, limit };
  }

  async findById(id: string, requester: AuthenticatedUser) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid tuition ID.');
    }

    const tuition = await this.tuitionModel
      .findById(id)
      .populate('postedBy', 'name email role')
      .lean();

    if (!tuition) {
      throw new NotFoundException('Tuition listing not found.');
    }

    if (requester.role !== Role.ADMIN && tuition.status !== TuitionStatus.ACTIVE) {
      throw new NotFoundException('Tuition listing not found.');
    }

    return tuition;
  }

  async findByIdInternal(id: string): Promise<TuitionDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid tuition ID.');
    }

    const tuition = await this.tuitionModel.findById(id).exec();
    if (!tuition) {
      throw new NotFoundException('Tuition listing not found.');
    }
    return tuition;
  }

  async create(dto: CreateTuitionDto, adminUserId: string) {
    const cleanedSubjects = dto.subjects.map((s) => s.trim()).filter(Boolean);

    const created = await this.tuitionModel.create({
      title: dto.title.trim(),
      description: dto.description.trim(),
      subjects: cleanedSubjects,
      classLevel: dto.classLevel.trim(),
      location: dto.location.trim(),
      teachingMode: dto.teachingMode,
      expectedFee: dto.expectedFee.trim(),
      postedBy: new Types.ObjectId(adminUserId),
      status: dto.status ?? TuitionStatus.DRAFT,
    });

    const tuition = await this.tuitionModel
      .findById(created._id)
      .populate('postedBy', 'name email role')
      .lean();

    return {
      message: 'Tuition listing created successfully.',
      tuition,
    };
  }

  async update(id: string, dto: UpdateTuitionDto) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid tuition ID.');
    }

    const updateFields: Record<string, any> = {};
    if (dto.title !== undefined) updateFields.title = dto.title.trim();
    if (dto.description !== undefined) updateFields.description = dto.description.trim();
    if (dto.subjects !== undefined) {
      updateFields.subjects = dto.subjects.map((s) => s.trim()).filter(Boolean);
    }
    if (dto.classLevel !== undefined) updateFields.classLevel = dto.classLevel.trim();
    if (dto.location !== undefined) updateFields.location = dto.location.trim();
    if (dto.teachingMode !== undefined) updateFields.teachingMode = dto.teachingMode;
    if (dto.expectedFee !== undefined) updateFields.expectedFee = dto.expectedFee.trim();
    if (dto.status !== undefined) updateFields.status = dto.status;

    const updated = await this.tuitionModel
      .findByIdAndUpdate(id, { $set: updateFields }, { new: true, runValidators: true })
      .populate('postedBy', 'name email role')
      .lean();

    if (!updated) {
      throw new NotFoundException('Tuition listing not found.');
    }

    return {
      message: 'Tuition listing updated successfully.',
      tuition: updated,
    };
  }

  async updateStatus(id: string, dto: UpdateTuitionStatusDto) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid tuition ID.');
    }

    const updated = await this.tuitionModel
      .findByIdAndUpdate(id, { $set: { status: dto.status } }, { new: true, runValidators: true })
      .populate('postedBy', 'name email role')
      .lean();

    if (!updated) {
      throw new NotFoundException('Tuition listing not found.');
    }

    return {
      message: `Tuition status updated to ${dto.status}.`,
      tuition: updated,
    };
  }

  async remove(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid tuition ID.');
    }

    const deleted = await this.tuitionModel.findByIdAndDelete(id).lean();
    if (!deleted) {
      throw new NotFoundException('Tuition listing not found.');
    }

    return {
      message: 'Tuition listing deleted successfully.',
      deletedId: id,
    };
  }

  async countByStatus(status?: TuitionStatus): Promise<number> {
    return this.tuitionModel.countDocuments(status ? { status } : {});
  }

  private escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
}
