import { IsEnum, IsMongoId, IsOptional } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { EnquiryStatus } from '../../../common/enums';

export class QueryEnquiriesDto extends PaginationQueryDto {
  @IsOptional()
  @IsEnum(EnquiryStatus)
  status?: EnquiryStatus;

  @IsOptional()
  @IsMongoId()
  tuitionId?: string;
}
