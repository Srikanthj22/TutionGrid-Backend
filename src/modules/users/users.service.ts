import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Role } from '../../common/enums';
import { User, UserDocument } from './schemas/user.schema';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private readonly userModel: Model<UserDocument>) {}

  async create(data: {
    name: string;
    email: string;
    passwordHash: string;
    role: Role;
  }): Promise<UserDocument> {
    const normalizedEmail = data.email.trim().toLowerCase();
    const existing = await this.userModel.findOne({ email: normalizedEmail }).lean();
    if (existing) {
      throw new ConflictException('An account with this email already exists.');
    }

    const created = await this.userModel.create({
      name: data.name.trim(),
      email: normalizedEmail,
      password: data.passwordHash,
      role: data.role,
      isActive: true,
    });

    // Return user without password field
    const safeUser = await this.userModel.findById(created._id).exec();
    return safeUser!;
  }

  async findByEmailWithPassword(email: string): Promise<UserDocument | null> {
    return this.userModel
      .findOne({ email: email.trim().toLowerCase() })
      .select('+password')
      .exec();
  }

  async findById(id: string | Types.ObjectId): Promise<UserDocument | null> {
    if (!Types.ObjectId.isValid(id)) return null;
    return this.userModel.findById(id).exec();
  }

  async findByIdOrThrow(id: string | Types.ObjectId): Promise<UserDocument> {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException('User not found.');
    }
    return user;
  }

  async findAll(filter: { role?: Role; search?: string; page?: number; limit?: number } = {}) {
    const page = Math.max(1, Number(filter.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(filter.limit) || 20));
    const query: Record<string, any> = {};

    if (filter.role) {
      query.role = filter.role;
    }
    if (filter.search?.trim()) {
      const regex = new RegExp(filter.search.trim(), 'i');
      query.$or = [{ name: regex }, { email: regex }];
    }

    const [items, total] = await Promise.all([
      this.userModel
        .find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      this.userModel.countDocuments(query),
    ]);

    return { items, total, page, limit };
  }

  async countByRole(role?: Role): Promise<number> {
    return this.userModel.countDocuments(role ? { role } : {});
  }
}
