import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser, AuthenticatedUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { QueryTutorsDto } from './dto/query-tutors.dto';
import { UpdateTutorVerificationDto } from './dto/update-tutor-verification.dto';
import { UpsertTutorProfileDto } from './dto/upsert-tutor-profile.dto';
import { TutorsService } from './tutors.service';

@ApiTags('Tutors')
@ApiBearerAuth()
@Controller('tutors')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TutorsController {
  constructor(private readonly tutorsService: TutorsService) {}

  @Get()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'List all tutor profiles with filters and pagination (ADMIN)' })
  findAll(@Query() query: QueryTutorsDto) {
    return this.tutorsService.findAll(query);
  }

  @Get('profile')
  @Roles(Role.TUTOR)
  @ApiOperation({ summary: 'Get the logged-in tutor profile (TUTOR)' })
  getMyProfile(@CurrentUser() user: AuthenticatedUser) {
    return this.tutorsService.findMyProfile(user.userId);
  }

  @Put('profile')
  @Roles(Role.TUTOR)
  @ApiOperation({ summary: 'Create or update the logged-in tutor profile (TUTOR)' })
  upsertMyProfile(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpsertTutorProfileDto,
  ) {
    return this.tutorsService.upsertMyProfile(user.userId, dto);
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.TUTOR)
  @ApiOperation({ summary: 'Get a tutor profile by ID (ADMIN or profile owner)' })
  findOne(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.tutorsService.findById(id, user);
  }

  @Patch(':id/verification')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Verify or reject a tutor profile (ADMIN)' })
  updateVerification(
    @Param('id') id: string,
    @Body() dto: UpdateTutorVerificationDto,
  ) {
    return this.tutorsService.updateVerification(id, dto);
  }
}
