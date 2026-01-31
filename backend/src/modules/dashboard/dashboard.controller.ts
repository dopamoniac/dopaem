import {
  Controller,
  Get,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '@shared/guards/jwt-auth.guard';
import { RolesGuard } from '@shared/guards/roles.guard';
import { Roles } from '@shared/decorators/roles.decorator';
import { CurrentUser } from '@shared/decorators/current-user.decorator';
import { CurrentCompany } from '@shared/decorators/company.decorator';
import { UserRole } from '@modules/users/enums/user-role.enum';

@ApiTags('Dashboard')
@Controller('dashboard')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('JWT-auth')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get()
  @Roles(UserRole.SUPER_ADMIN, UserRole.COMPANY_ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Get executive dashboard data' })
  @ApiResponse({ status: 200, description: 'Dashboard data retrieved' })
  async getDashboard(@CurrentCompany('id') companyId: string) {
    return this.dashboardService.getExecutiveDashboard(companyId);
  }

  @Get('projects')
  @Roles(UserRole.SUPER_ADMIN, UserRole.COMPANY_ADMIN, UserRole.MANAGER, UserRole.MEMBER)
  @ApiOperation({ summary: 'Get project dashboard' })
  @ApiResponse({ status: 200, description: 'Project dashboard retrieved' })
  async getProjectDashboard(@CurrentCompany('id') companyId: string) {
    return this.dashboardService.getProjectDashboard(companyId);
  }

  @Get('team')
  @Roles(UserRole.SUPER_ADMIN, UserRole.COMPANY_ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Get team dashboard' })
  @ApiResponse({ status: 200, description: 'Team dashboard retrieved' })
  async getTeamDashboard(@CurrentCompany('id') companyId: string) {
    return this.dashboardService.getTeamDashboard(companyId);
  }

  @Get('finance')
  @Roles(UserRole.SUPER_ADMIN, UserRole.COMPANY_ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Get finance dashboard' })
  @ApiResponse({ status: 200, description: 'Finance dashboard retrieved' })
  async getFinanceDashboard(@CurrentCompany('id') companyId: string) {
    return this.dashboardService.getFinanceDashboard(companyId);
  }

  @Get('my-tasks')
  @Roles(UserRole.SUPER_ADMIN, UserRole.COMPANY_ADMIN, UserRole.MANAGER, UserRole.MEMBER)
  @ApiOperation({ summary: 'Get my tasks dashboard' })
  @ApiResponse({ status: 200, description: 'My tasks retrieved' })
  async getMyTasks(
    @CurrentUser('id') userId: string,
    @CurrentCompany('id') companyId: string,
  ) {
    return this.dashboardService.getMyTasks(userId, companyId);
  }
}
