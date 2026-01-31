import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
  Unique,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Company } from './company.entity';
import { User } from '@modules/users/entities/user.entity';
import { UserRole } from '@modules/users/enums/user-role.enum';

export enum MemberStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  PENDING = 'pending',
  INVITED = 'invited',
  SUSPENDED = 'suspended',
}

@Entity('company_members')
@Index(['companyId', 'userId'])
@Unique(['companyId', 'userId'])
export class CompanyMember {
  @ApiProperty({ description: 'Unique identifier' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'Company ID' })
  @Column({ type: 'uuid' })
  companyId: string;

  @ApiProperty({ description: 'User ID' })
  @Column({ type: 'uuid' })
  userId: string;

  @ApiProperty({ description: 'Member role in company', enum: UserRole })
  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.MEMBER,
  })
  role: UserRole;

  @ApiProperty({ description: 'Member status', enum: MemberStatus })
  @Column({
    type: 'enum',
    enum: MemberStatus,
    default: MemberStatus.PENDING,
  })
  status: MemberStatus;

  @ApiProperty({ description: 'Department' })
  @Column({ type: 'varchar', length: 100, nullable: true })
  department: string;

  @ApiProperty({ description: 'Job title' })
  @Column({ type: 'varchar', length: 100, nullable: true })
  jobTitle: string;

  @ApiProperty({ description: 'Employee ID' })
  @Column({ type: 'varchar', length: 50, nullable: true })
  employeeId: string;

  @ApiProperty({ description: 'Hourly rate' })
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  hourlyRate: number;

  @ApiProperty({ description: 'Start date' })
  @Column({ type: 'date', nullable: true })
  startDate: Date;

  @ApiProperty({ description: 'End date' })
  @Column({ type: 'date', nullable: true })
  endDate: Date;

  @ApiProperty({ description: 'Permissions override' })
  @Column({ type: 'simple-json', nullable: true })
  permissions: string[];

  @ApiProperty({ description: 'Invited by user ID' })
  @Column({ type: 'uuid', nullable: true })
  invitedBy: string;

  @ApiProperty({ description: 'Invitation token' })
  @Column({ type: 'varchar', length: 255, nullable: true })
  invitationToken: string;

  @ApiProperty({ description: 'Invitation expires at' })
  @Column({ type: 'timestamp', nullable: true })
  invitationExpiresAt: Date;

  @ApiProperty({ description: 'Joined at' })
  @Column({ type: 'timestamp', nullable: true })
  joinedAt: Date;

  // Relations
  @ManyToOne(() => Company, (company) => company.members)
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @ManyToOne(() => User, (user) => user.companyMemberships)
  @JoinColumn({ name: 'userId' })
  user: User;

  @ApiProperty({ description: 'Created at' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: 'Updated at' })
  @UpdateDateColumn()
  updatedAt: Date;
}
