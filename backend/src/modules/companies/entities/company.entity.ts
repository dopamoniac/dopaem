import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { CompanyMember } from './company-member.entity';
import { Project } from '@modules/projects/entities/project.entity';

export enum CompanyStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
  TRIAL = 'trial',
  EXPIRED = 'expired',
}

export enum CompanyPlan {
  FREE = 'free',
  STARTER = 'starter',
  PROFESSIONAL = 'professional',
  ENTERPRISE = 'enterprise',
}

@Entity('companies')
@Index(['slug'], { unique: true })
export class Company {
  @ApiProperty({ description: 'Unique identifier' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'Company name' })
  @Column({ type: 'varchar', length: 255 })
  name: string;

  @ApiProperty({ description: 'Company slug for URL' })
  @Column({ type: 'varchar', length: 100, unique: true })
  slug: string;

  @ApiProperty({ description: 'Company description' })
  @Column({ type: 'text', nullable: true })
  description: string;

  @ApiProperty({ description: 'Company logo URL' })
  @Column({ type: 'varchar', length: 500, nullable: true })
  logoUrl: string;

  @ApiProperty({ description: 'Company website' })
  @Column({ type: 'varchar', length: 255, nullable: true })
  website: string;

  @ApiProperty({ description: 'Industry' })
  @Column({ type: 'varchar', length: 100, nullable: true })
  industry: string;

  @ApiProperty({ description: 'Company size' })
  @Column({ type: 'varchar', length: 50, nullable: true })
  size: string;

  @ApiProperty({ description: 'Primary email' })
  @Column({ type: 'varchar', length: 255, nullable: true })
  email: string;

  @ApiProperty({ description: 'Phone number' })
  @Column({ type: 'varchar', length: 20, nullable: true })
  phone: string;

  @ApiProperty({ description: 'Tax ID / VAT number' })
  @Column({ type: 'varchar', length: 50, nullable: true })
  taxId: string;

  @ApiProperty({ description: 'Registration number' })
  @Column({ type: 'varchar', length: 50, nullable: true })
  registrationNumber: string;

  @ApiProperty({ description: 'Address' })
  @Column({ type: 'jsonb', nullable: true })
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };

  @ApiProperty({ description: 'Billing address' })
  @Column({ type: 'jsonb', nullable: true })
  billingAddress: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };

  @ApiProperty({ description: 'Company status', enum: CompanyStatus })
  @Column({
    type: 'enum',
    enum: CompanyStatus,
    default: CompanyStatus.TRIAL,
  })
  status: CompanyStatus;

  @ApiProperty({ description: 'Subscription plan', enum: CompanyPlan })
  @Column({
    type: 'enum',
    enum: CompanyPlan,
    default: CompanyPlan.FREE,
  })
  plan: CompanyPlan;

  @ApiProperty({ description: 'Subscription start date' })
  @Column({ type: 'timestamp', nullable: true })
  subscriptionStartDate: Date;

  @ApiProperty({ description: 'Subscription end date' })
  @Column({ type: 'timestamp', nullable: true })
  subscriptionEndDate: Date;

  @ApiProperty({ description: 'Trial end date' })
  @Column({ type: 'timestamp', nullable: true })
  trialEndDate: Date;

  @ApiProperty({ description: 'Stripe customer ID' })
  @Column({ type: 'varchar', length: 255, nullable: true })
  stripeCustomerId: string;

  @ApiProperty({ description: 'Stripe subscription ID' })
  @Column({ type: 'varchar', length: 255, nullable: true })
  stripeSubscriptionId: string;

  @ApiProperty({ description: 'Settings' })
  @Column({ type: 'jsonb', default: {} })
  settings: {
    timezone: string;
    currency: string;
    dateFormat: string;
    weekStartsOn: number;
    workingHours: {
      start: string;
      end: string;
    };
    workingDays: number[];
    defaultProjectView: string;
    enableTimeTracking: boolean;
    enableInvoicing: boolean;
    enableHRM: boolean;
    enableAI: boolean;
  };

  @ApiProperty({ description: 'Integrations' })
  @Column({ type: 'jsonb', default: {} })
  integrations: {
    slack?: { connected: boolean; workspaceId?: string };
    google?: { connected: boolean; domain?: string };
    microsoft?: { connected: boolean; tenantId?: string };
    zoom?: { connected: boolean; accountId?: string };
  };

  @ApiProperty({ description: 'Feature flags' })
  @Column({ type: 'jsonb', default: {} })
  features: Record<string, boolean>;

  @ApiProperty({ description: 'Limits' })
  @Column({ type: 'jsonb', default: {} })
  limits: {
    maxUsers: number;
    maxProjects: number;
    maxStorage: number;
    maxApiCalls: number;
  };

  // Relations
  @OneToMany(() => CompanyMember, (member) => member.company)
  members: CompanyMember[];

  @OneToMany(() => Project, (project) => project.company)
  projects: Project[];

  @ApiProperty({ description: 'Created at' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: 'Updated at' })
  @UpdateDateColumn()
  updatedAt: Date;

  @ApiProperty({ description: 'Deleted at' })
  @DeleteDateColumn()
  deletedAt: Date;
}
