import { BadRequestException, ConflictException } from '@nestjs/common';
import { Types } from 'mongoose';
import { TuitionStatus } from '../../common/enums';
import { ApplicationsService } from './applications.service';

describe('ApplicationsService', () => {
  const validTuitionId = new Types.ObjectId().toString();
  const validTutorId = new Types.ObjectId().toString();

  it('rejects applications to Draft or Closed tuitions', async () => {
    const tuitionsMock = {
      findByIdInternal: jest.fn().mockResolvedValue({
        _id: new Types.ObjectId(validTuitionId),
        status: TuitionStatus.DRAFT,
      }),
    };
    const appModelMock = { findOne: jest.fn(), create: jest.fn() };
    const service = new ApplicationsService(appModelMock as any, tuitionsMock as any);

    await expect(
      service.create({ tuitionId: validTuitionId, message: 'Interested' }, validTutorId),
    ).rejects.toThrow(BadRequestException);
    expect(appModelMock.create).not.toHaveBeenCalled();
  });

  it('rejects duplicate applications by the same tutor', async () => {
    const tuitionsMock = {
      findByIdInternal: jest.fn().mockResolvedValue({
        _id: new Types.ObjectId(validTuitionId),
        status: TuitionStatus.ACTIVE,
      }),
    };
    const appModelMock = {
      findOne: jest.fn().mockReturnValue({ lean: jest.fn().mockResolvedValue({ _id: 'existing' }) }),
      create: jest.fn(),
    };
    const service = new ApplicationsService(appModelMock as any, tuitionsMock as any);

    await expect(
      service.create({ tuitionId: validTuitionId, message: 'Applying again' }, validTutorId),
    ).rejects.toThrow(ConflictException);
    expect(appModelMock.create).not.toHaveBeenCalled();
  });
});
