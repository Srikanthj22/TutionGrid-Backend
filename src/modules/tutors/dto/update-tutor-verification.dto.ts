import { IsEnum, IsNotEmpty } from 'class-validator';
import { VerificationStatus } from '../../../common/enums';

export class UpdateTutorVerificationDto {
  @IsEnum(VerificationStatus)
  @IsNotEmpty()
  verificationStatus: VerificationStatus;
}
