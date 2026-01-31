import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Company } from '@modules/companies/entities/company.entity';
import { CompanyMember } from '@modules/companies/entities/company-member.entity';

@Injectable()
export class CompanyGuard implements CanActivate {
  constructor(
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
    @InjectRepository(CompanyMember)
    private readonly memberRepository: Repository<CompanyMember>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const companyId = request.params.companyId || request.body.companyId || request.query.companyId;

    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }

    if (!companyId) {
      // If no companyId specified, check if user has a default company
      if (user.defaultCompanyId) {
        request.companyId = user.defaultCompanyId;
        request.company = await this.companyRepository.findOne({
          where: { id: user.defaultCompanyId },
        });
        return true;
      }
      return true; // Allow if no company context needed
    }

    // Check if company exists
    const company = await this.companyRepository.findOne({
      where: { id: companyId },
    });

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    // Check if user is a member of the company
    const membership = await this.memberRepository.findOne({
      where: {
        companyId,
        userId: user.id,
      },
    });

    if (!membership) {
      throw new ForbiddenException('You are not a member of this company');
    }

    // Add company info to request
    request.companyId = companyId;
    request.company = company;
    request.membership = membership;

    return true;
  }
}
