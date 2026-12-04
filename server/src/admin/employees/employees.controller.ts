import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { Roles } from '../../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../auth/guards/roles.guard.js';
import { AdminEmployeesService } from './employees.service.js';

@Controller('admin/employees')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class AdminEmployeesController {
  constructor(private readonly employeesService: AdminEmployeesService) {}

  @Get()
  findAll(
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const parsedPage = Number.parseInt(page ?? '1', 10);
    const parsedLimit = Number.parseInt(limit ?? '10', 10);

    return this.employeesService.findAll({
      search,
      page: Number.isFinite(parsedPage) && parsedPage >= 1 ? parsedPage : 1,
      limit:
        Number.isFinite(parsedLimit) && parsedLimit >= 1
          ? Math.min(parsedLimit, 100)
          : 10,
    });
  }
}
