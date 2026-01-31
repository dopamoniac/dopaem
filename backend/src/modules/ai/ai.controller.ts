import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Query,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { AiService } from './ai.service';
import { JwtAuthGuard } from '@shared/guards/jwt-auth.guard';
import { RolesGuard } from '@shared/guards/roles.guard';
import { Roles } from '@shared/decorators/roles.decorator';
import { CurrentUser } from '@shared/decorators/current-user.decorator';
import { CurrentCompany } from '@shared/decorators/company.decorator';
import { UserRole } from '@modules/users/enums/user-role.enum';

class NaturalLanguageQueryDto {
  query: string;
}

@ApiTags('AI Brain')
@Controller('ai')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('JWT-auth')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('query')
  @Roles(UserRole.SUPER_ADMIN, UserRole.COMPANY_ADMIN, UserRole.MANAGER, UserRole.MEMBER)
  @ApiOperation({ summary: 'Process natural language query' })
  @ApiResponse({ status: 200, description: 'Query processed successfully' })
  async processQuery(
    @Body() queryDto: NaturalLanguageQueryDto,
    @CurrentCompany('id') companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.aiService.processNaturalLanguageQuery(
      queryDto.query,
      companyId,
      userId,
    );
  }

  @Get('projects/:projectId/analyze')
  @Roles(UserRole.SUPER_ADMIN, UserRole.COMPANY_ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Analyze project health and risks' })
  @ApiParam({ name: 'projectId', description: 'Project ID' })
  @ApiResponse({ status: 200, description: 'Project analysis completed' })
  async analyzeProject(
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @CurrentCompany('id') companyId: string,
  ) {
    return this.aiService.analyzeProject(projectId, companyId);
  }

  @Get('team/analyze')
  @Roles(UserRole.SUPER_ADMIN, UserRole.COMPANY_ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Analyze team performance and workload' })
  @ApiResponse({ status: 200, description: 'Team analysis completed' })
  async analyzeTeam(@CurrentCompany('id') companyId: string) {
    return this.aiService.analyzeTeam(companyId);
  }

  @Get('revenue/predict')
  @Roles(UserRole.SUPER_ADMIN, UserRole.COMPANY_ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Predict future revenue' })
  @ApiResponse({ status: 200, description: 'Revenue prediction completed' })
  async predictRevenue(
    @CurrentCompany('id') companyId: string,
    @Query('months') months?: number,
  ) {
    return this.aiService.predictRevenue(companyId, months || 3);
  }

  @Get('summary/daily')
  @Roles(UserRole.SUPER_ADMIN, UserRole.COMPANY_ADMIN, UserRole.MANAGER, UserRole.MEMBER)
  @ApiOperation({ summary: 'Generate daily summary' })
  @ApiResponse({ status: 200, description: 'Daily summary generated' })
  async getDailySummary(@CurrentCompany('id') companyId: string) {
    const summary = await this.aiService.generateDailySummary(companyId);
    return { summary };
  }

  @Get('tasks/:taskId/suggest-assignee')
  @Roles(UserRole.SUPER_ADMIN, UserRole.COMPANY_ADMIN, UserRole.MANAGER, UserRole.TEAM_LEAD)
  @ApiOperation({ summary: 'Suggest best assignee for a task' })
  @ApiParam({ name: 'taskId', description: 'Task ID' })
  @ApiResponse({ status: 200, description: 'Assignee suggestions generated' })
  async suggestAssignee(
    @Param('taskId', ParseUUIDPipe) taskId: string,
    @CurrentCompany('id') companyId: string,
  ) {
    return this.aiService.suggestTaskAssignment(taskId, companyId);
  }
}
