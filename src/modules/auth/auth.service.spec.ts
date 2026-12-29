import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { Types } from 'mongoose';
import { Role } from '../../common/enums';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  const createService = (usersServiceMock: any) => {
    const jwtMock = { sign: jest.fn().mockReturnValue('mock-jwt-token') };
    return new AuthService(usersServiceMock, jwtMock as any);
  };

  it('always assigns Role.TUTOR on public registration and hashes the password', async () => {
    const createdId = new Types.ObjectId();
    const usersMock = {
      create: jest.fn().mockImplementation(async (payload) => {
        expect(payload.role).toBe(Role.TUTOR);
        expect(payload.passwordHash).not.toBe('StrongPass123!');
        const matches = await bcrypt.compare('StrongPass123!', payload.passwordHash);
        expect(matches).toBe(true);
        return {
          _id: createdId,
          name: payload.name,
          email: payload.email,
          role: payload.role,
          isActive: true,
          createdAt: new Date(),
        };
      }),
    };

    const service = createService(usersMock);
    const result = await service.register({
      name: 'Priya Verma',
      email: 'priya@example.com',
      password: 'StrongPass123!',
    });

    expect(result.accessToken).toBe('mock-jwt-token');
    expect(result.user.role).toBe(Role.TUTOR);
  });

  it('rejects login when password is incorrect', async () => {
    const passwordHash = await bcrypt.hash('CorrectPass123', 10);
    const usersMock = {
      findByEmailWithPassword: jest.fn().mockResolvedValue({
        _id: new Types.ObjectId(),
        name: 'Priya Verma',
        email: 'priya@example.com',
        password: passwordHash,
        role: Role.TUTOR,
        isActive: true,
      }),
    };

    const service = createService(usersMock);
    await expect(
      service.login({ email: 'priya@example.com', password: 'WrongPassword!' }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('rejects login for deactivated accounts', async () => {
    const passwordHash = await bcrypt.hash('CorrectPass123', 10);
    const usersMock = {
      findByEmailWithPassword: jest.fn().mockResolvedValue({
        _id: new Types.ObjectId(),
        name: 'Priya Verma',
        email: 'priya@example.com',
        password: passwordHash,
        role: Role.TUTOR,
        isActive: false,
      }),
    };

    const service = createService(usersMock);
    await expect(
      service.login({ email: 'priya@example.com', password: 'CorrectPass123' }),
    ).rejects.toThrow(UnauthorizedException);
  });
});
