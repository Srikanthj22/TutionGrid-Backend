import { IsEnum, IsMongoId, IsOptional } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { ApplicationStatus } from '../../../common/enums';

export class QueryApplicationsDto extends PaginationQueryDto {
  @IsOptional()
  @IsEnum(ApplicationStatus)
  status?: ApplicationStatus;

  @IsOptional()
  @IsMongoId()
  tuitionId?: string;

  @IsOptional()
  @IsMongoId()
  tutorId?: string;
}
