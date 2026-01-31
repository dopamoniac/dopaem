import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Company, CompanyStatus, CompanyPlan } from './entities/company.entity';
import { CompanyMember, MemberStatus } from './entities/company-member.entity';
import { UserRole } from '@modules/users/enums/user-role.enum';
import { PaginationDto, createPaginationMeta } from '@shared/dto/pagination.dto';
import { PaginatedResponseDto } from '@shared/dto/paginated-response.dto';
import * as crypto from 'crypto';

@Injectable()
export class CompaniesService {
  constructor(
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
    @InjectRepository(CompanyMember)
    private readonly memberRepository: Repository<CompanyMember>,
  ) {}

  async create(
    name: string,
    ownerId: string,
    data?: Partial<Company>,
  ): Promise<Company> {
    // Generate unique slug
    let slug = this.generateSlug(name);
    let counter = 1;
    
    while (await this.companyRepository.findOne({ where: { slug } })) {
      slug = `${this.generateSlug(name)}-${counter}`;
      counter++;
    }

    // Create company
    const company = this.companyRepository.create({
      name,
      slug,
      status: CompanyStatus.TRIAL,
      plan: CompanyPlan.FREE,
      trialEndDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days trial
      settings: {
        timezone: 'UTC',
        currency: 'USD',
        dateFormat: 'MM/DD/YYYY',
        weekStartsOn: 0,
        workingHours: { start: '09:00', end: '17:00' },
        workingDays: [1, 2, 3, 4, 5],
        defaultProjectView: 'kanban',
        enableTimeTracking: true,
        enableInvoicing: true,
        enableHRM: true,
        enableAI: true,
      },
      limits: {
        maxUsers: 10,
        maxProjects: 5,
        maxStorage: 1073741824, // 1GB
        maxApiCalls: 10000,
      },
      ...data,
    });

    const savedCompany = await this.companyRepository.save(company);

    // Add owner as company admin
    await this.memberRepository.save({
      companyId: savedCompany.id,
      userId: ownerId,
      role: UserRole.COMPANY_ADMIN,
      status: MemberStatus.ACTIVE,
      joinedAt: new Date(),
    });

    return savedCompany;
  }

  async findAll(
    paginationDto: PaginationDto,
    userId?: string,
  ): Promise<PaginatedResponseDto<Company>> {
    const { page, limit, search, sortBy, sortOrder } = paginationDto;
    const skip = (page - 1) * limit;

    const queryBuilder = this.companyRepository
      .createQueryBuilder('company')
      .leftJoinAndSelect('company.members', 'member')
      .where('company.deletedAt IS NULL');

    if (userId) {
      queryBuilder.andWhere('member.userId = :userId', { userId });
    }

    if (search) {
      queryBuilder.andWhere(
        '(company.name ILIKE :search OR company.slug ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    const validSortFields = ['createdAt', 'updatedAt', 'name'];
    const orderField = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
    queryBuilder.orderBy(`company.${orderField}`, sortOrder.toUpperCase() as 'ASC' | 'DESC');

    queryBuilder.skip(skip).take(limit);

    const [companies, total] = await queryBuilder.getManyAndCount();

    return {
      data: companies,
      meta: createPaginationMeta(page, limit, total),
    };
  }

  async findOne(id: string): Promise<Company> {
    const company = await this.companyRepository.findOne({
      where: { id },
      relations: ['members', 'members.user'],
    });

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    return company;
  }

  async findBySlug(slug: string): Promise<Company> {
    const company = await this.companyRepository.findOne({
      where: { slug },
      relations: ['members'],
    });

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    return company;
  }

  async update(id: string, data: Partial<Company>): Promise<Company> {
    const company = await this.findOne(id);

    // Prevent slug changes
    if (data.slug && data.slug !== company.slug) {
      throw new BadRequestException('Company slug cannot be changed');
    }

    Object.assign(company, data);
    return this.companyRepository.save(company);
  }

  async remove(id: string): Promise<void> {
    const company = await this.findOne(id);
    await this.companyRepository.softDelete(id);
  }

  // Member management
  async addMember(
    companyId: string,
    userId: string,
    role: UserRole,
    invitedBy: string,
    data?: Partial<CompanyMember>,
  ): Promise<CompanyMember> {
    // Check if already a member
    const existing = await this.memberRepository.findOne({
      where: { companyId, userId },
    });

    if (existing) {
      throw new ConflictException('User is already a member of this company');
    }

    // Generate invitation token
    const invitationToken = crypto.randomBytes(32).toString('hex');

    const member = this.memberRepository.create({
      companyId,
      userId,
      role,
      status: MemberStatus.INVITED,
      invitedBy,
      invitationToken,
      invitationExpiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      ...data,
    });

    return this.memberRepository.save(member);
  }

  async acceptInvitation(token: string, userId: string): Promise<CompanyMember> {
    const member = await this.memberRepository.findOne({
      where: { invitationToken: token },
      relations: ['company'],
    });

    if (!member) {
      throw new NotFoundException('Invalid invitation token');
    }

    if (member.invitationExpiresAt < new Date()) {
      throw new BadRequestException('Invitation has expired');
    }

    if (member.userId !== userId) {
      throw new ForbiddenException('This invitation is for a different user');
    }

    member.status = MemberStatus.ACTIVE;
    member.joinedAt = new Date();
    member.invitationToken = null;
    member.invitationExpiresAt = null;

    return this.memberRepository.save(member);
  }

  async updateMemberRole(
    companyId: string,
    userId: string,
    role: UserRole,
  ): Promise<CompanyMember> {
    const member = await this.memberRepository.findOne({
      where: { companyId, userId },
    });

    if (!member) {
      throw new NotFoundException('Member not found');
    }

    member.role = role;
    return this.memberRepository.save(member);
  }

  async removeMember(companyId: string, userId: string): Promise<void> {
    const member = await this.memberRepository.findOne({
      where: { companyId, userId },
    });

    if (!member) {
      throw new NotFoundException('Member not found');
    }

    await this.memberRepository.remove(member);
  }

  async getMembers(companyId: string): Promise<CompanyMember[]> {
    return this.memberRepository.find({
      where: { companyId },
      relations: ['user'],
    });
  }

  async getMember(companyId: string, userId: string): Promise<CompanyMember | null> {
    return this.memberRepository.findOne({
      where: { companyId, userId },
      relations: ['user'],
    });
  }

  async isMember(companyId: string, userId: string): Promise<boolean> {
    const member = await this.memberRepository.findOne({
      where: { companyId, userId, status: MemberStatus.ACTIVE },
    });

    return !!member;
  }

  async getMemberCount(companyId: string): Promise<number> {
    return this.memberRepository.count({
      where: { companyId, status: MemberStatus.ACTIVE },
    });
  }

  // Settings
  async updateSettings(companyId: string, settings: any): Promise<Company> {
    const company = await this.findOne(id);
    company.settings = { ...company.settings, ...settings };
    return this.companyRepository.save(company);
  }

  // Stats
  async getStats(companyId: string): Promise<any> {
    const company = await this.findOne(companyId);
    const memberCount = await this.getMemberCount(companyId);

    return {
      memberCount,
      projectCount: company.projects?.length || 0,
      plan: company.plan,
      status: company.status,
      trialDaysLeft: company.trialEndDate
        ? Math.max(0, Math.ceil((company.trialEndDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
        : 0,
      storageUsed: 0, // TODO: Calculate from files
      apiCallsUsed: 0, // TODO: Track API calls
    };
  }

  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
}
