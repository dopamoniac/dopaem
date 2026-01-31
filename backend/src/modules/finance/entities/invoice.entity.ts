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

export enum InvoiceStatus {
  DRAFT = 'draft',
  SENT = 'sent',
  VIEWED = 'viewed',
  PARTIAL = 'partial',
  PAID = 'paid',
  OVERDUE = 'overdue',
  CANCELLED = 'cancelled',
}

@Entity('invoices')
@Index(['companyId'])
@Index(['status'])
@Index(['dueDate'])
export class Invoice {
  @ApiProperty({ description: 'Unique identifier' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'Company ID' })
  @Column({ type: 'uuid' })
  companyId: string;

  @ApiProperty({ description: 'Invoice number' })
  @Column({ type: 'varchar', length: 50, unique: true })
  invoiceNumber: string;

  @ApiProperty({ description: 'Client name' })
  @Column({ type: 'varchar', length: 255 })
  clientName: string;

  @ApiProperty({ description: 'Client email' })
  @Column({ type: 'varchar', length: 255 })
  clientEmail: string;

  @ApiProperty({ description: 'Client address' })
  @Column({ type: 'jsonb', nullable: true })
  clientAddress: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };

  @ApiProperty({ description: 'Invoice status', enum: InvoiceStatus })
  @Column({
    type: 'enum',
    enum: InvoiceStatus,
    default: InvoiceStatus.DRAFT,
  })
  status: InvoiceStatus;

  @ApiProperty({ description: 'Issue date' })
  @Column({ type: 'date' })
  issueDate: Date;

  @ApiProperty({ description: 'Due date' })
  @Column({ type: 'date' })
  dueDate: Date;

  @ApiProperty({ description: 'Paid date' })
  @Column({ type: 'date', nullable: true })
  paidDate: Date;

  @ApiProperty({ description: 'Currency' })
  @Column({ type: 'varchar', length: 3, default: 'USD' })
  currency: string;

  @ApiProperty({ description: 'Subtotal' })
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  subtotal: number;

  @ApiProperty({ description: 'Tax rate' })
  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  taxRate: number;

  @ApiProperty({ description: 'Tax amount' })
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  taxAmount: number;

  @ApiProperty({ description: 'Discount amount' })
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  discountAmount: number;

  @ApiProperty({ description: 'Total amount' })
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  totalAmount: number;

  @ApiProperty({ description: 'Amount paid' })
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  amountPaid: number;

  @ApiProperty({ description: 'Amount due' })
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  amountDue: number;

  @ApiProperty({ description: 'Line items' })
  @Column({ type: 'jsonb' })
  items: {
    id: string;
    description: string;
    quantity: number;
    unitPrice: number;
    amount: number;
    projectId?: string;
    taskId?: string;
  }[];

  @ApiProperty({ description: 'Notes' })
  @Column({ type: 'text', nullable: true })
  notes: string;

  @ApiProperty({ description: 'Terms and conditions' })
  @Column({ type: 'text', nullable: true })
  terms: string;

  @ApiProperty({ description: 'Footer text' })
  @Column({ type: 'text', nullable: true })
  footer: string;

  @ApiProperty({ description: 'Payment instructions' })
  @Column({ type: 'text', nullable: true })
  paymentInstructions: string;

  @ApiProperty({ description: 'Related project ID' })
  @Column({ type: 'uuid', nullable: true })
  projectId: string;

  @ApiProperty({ description: 'Created by user ID' })
  @Column({ type: 'uuid' })
  createdBy: string;

  @ApiProperty({ description: 'PDF URL' })
  @Column({ type: 'varchar', length: 500, nullable: true })
  pdfUrl: string;

  @ApiProperty({ description: 'Sent at' })
  @Column({ type: 'timestamp', nullable: true })
  sentAt: Date;

  @ApiProperty({ description: 'Viewed at' })
  @Column({ type: 'timestamp', nullable: true })
  viewedAt: Date;

  @ApiProperty({ description: 'Payment history' })
  @Column({ type: 'jsonb', default: [] })
  payments: {
    id: string;
    amount: number;
    date: Date;
    method: string;
    reference: string;
    notes: string;
  }[];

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
