import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthenticatedUser, CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CreateTuitionDto } from './dto/create-tuition.dto';
import { QueryTuitionsDto } from './dto/query-tuitions.dto';
import { UpdateTuitionStatusDto } from './dto/update-tuition-status.dto';
import { UpdateTuitionDto } from './dto/update-tuition.dto';
import { TuitionsService } from './tuitions.service';

@ApiTags('Tuitions')
@ApiBearerAuth()
@Controller('tuitions')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TuitionsController {
  constructor(private readonly tuitionsService: TuitionsService) {}

  @Get()
  @Roles(Role.ADMIN, Role.TUTOR)
  @ApiOperation({ summary: 'List tuitions (TUTOR sees Active only; ADMIN sees all)' })
  findAll(@Query() query: QueryTuitionsDto, @CurrentUser() user: AuthenticatedUser) {
    return this.tuitionsService.findAll(query, user);
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.TUTOR)
  @ApiOperation({ summary: 'Get tuition details by ID (TUTOR sees Active only)' })
  findOne(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.tuitionsService.findById(id, user);
  }

  @Post()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Create a new tuition listing (ADMIN)' })
  create(@Body() dto: CreateTuitionDto, @CurrentUser() user: AuthenticatedUser) {
    return this.tuitionsService.create(dto, user.userId);
  }

  @Put(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update a tuition listing (ADMIN)' })
  update(@Param('id') id: string, @Body() dto: UpdateTuitionDto) {
    return this.tuitionsService.update(id, dto);
  }

  @Patch(':id/status')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update tuition status: Draft / Active / Closed (ADMIN)' })
  updateStatus(@Param('id') id: string, @Body() dto: UpdateTuitionStatusDto) {
    return this.tuitionsService.updateStatus(id, dto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Delete a tuition listing (ADMIN)' })
  remove(@Param('id') id: string) {
    return this.tuitionsService.remove(id);
  }
}
