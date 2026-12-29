import { IsEnum, IsOptional, IsString } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { TeachingMode, TuitionStatus } from '../../../common/enums';

export class QueryTuitionsDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  subject?: string;

  @IsOptional()
  @IsString()
  classLevel?: string;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsEnum(TeachingMode)
  teachingMode?: TeachingMode;

  @IsOptional()
  @IsEnum(TuitionStatus)
  status?: TuitionStatus;

  @IsOptional()
  @IsString()
  search?: string;
}
