import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { Roles } from '../../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../auth/guards/roles.guard.js';
import type { jwtUser } from '../../auth/interfaces/jwt-user.interface.js';
import { CreateEmployeeDto } from './dto/create-employee.dto.js';
import { UpdateEmployeeDto } from './dto/update-employee.dto.js';
import { AdminEmployeesService } from './employees.service.js';

@Controller('admin/employees')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class AdminEmployeesController {
  constructor(private readonly employeesService: AdminEmployeesService) {}

  @Get()
  findAll(
    @Query('search') search?: string,
    @Query('department') department?: string,
    @Query('seating') seating?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const parsedPage = Number.parseInt(page ?? '1', 10);
    const parsedLimit = Number.parseInt(limit ?? '10', 10);
    const normalizedSeating =
      seating === 'assigned' || seating === 'unassigned' ? seating : 'all';

    return this.employeesService.findAll({
      search,
      department,
      seating: normalizedSeating,
      page: Number.isFinite(parsedPage) && parsedPage >= 1 ? parsedPage : 1,
      limit:
        Number.isFinite(parsedLimit) && parsedLimit >= 1
          ? Math.min(parsedLimit, 100)
          : 10,
    });
  }

  @Get('departments')
  listDepartments() {
    return this.employeesService.listDepartments();
  }

  @Post()
  create(@Body() dto: CreateEmployeeDto) {
    return this.employeesService.create(dto);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateEmployeeDto,
    @Req() req: Request & { user: jwtUser },
  ) {
    return this.employeesService.update(id, dto, req.user.id);
  }

  @Delete(':id')
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: Request & { user: jwtUser },
  ) {
    return this.employeesService.remove(id, req.user.id);
  }
}
