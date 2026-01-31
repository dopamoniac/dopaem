import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Company } from '@modules/companies/entities/company.entity';
import { ProjectMember } from './project-member.entity';

export enum ProjectStatus {
  PLANNING = 'planning',
  ACTIVE = 'active',
  ON_HOLD = 'on_hold',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum ProjectPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

@Entity('projects')
@Index(['companyId'])
@Index(['status'])
export class Project {
  @ApiProperty({ description: 'Unique identifier' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'Company ID' })
  @Column({ type: 'uuid' })
  companyId: string;

  @ApiProperty({ description: 'Project name' })
  @Column({ type: 'varchar', length: 255 })
  name: string;

  @ApiProperty({ description: 'Project description' })
  @Column({ type: 'text', nullable: true })
  description: string;

  @ApiProperty({ description: 'Project code/identifier' })
  @Column({ type: 'varchar', length: 50, nullable: true })
  code: string;

  @ApiProperty({ description: 'Project status', enum: ProjectStatus })
  @Column({
    type: 'enum',
    enum: ProjectStatus,
    default: ProjectStatus.PLANNING,
  })
  status: ProjectStatus;

  @ApiProperty({ description: 'Project priority', enum: ProjectPriority })
  @Column({
    type: 'enum',
    enum: ProjectPriority,
    default: ProjectPriority.MEDIUM,
  })
  priority: ProjectPriority;

  @ApiProperty({ description: 'Start date' })
  @Column({ type: 'date', nullable: true })
  startDate: Date;

  @ApiProperty({ description: 'End date' })
  @Column({ type: 'date', nullable: true })
  endDate: Date;

  @ApiProperty({ description: 'Actual start date' })
  @Column({ type: 'date', nullable: true })
  actualStartDate: Date;

  @ApiProperty({ description: 'Actual end date' })
  @Column({ type: 'date', nullable: true })
  actualEndDate: Date;

  @ApiProperty({ description: 'Budget' })
  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  budget: number;

  @ApiProperty({ description: 'Actual cost' })
  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true, default: 0 })
  actualCost: number;

  @ApiProperty({ description: 'Estimated hours' })
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  estimatedHours: number;

  @ApiProperty({ description: 'Actual hours' })
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true, default: 0 })
  actualHours: number;

  @ApiProperty({ description: 'Progress percentage' })
  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  progress: number;

  @ApiProperty({ description: 'Project color' })
  @Column({ type: 'varchar', length: 7, nullable: true, default: '#9F7AEA' })
  color: string;

  @ApiProperty({ description: 'Project icon' })
  @Column({ type: 'varchar', length: 50, nullable: true })
  icon: string;

  @ApiProperty({ description: 'Tags' })
  @Column({ type: 'simple-array', nullable: true })
  tags: string[];

  @ApiProperty({ description: 'Category' })
  @Column({ type: 'varchar', length: 100, nullable: true })
  category: string;

  @ApiProperty({ description: 'Client name' })
  @Column({ type: 'varchar', length: 255, nullable: true })
  clientName: string;

  @ApiProperty({ description: 'Client email' })
  @Column({ type: 'varchar', length: 255, nullable: true })
  clientEmail: string;

  @ApiProperty({ description: 'Project manager ID' })
  @Column({ type: 'uuid', nullable: true })
  projectManagerId: string;

  @ApiProperty({ description: 'Default view' })
  @Column({ type: 'varchar', length: 20, default: 'kanban' })
  defaultView: string;

  @ApiProperty({ description: 'Settings' })
  @Column({ type: 'jsonb', default: {} })
  settings: {
    enableTimeTracking: boolean;
    enableMilestones: boolean;
    enableDependencies: boolean;
    enableRecurringTasks: boolean;
    workingDays: number[];
    workingHours: { start: string; end: string };
  };

  @ApiProperty({ description: 'Custom fields' })
  @Column({ type: 'jsonb', default: {} })
  customFields: Record<string, any>;

  @ApiProperty({ description: 'Risk level' })
  @Column({ type: 'varchar', length: 20, nullable: true })
  riskLevel: string;

  @ApiProperty({ description: 'Health status' })
  @Column({ type: 'varchar', length: 20, nullable: true })
  healthStatus: string;

  @ApiProperty({ description: 'AI insights' })
  @Column({ type: 'jsonb', nullable: true })
  aiInsights: {
    delayRisk: number;
    budgetRisk: number;
    recommendations: string[];
    lastAnalyzed: Date;
  };

  // Relations
  @ManyToOne(() => Company, (company) => company.projects)
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @OneToMany(() => ProjectMember, (member) => member.project)
  members: ProjectMember[];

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
