import {
  ArrayNotEmpty,
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { TeachingMode } from '../../../common/enums';

export class UpsertTutorProfileDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  qualification: string;

  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  subjects: string[];

  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  experience: string;

  @IsOptional()
  @IsEnum(TeachingMode)
  teachingMode?: TeachingMode;

  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  location: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  availability?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  bio?: string;
}
