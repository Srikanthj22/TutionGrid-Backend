import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateContactDto } from './dto/create-contact.dto';
import { ContactMessage, ContactMessageDocument } from './schemas/contact-message.schema';

@Injectable()
export class ContactService {
  constructor(
    @InjectModel(ContactMessage.name)
    private readonly contactModel: Model<ContactMessageDocument>,
  ) {}

  async create(dto: CreateContactDto) {
    const saved = await this.contactModel.create({
      name: dto.name.trim(),
      email: dto.email.trim().toLowerCase(),
      topic: dto.topic.trim(),
      message: dto.message.trim(),
      status: 'Open',
    });

    return {
      message: 'Your inquiry has been submitted successfully.',
      inquiry: saved,
    };
  }

  async findAll() {
    const items = await this.contactModel.find().sort({ createdAt: -1 }).limit(100).lean();
    return { items, total: items.length };
  }
}
