import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthenticatedUser, CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CreateEnquiryDto } from './dto/create-enquiry.dto';
import { QueryEnquiriesDto } from './dto/query-enquiries.dto';
import { UpdateEnquiryStatusDto } from './dto/update-enquiry-status.dto';
import { EnquiriesService } from './enquiries.service';

@ApiTags('Enquiries')
@ApiBearerAuth()
@Controller('enquiries')
@UseGuards(JwtAuthGuard, RolesGuard)
export class EnquiriesController {
  constructor(private readonly enquiriesService: EnquiriesService) {}

  @Post()
  @Roles(Role.TUTOR)
  @ApiOperation({ summary: 'Submit an enquiry for an Active tuition (TUTOR)' })
  create(@Body() dto: CreateEnquiryDto, @CurrentUser() user: AuthenticatedUser) {
    return this.enquiriesService.create(dto, user.userId);
  }

  @Get('my-enquiries')
  @Roles(Role.TUTOR)
  @ApiOperation({ summary: 'View logged-in tutor enquiries (TUTOR)' })
  findMyEnquiries(@CurrentUser() user: AuthenticatedUser, @Query() query: QueryEnquiriesDto) {
    return this.enquiriesService.findMyEnquiries(user.userId, query);
  }

  @Get()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'List all enquiries with filters (ADMIN)' })
  findAll(@Query() query: QueryEnquiriesDto) {
    return this.enquiriesService.findAll(query);
  }

  @Patch(':id/status')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update enquiry status: Open / Resolved / Closed (ADMIN)' })
  updateStatus(@Param('id') id: string, @Body() dto: UpdateEnquiryStatusDto) {
    return this.enquiriesService.updateStatus(id, dto);
  }
}
