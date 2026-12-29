import { IsMongoId, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateApplicationDto {
  @IsMongoId()
  @IsNotEmpty()
  tuitionId: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  message?: string;
}
