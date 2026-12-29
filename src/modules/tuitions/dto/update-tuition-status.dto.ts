import { IsEnum, IsNotEmpty } from 'class-validator';
import { TuitionStatus } from '../../../common/enums';

export class UpdateTuitionStatusDto {
  @IsEnum(TuitionStatus)
  @IsNotEmpty()
  status: TuitionStatus;
}
