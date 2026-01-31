import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  OneToMany,
  ManyToMany,
  JoinTable,
  Index,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { UserRole, UserStatus } from '../enums/user-role.enum';
import { CompanyMember } from '@modules/companies/entities/company-member.entity';
import { Task } from '@modules/tasks/entities/task.entity';
import { ProjectMember } from '@modules/projects/entities/project-member.entity';

@Entity('users')
@Index(['email'], { unique: true })
@Index(['status'])
export class User {
  @ApiProperty({ description: 'Unique identifier' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'Email address' })
  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  @ApiProperty({ description: 'Password hash' })
  @Column({ type: 'varchar', length: 255, select: false })
  password: string;

  @ApiProperty({ description: 'First name' })
  @Column({ type: 'varchar', length: 100 })
  firstName: string;

  @ApiProperty({ description: 'Last name' })
  @Column({ type: 'varchar', length: 100 })
  lastName: string;

  @ApiProperty({ description: 'Full name (virtual)' })
  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  @ApiProperty({ description: 'Avatar URL' })
  @Column({ type: 'varchar', length: 500, nullable: true })
  avatarUrl: string;

  @ApiProperty({ description: 'Phone number' })
  @Column({ type: 'varchar', length: 20, nullable: true })
  phoneNumber: string;

  @ApiProperty({ description: 'User timezone' })
  @Column({ type: 'varchar', length: 50, default: 'UTC' })
  timezone: string;

  @ApiProperty({ description: 'User locale' })
  @Column({ type: 'varchar', length: 10, default: 'en' })
  locale: string;

  @ApiProperty({ description: 'User role', enum: UserRole })
  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.MEMBER,
  })
  role: UserRole;

  @ApiProperty({ description: 'User status', enum: UserStatus })
  @Column({
    type: 'enum',
    enum: UserStatus,
    default: UserStatus.PENDING_VERIFICATION,
  })
  status: UserStatus;

  @ApiProperty({ description: 'Email verified' })
  @Column({ type: 'boolean', default: false })
  emailVerified: boolean;

  @ApiProperty({ description: 'Email verification token' })
  @Column({ type: 'varchar', length: 255, nullable: true, select: false })
  emailVerificationToken: string;

  @ApiProperty({ description: 'Password reset token' })
  @Column({ type: 'varchar', length: 255, nullable: true, select: false })
  passwordResetToken: string;

  @ApiProperty({ description: 'Password reset expires' })
  @Column({ type: 'timestamp', nullable: true, select: false })
  passwordResetExpires: Date;

  @ApiProperty({ description: 'Last login at' })
  @Column({ type: 'timestamp', nullable: true })
  lastLoginAt: Date;

  @ApiProperty({ description: 'Two-factor enabled' })
  @Column({ type: 'boolean', default: false })
  twoFactorEnabled: boolean;

  @ApiProperty({ description: 'Two-factor secret' })
  @Column({ type: 'varchar', length: 255, nullable: true, select: false })
  twoFactorSecret: string;

  @ApiProperty({ description: 'Default company ID' })
  @Column({ type: 'uuid', nullable: true })
  defaultCompanyId: string;

  @ApiProperty({ description: 'Notification preferences' })
  @Column({ type: 'jsonb', default: {} })
  notificationPreferences: {
    email: boolean;
    push: boolean;
    sms: boolean;
    dailyDigest: boolean;
    weeklyReport: boolean;
    taskAssigned: boolean;
    taskDue: boolean;
    projectUpdates: boolean;
    mentions: boolean;
  };

  @ApiProperty({ description: 'User preferences' })
  @Column({ type: 'jsonb', default: {} })
  preferences: {
    theme: 'light' | 'dark' | 'auto';
    sidebarCollapsed: boolean;
    dashboardLayout: string;
    dateFormat: string;
    timeFormat: '12h' | '24h';
  };

  @ApiProperty({ description: 'Google ID for OAuth' })
  @Column({ type: 'varchar', length: 255, nullable: true, unique: true })
  googleId: string;

  @ApiProperty({ description: 'Microsoft ID for OAuth' })
  @Column({ type: 'varchar', length: 255, nullable: true, unique: true })
  microsoftId: string;

  @ApiProperty({ description: 'Refresh token' })
  @Column({ type: 'text', nullable: true, select: false })
  refreshToken: string;

  // Relations
  @OneToMany(() => CompanyMember, (member) => member.user)
  companyMemberships: CompanyMember[];

  @OneToMany(() => ProjectMember, (member) => member.user)
  projectMemberships: ProjectMember[];

  @OneToMany(() => Task, (task) => task.assignee)
  assignedTasks: Task[];

  @OneToMany(() => Task, (task) => task.createdBy)
  createdTasks: Task[];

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
