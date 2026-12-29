import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { QueryApplicationsDto } from '../applications/dto/query-applications.dto';
import { QueryTutorsDto } from '../tutors/dto/query-tutors.dto';
import { AdminService } from './admin.service';
import { QueryUsersDto } from './dto/query-users.dto';

@ApiTags('Admin')
@ApiBearerAuth()
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get dashboard statistics and recent activity (ADMIN)' })
  getDashboard() {
    return this.adminService.getDashboardStats();
  }

  @Get('users')
  @ApiOperation({ summary: 'List all registered users (ADMIN)' })
  getUsers(@Query() query: QueryUsersDto) {
    return this.adminService.getUsers(query);
  }

  @Get('tutors')
  @ApiOperation({ summary: 'List all tutor profiles (ADMIN)' })
  getTutors(@Query() query: QueryTutorsDto) {
    return this.adminService.getTutors(query);
  }

  @Get('applications')
  @ApiOperation({ summary: 'List all tuition applications (ADMIN)' })
  getApplications(@Query() query: QueryApplicationsDto) {
    return this.adminService.getApplications(query);
  }
}
