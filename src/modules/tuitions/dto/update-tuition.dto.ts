import {
  ArrayNotEmpty,
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { TeachingMode, TuitionStatus } from '../../../common/enums';

export class UpdateTuitionDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  title?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  description?: string;

  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  subjects?: string[];

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  classLevel?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  location?: string;

  @IsOptional()
  @IsEnum(TeachingMode)
  teachingMode?: TeachingMode;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  expectedFee?: string;

  @IsOptional()
  @IsEnum(TuitionStatus)
  status?: TuitionStatus;
}
