import { IsEnum, IsNotEmpty } from 'class-validator';
import { EnquiryStatus } from '../../../common/enums';

export class UpdateEnquiryStatusDto {
  @IsEnum(EnquiryStatus)
  @IsNotEmpty()
  status: EnquiryStatus;
}
