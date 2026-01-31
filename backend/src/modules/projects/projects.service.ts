import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, LessThan, MoreThan } from 'typeorm';
import { Project, ProjectStatus, ProjectPriority } from './entities/project.entity';
import { ProjectMember, ProjectRole } from './entities/project-member.entity';
import { PaginationDto, createPaginationMeta } from '@shared/dto/pagination.dto';
import { PaginatedResponseDto } from '@shared/dto/paginated-response.dto';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
    @InjectRepository(ProjectMember)
    private readonly memberRepository: Repository<ProjectMember>,
  ) {}

  async create(
    companyId: string,
    data: Partial<Project>,
    createdBy: string,
  ): Promise<Project> {
    const project = this.projectRepository.create({
      companyId,
      ...data,
      settings: {
        enableTimeTracking: true,
        enableMilestones: true,
        enableDependencies: true,
        enableRecurringTasks: false,
        workingDays: [1, 2, 3, 4, 5],
        workingHours: { start: '09:00', end: '17:00' },
        ...data.settings,
      },
    });

    const savedProject = await this.projectRepository.save(project);

    // Add creator as project owner
    await this.memberRepository.save({
      projectId: savedProject.id,
      userId: createdBy,
      role: ProjectRole.OWNER,
    });

    return savedProject;
  }

  async findAll(
    companyId: string,
    paginationDto: PaginationDto,
    filters?: {
      status?: ProjectStatus;
      priority?: ProjectPriority;
      userId?: string;
    },
  ): Promise<PaginatedResponseDto<Project>> {
    const { page, limit, search, sortBy, sortOrder } = paginationDto;
    const skip = (page - 1) * limit;

    const queryBuilder = this.projectRepository
      .createQueryBuilder('project')
      .where('project.companyId = :companyId', { companyId })
      .andWhere('project.deletedAt IS NULL');

    if (filters?.status) {
      queryBuilder.andWhere('project.status = :status', { status: filters.status });
    }

    if (filters?.priority) {
      queryBuilder.andWhere('project.priority = :priority', { priority: filters.priority });
    }

    if (filters?.userId) {
      queryBuilder
        .innerJoin('project.members', 'member')
        .andWhere('member.userId = :userId', { userId: filters.userId });
    }

    if (search) {
      queryBuilder.andWhere(
        '(project.name ILIKE :search OR project.description ILIKE :search OR project.code ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    const validSortFields = ['createdAt', 'updatedAt', 'name', 'startDate', 'endDate', 'priority'];
    const orderField = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
    queryBuilder.orderBy(`project.${orderField}`, sortOrder.toUpperCase() as 'ASC' | 'DESC');

    queryBuilder.skip(skip).take(limit);

    const [projects, total] = await queryBuilder.getManyAndCount();

    return {
      data: projects,
      meta: createPaginationMeta(page, limit, total),
    };
  }

  async findOne(id: string, companyId?: string): Promise<Project> {
    const query: any = { id };
    if (companyId) {
      query.companyId = companyId;
    }

    const project = await this.projectRepository.findOne({
      where: query,
      relations: ['members', 'members.user'],
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    return project;
  }

  async update(id: string, companyId: string, data: Partial<Project>): Promise<Project> {
    const project = await this.findOne(id, companyId);

    // Calculate progress if tasks are being tracked
    if (data.status === ProjectStatus.COMPLETED) {
      data.actualEndDate = new Date();
      data.progress = 100;
    }

    Object.assign(project, data);
    return this.projectRepository.save(project);
  }

  async remove(id: string, companyId: string): Promise<void> {
    const project = await this.findOne(id, companyId);
    await this.projectRepository.softDelete(id);
  }

  // Member management
  async addMember(
    projectId: string,
    companyId: string,
    userId: string,
    role: ProjectRole,
    data?: Partial<ProjectMember>,
  ): Promise<ProjectMember> {
    await this.findOne(projectId, companyId);

    const existing = await this.memberRepository.findOne({
      where: { projectId, userId },
    });

    if (existing) {
      throw new BadRequestException('User is already a member of this project');
    }

    const member = this.memberRepository.create({
      projectId,
      userId,
      role,
      ...data,
    });

    return this.memberRepository.save(member);
  }

  async updateMemberRole(
    projectId: string,
    companyId: string,
    userId: string,
    role: ProjectRole,
  ): Promise<ProjectMember> {
    await this.findOne(projectId, companyId);

    const member = await this.memberRepository.findOne({
      where: { projectId, userId },
    });

    if (!member) {
      throw new NotFoundException('Member not found');
    }

    member.role = role;
    return this.memberRepository.save(member);
  }

  async removeMember(
    projectId: string,
    companyId: string,
    userId: string,
  ): Promise<void> {
    await this.findOne(projectId, companyId);

    const member = await this.memberRepository.findOne({
      where: { projectId, userId },
    });

    if (!member) {
      throw new NotFoundException('Member not found');
    }

    await this.memberRepository.remove(member);
  }

  async getMembers(projectId: string, companyId: string): Promise<ProjectMember[]> {
    await this.findOne(projectId, companyId);

    return this.memberRepository.find({
      where: { projectId },
      relations: ['user'],
    });
  }

  // Stats
  async getStats(companyId: string): Promise<any> {
    const total = await this.projectRepository.count({
      where: { companyId },
    });

    const byStatus = await this.projectRepository
      .createQueryBuilder('project')
      .select('project.status', 'status')
      .addCount('project.id', 'count')
      .where('project.companyId = :companyId', { companyId })
      .andWhere('project.deletedAt IS NULL')
      .groupBy('project.status')
      .getRawMany();

    const overdue = await this.projectRepository.count({
      where: {
        companyId,
        endDate: LessThan(new Date()),
        status: Between(ProjectStatus.PLANNING, ProjectStatus.ON_HOLD),
      },
    });

    const atRisk = await this.projectRepository.count({
      where: {
        companyId,
        riskLevel: 'high',
      },
    });

    return {
      total,
      byStatus,
      overdue,
      atRisk,
    };
  }

  async getProjectStats(projectId: string, companyId: string): Promise<any> {
    const project = await this.findOne(projectId, companyId);
    const memberCount = await this.memberRepository.count({ where: { projectId } });

    return {
      ...project,
      memberCount,
      daysRemaining: project.endDate
        ? Math.ceil((project.endDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
        : null,
      budgetUtilization: project.budget
        ? Math.round((project.actualCost / project.budget) * 100)
        : 0,
      timeUtilization: project.estimatedHours
        ? Math.round((project.actualHours / project.estimatedHours) * 100)
        : 0,
    };
  }

  // AI Insights
  async updateAIInsights(
    projectId: string,
    companyId: string,
    insights: any,
  ): Promise<Project> {
    const project = await this.findOne(projectId, companyId);
    
    project.aiInsights = {
      ...insights,
      lastAnalyzed: new Date(),
    };

    return this.projectRepository.save(project);
  }

  async getDelayedProjects(companyId: string): Promise<Project[]> {
    return this.projectRepository.find({
      where: {
        companyId,
        endDate: LessThan(new Date()),
        status: Between(ProjectStatus.PLANNING, ProjectStatus.ON_HOLD),
      },
      order: { endDate: 'ASC' },
    });
  }

  async getProjectsAtRisk(companyId: string): Promise<Project[]> {
    return this.projectRepository.find({
      where: {
        companyId,
        riskLevel: 'high',
      },
      order: { priority: 'DESC' },
    });
  }
}
