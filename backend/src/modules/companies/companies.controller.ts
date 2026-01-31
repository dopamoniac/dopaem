import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { CompaniesService } from './companies.service';
import { Company, CompanyStatus, CompanyPlan } from './entities/company.entity';
import { JwtAuthGuard } from '@shared/guards/jwt-auth.guard';
import { RolesGuard } from '@shared/guards/roles.guard';
import { Roles } from '@shared/decorators/roles.decorator';
import { CurrentUser } from '@shared/decorators/current-user.decorator';
import { UserRole } from '@modules/users/enums/user-role.enum';
import { PaginationDto } from '@shared/dto/pagination.dto';
import { ApiPaginatedResponse } from '@shared/decorators/api-paginated-response.decorator';

class CreateCompanyDto {
  name: string;
  description?: string;
  website?: string;
  industry?: string;
  size?: string;
}

class UpdateCompanyDto {
  name?: string;
  description?: string;
  website?: string;
  industry?: string;
  size?: string;
  email?: string;
  phone?: string;
  address?: any;
  settings?: any;
}

class InviteMemberDto {
  userId: string;
  role: UserRole;
  department?: string;
  jobTitle?: string;
}

class UpdateMemberRoleDto {
  role: UserRole;
}

@ApiTags('Companies')
@Controller('companies')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('JWT-auth')
export class CompaniesController {
  constructor(private readonly companiesService: CompaniesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new company' })
  @ApiResponse({
    status: 201,
    description: 'Company created successfully',
    type: Company,
  })
  async create(
    @Body() createCompanyDto: CreateCompanyDto,
    @CurrentUser('id') userId: string,
  ): Promise<Company> {
    return this.companiesService.create(
      createCompanyDto.name,
      userId,
      createCompanyDto,
    );
  }

  @Get()
  @ApiOperation({ summary: 'Get all companies for current user' })
  @ApiPaginatedResponse(Company)
  async findAll(
    @Query() paginationDto: PaginationDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.companiesService.findAll(paginationDto, userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get company by ID' })
  @ApiResponse({
    status: 200,
    description: 'Company found',
    type: Company,
  })
  @ApiParam({ name: 'id', description: 'Company ID' })
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<Company> {
    return this.companiesService.findOne(id);
  }

  @Get('slug/:slug')
  @ApiOperation({ summary: 'Get company by slug' })
  @ApiResponse({
    status: 200,
    description: 'Company found',
    type: Company,
  })
  async findBySlug(@Param('slug') slug: string): Promise<Company> {
    return this.companiesService.findBySlug(slug);
  }

  @Patch(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.COMPANY_ADMIN)
  @ApiOperation({ summary: 'Update company' })
  @ApiResponse({
    status: 200,
    description: 'Company updated successfully',
    type: Company,
  })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateCompanyDto: UpdateCompanyDto,
  ): Promise<Company> {
    return this.companiesService.update(id, updateCompanyDto);
  }

  @Delete(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.COMPANY_ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete company' })
  @ApiResponse({ status: 204, description: 'Company deleted successfully' })
  async remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.companiesService.remove(id);
  }

  // Members
  @Post(':id/members')
  @Roles(UserRole.SUPER_ADMIN, UserRole.COMPANY_ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Invite member to company' })
  @ApiResponse({
    status: 201,
    description: 'Member invited successfully',
  })
  async inviteMember(
    @Param('id', ParseUUIDPipe) companyId: string,
    @Body() inviteMemberDto: InviteMemberDto,
    @CurrentUser('id') invitedBy: string,
  ) {
    return this.companiesService.addMember(
      companyId,
      inviteMemberDto.userId,
      inviteMemberDto.role,
      invitedBy,
      {
        department: inviteMemberDto.department,
        jobTitle: inviteMemberDto.jobTitle,
      },
    );
  }

  @Get(':id/members')
  @ApiOperation({ summary: 'Get company members' })
  @ApiResponse({
    status: 200,
    description: 'Members retrieved successfully',
  })
  async getMembers(@Param('id', ParseUUIDPipe) id: string) {
    return this.companiesService.getMembers(id);
  }

  @Patch(':id/members/:userId/role')
  @Roles(UserRole.SUPER_ADMIN, UserRole.COMPANY_ADMIN)
  @ApiOperation({ summary: 'Update member role' })
  async updateMemberRole(
    @Param('id', ParseUUIDPipe) companyId: string,
    @Param('userId', ParseUUIDPipe) userId: string,
    @Body() updateRoleDto: UpdateMemberRoleDto,
  ) {
    return this.companiesService.updateMemberRole(
      companyId,
      userId,
      updateRoleDto.role,
    );
  }

  @Delete(':id/members/:userId')
  @Roles(UserRole.SUPER_ADMIN, UserRole.COMPANY_ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove member from company' })
  async removeMember(
    @Param('id', ParseUUIDPipe) companyId: string,
    @Param('userId', ParseUUIDPipe) userId: string,
  ): Promise<void> {
    return this.companiesService.removeMember(companyId, userId);
  }

  @Post('invitations/:token/accept')
  @ApiOperation({ summary: 'Accept company invitation' })
  async acceptInvitation(
    @Param('token') token: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.companiesService.acceptInvitation(token, userId);
  }

  // Stats
  @Get(':id/stats')
  @ApiOperation({ summary: 'Get company statistics' })
  async getStats(@Param('id', ParseUUIDPipe) id: string) {
    return this.companiesService.getStats(id);
  }

  // Settings
  @Patch(':id/settings')
  @Roles(UserRole.SUPER_ADMIN, UserRole.COMPANY_ADMIN)
  @ApiOperation({ summary: 'Update company settings' })
  async updateSettings(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() settings: any,
  ) {
    return this.companiesService.updateSettings(id, settings);
  }
}
