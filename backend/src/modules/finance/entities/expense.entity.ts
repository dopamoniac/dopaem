import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  Index,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

export enum ExpenseStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  REIMBURSED = 'reimbursed',
}

export enum ExpenseCategory {
  OFFICE = 'office',
  TRAVEL = 'travel',
  MEALS = 'meals',
  SOFTWARE = 'software',
  HARDWARE = 'hardware',
  MARKETING = 'marketing',
  PROFESSIONAL_SERVICES = 'professional_services',
  UTILITIES = 'utilities',
  SALARIES = 'salaries',
  OTHER = 'other',
}

@Entity('expenses')
@Index(['companyId'])
@Index(['status'])
@Index(['date'])
export class Expense {
  @ApiProperty({ description: 'Unique identifier' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'Company ID' })
  @Column({ type: 'uuid' })
  companyId: string;

  @ApiProperty({ description: 'Expense description' })
  @Column({ type: 'varchar', length: 500 })
  description: string;

  @ApiProperty({ description: 'Expense category', enum: ExpenseCategory })
  @Column({
    type: 'enum',
    enum: ExpenseCategory,
    default: ExpenseCategory.OTHER,
  })
  category: ExpenseCategory;

  @ApiProperty({ description: 'Expense amount' })
  @Column({ type: 'decimal', precision: 15, scale: 2 })
  amount: number;

  @ApiProperty({ description: 'Currency' })
  @Column({ type: 'varchar', length: 3, default: 'USD' })
  currency: string;

  @ApiProperty({ description: 'Expense date' })
  @Column({ type: 'date' })
  date: Date;

  @ApiProperty({ description: 'Expense status', enum: ExpenseStatus })
  @Column({
    type: 'enum',
    enum: ExpenseStatus,
    default: ExpenseStatus.PENDING,
  })
  status: ExpenseStatus;

  @ApiProperty({ description: 'Submitted by user ID' })
  @Column({ type: 'uuid' })
  submittedBy: string;

  @ApiProperty({ description: 'Approved by user ID' })
  @Column({ type: 'uuid', nullable: true })
  approvedBy: string;

  @ApiProperty({ description: 'Approved at' })
  @Column({ type: 'timestamp', nullable: true })
  approvedAt: Date;

  @ApiProperty({ description: 'Related project ID' })
  @Column({ type: 'uuid', nullable: true })
  projectId: string;

  @ApiProperty({ description: 'Receipt URL' })
  @Column({ type: 'varchar', length: 500, nullable: true })
  receiptUrl: string;

  @ApiProperty({ description: 'Notes' })
  @Column({ type: 'text', nullable: true })
  notes: string;

  @ApiProperty({ description: 'Reimbursement date' })
  @Column({ type: 'date', nullable: true })
  reimbursedAt: Date;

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
