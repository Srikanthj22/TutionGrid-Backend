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

export class CreateTuitionDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  title: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  description: string;

  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  subjects: string[];

  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  classLevel: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  location: string;

  @IsEnum(TeachingMode)
  @IsNotEmpty()
  teachingMode: TeachingMode;

  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  expectedFee: string;

  @IsOptional()
  @IsEnum(TuitionStatus)
  status?: TuitionStatus;
}
