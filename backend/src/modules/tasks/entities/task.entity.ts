import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '@modules/users/entities/user.entity';

export enum TaskStatus {
  BACKLOG = 'backlog',
  TODO = 'todo',
  IN_PROGRESS = 'in_progress',
  IN_REVIEW = 'in_review',
  DONE = 'done',
  CANCELLED = 'cancelled',
}

export enum TaskPriority {
  LOWEST = 'lowest',
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  HIGHEST = 'highest',
}

export enum TaskType {
  TASK = 'task',
  BUG = 'bug',
  FEATURE = 'feature',
  IMPROVEMENT = 'improvement',
  EPIC = 'epic',
  STORY = 'story',
  SUBTASK = 'subtask',
}

@Entity('tasks')
@Index(['projectId'])
@Index(['assigneeId'])
@Index(['status'])
@Index(['dueDate'])
export class Task {
  @ApiProperty({ description: 'Unique identifier' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'Project ID' })
  @Column({ type: 'uuid' })
  projectId: string;

  @ApiProperty({ description: 'Task title' })
  @Column({ type: 'varchar', length: 500 })
  title: string;

  @ApiProperty({ description: 'Task description' })
  @Column({ type: 'text', nullable: true })
  description: string;

  @ApiProperty({ description: 'Task type', enum: TaskType })
  @Column({
    type: 'enum',
    enum: TaskType,
    default: TaskType.TASK,
  })
  type: TaskType;

  @ApiProperty({ description: 'Task status', enum: TaskStatus })
  @Column({
    type: 'enum',
    enum: TaskStatus,
    default: TaskStatus.BACKLOG,
  })
  status: TaskStatus;

  @ApiProperty({ description: 'Task priority', enum: TaskPriority })
  @Column({
    type: 'enum',
    enum: TaskPriority,
    default: TaskPriority.MEDIUM,
  })
  priority: TaskPriority;

  @ApiProperty({ description: 'Assignee user ID' })
  @Column({ type: 'uuid', nullable: true })
  assigneeId: string;

  @ApiProperty({ description: 'Creator user ID' })
  @Column({ type: 'uuid' })
  createdBy: string;

  @ApiProperty({ description: 'Parent task ID (for subtasks)' })
  @Column({ type: 'uuid', nullable: true })
  parentId: string;

  @ApiProperty({ description: 'Due date' })
  @Column({ type: 'timestamp', nullable: true })
  dueDate: Date;

  @ApiProperty({ description: 'Start date' })
  @Column({ type: 'timestamp', nullable: true })
  startDate: Date;

  @ApiProperty({ description: 'Completed at' })
  @Column({ type: 'timestamp', nullable: true })
  completedAt: Date;

  @ApiProperty({ description: 'Estimated hours' })
  @Column({ type: 'decimal', precision: 8, scale: 2, nullable: true })
  estimatedHours: number;

  @ApiProperty({ description: 'Actual hours' })
  @Column({ type: 'decimal', precision: 8, scale: 2, nullable: true, default: 0 })
  actualHours: number;

  @ApiProperty({ description: 'Story points' })
  @Column({ type: 'int', nullable: true })
  storyPoints: number;

  @ApiProperty({ description: 'Position/order in column' })
  @Column({ type: 'int', default: 0 })
  position: number;

  @ApiProperty({ description: 'Tags' })
  @Column({ type: 'simple-array', nullable: true })
  tags: string[];

  @ApiProperty({ description: 'Labels' })
  @Column({ type: 'simple-json', nullable: true })
  labels: { name: string; color: string }[];

  @ApiProperty({ description: 'Attachments' })
  @Column({ type: 'simple-json', nullable: true })
  attachments: { id: string; name: string; url: string; type: string }[];

  @ApiProperty({ description: 'Checklist' })
  @Column({ type: 'simple-json', nullable: true })
  checklist: { id: string; text: string; completed: boolean }[];

  @ApiProperty({ description: 'Dependencies (task IDs)' })
  @Column({ type: 'simple-array', nullable: true })
  dependencies: string[];

  @ApiProperty({ description: 'Blocked by' })
  @Column({ type: 'simple-array', nullable: true })
  blockedBy: string[];

  @ApiProperty({ description: 'Milestone ID' })
  @Column({ type: 'uuid', nullable: true })
  milestoneId: string;

  @ApiProperty({ description: 'Sprint ID' })
  @Column({ type: 'uuid', nullable: true })
  sprintId: string;

  @ApiProperty({ description: 'Is recurring' })
  @Column({ type: 'boolean', default: false })
  isRecurring: boolean;

  @ApiProperty({ description: 'Recurring pattern' })
  @Column({ type: 'simple-json', nullable: true })
  recurringPattern: {
    frequency: 'daily' | 'weekly' | 'monthly';
    interval: number;
    daysOfWeek?: number[];
    endDate?: Date;
    occurrences?: number;
  };

  @ApiProperty({ description: 'Time tracking entries' })
  @Column({ type: 'simple-json', nullable: true })
  timeEntries: {
    id: string;
    userId: string;
    startTime: Date;
    endTime: Date;
    duration: number;
    description: string;
    billable: boolean;
  }[];

  @ApiProperty({ description: 'Custom fields' })
  @Column({ type: 'jsonb', default: {} })
  customFields: Record<string, any>;

  @ApiProperty({ description: 'AI suggestions' })
  @Column({ type: 'simple-json', nullable: true })
  aiSuggestions: {
    estimatedHours: number;
    priority: TaskPriority;
    assigneeRecommendation: string;
    similarTasks: string[];
  };

  // Relations
  @ManyToOne(() => User, (user) => user.assignedTasks)
  @JoinColumn({ name: 'assigneeId' })
  assignee: User;

  @ManyToOne(() => User, (user) => user.createdTasks)
  @JoinColumn({ name: 'createdBy' })
  creator: User;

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
