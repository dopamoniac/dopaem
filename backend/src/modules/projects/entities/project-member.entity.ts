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
import { Project } from './project.entity';
import { User } from '@modules/users/entities/user.entity';

export enum ProjectRole {
  OWNER = 'owner',
  MANAGER = 'manager',
  LEAD = 'lead',
  MEMBER = 'member',
  VIEWER = 'viewer',
}

@Entity('project_members')
@Index(['projectId', 'userId'])
@Unique(['projectId', 'userId'])
export class ProjectMember {
  @ApiProperty({ description: 'Unique identifier' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'Project ID' })
  @Column({ type: 'uuid' })
  projectId: string;

  @ApiProperty({ description: 'User ID' })
  @Column({ type: 'uuid' })
  userId: string;

  @ApiProperty({ description: 'Role in project', enum: ProjectRole })
  @Column({
    type: 'enum',
    enum: ProjectRole,
    default: ProjectRole.MEMBER,
  })
  role: ProjectRole;

  @ApiProperty({ description: 'Hourly rate for this project' })
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  hourlyRate: number;

  @ApiProperty({ description: 'Allocated hours' })
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  allocatedHours: number;

  @ApiProperty({ description: 'Joined at' })
  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  joinedAt: Date;

  // Relations
  @ManyToOne(() => Project, (project) => project.members)
  @JoinColumn({ name: 'projectId' })
  project: Project;

  @ManyToOne(() => User, (user) => user.projectMemberships)
  @JoinColumn({ name: 'userId' })
  user: User;

  @ApiProperty({ description: 'Created at' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: 'Updated at' })
  @UpdateDateColumn()
  updatedAt: Date;
}
