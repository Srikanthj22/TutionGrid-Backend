import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { EnquiryStatus, TuitionStatus } from '../../common/enums';
import { TuitionsService } from '../tuitions/tuitions.service';
import { CreateEnquiryDto } from './dto/create-enquiry.dto';
import { QueryEnquiriesDto } from './dto/query-enquiries.dto';
import { UpdateEnquiryStatusDto } from './dto/update-enquiry-status.dto';
import { Enquiry, EnquiryDocument } from './schemas/enquiry.schema';

@Injectable()
export class EnquiriesService {
  constructor(
    @InjectModel(Enquiry.name)
    private readonly enquiryModel: Model<EnquiryDocument>,
    private readonly tuitionsService: TuitionsService,
  ) {}

  async create(dto: CreateEnquiryDto, userId: string) {
    const tuition = await this.tuitionsService.findByIdInternal(dto.tuitionId);
    if (tuition.status !== TuitionStatus.ACTIVE) {
      throw new BadRequestException('Enquiries can only be submitted for Active tuition listings.');
    }

    const created = await this.enquiryModel.create({
      tuitionId: new Types.ObjectId(dto.tuitionId),
      userId: new Types.ObjectId(userId),
      message: dto.message.trim(),
      status: EnquiryStatus.OPEN,
    });

    const enquiry = await this.enquiryModel
      .findById(created._id)
      .populate('tuitionId', 'title subjects classLevel status')
      .populate('userId', 'name email role')
      .lean();

    return {
      message: 'Enquiry submitted successfully.',
      enquiry,
    };
  }

  async findMyEnquiries(userId: string, queryDto: QueryEnquiriesDto = {}) {
    const page = Math.max(1, Number(queryDto.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(queryDto.limit) || 20));
    const filter: Record<string, any> = { userId: new Types.ObjectId(userId) };

    if (queryDto.status) {
      filter.status = queryDto.status;
    }

    const [items, total] = await Promise.all([
      this.enquiryModel
        .find(filter)
        .populate('tuitionId', 'title subjects classLevel status')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      this.enquiryModel.countDocuments(filter),
    ]);

    return { items, total, page, limit };
  }

  async findAll(queryDto: QueryEnquiriesDto = {}) {
    const page = Math.max(1, Number(queryDto.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(queryDto.limit) || 20));
    const filter: Record<string, any> = {};

    if (queryDto.status) {
      filter.status = queryDto.status;
    }
    if (queryDto.tuitionId) {
      filter.tuitionId = new Types.ObjectId(queryDto.tuitionId);
    }

    const [items, total] = await Promise.all([
      this.enquiryModel
        .find(filter)
        .populate('tuitionId', 'title subjects classLevel status')
        .populate('userId', 'name email role')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      this.enquiryModel.countDocuments(filter),
    ]);

    return { items, total, page, limit };
  }

  async updateStatus(id: string, dto: UpdateEnquiryStatusDto) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid enquiry ID.');
    }

    const updated = await this.enquiryModel
      .findByIdAndUpdate(id, { $set: { status: dto.status } }, { new: true, runValidators: true })
      .populate('tuitionId', 'title subjects classLevel status')
      .populate('userId', 'name email role')
      .lean();

    if (!updated) {
      throw new NotFoundException('Enquiry not found.');
    }

    return {
      message: `Enquiry status updated to ${dto.status}.`,
      enquiry: updated,
    };
  }

  async countByStatus(status?: EnquiryStatus): Promise<number> {
    return this.enquiryModel.countDocuments(status ? { status } : {});
  }
}
