import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, LessThan, MoreThan } from 'typeorm';
import { Invoice, InvoiceStatus } from './entities/invoice.entity';
import { Expense, ExpenseStatus, ExpenseCategory } from './entities/expense.entity';
import { PaginationDto, createPaginationMeta } from '@shared/dto/pagination.dto';
import { PaginatedResponseDto } from '@shared/dto/paginated-response.dto';

@Injectable()
export class FinanceService {
  constructor(
    @InjectRepository(Invoice)
    private readonly invoiceRepository: Repository<Invoice>,
    @InjectRepository(Expense)
    private readonly expenseRepository: Repository<Expense>,
  ) {}

  // Invoice methods
  async createInvoice(companyId: string, data: Partial<Invoice>): Promise<Invoice> {
    // Generate invoice number
    const invoiceNumber = await this.generateInvoiceNumber(companyId);

    // Calculate totals
    const subtotal = data.items?.reduce((sum, item) => sum + item.amount, 0) || 0;
    const taxAmount = subtotal * (data.taxRate || 0) / 100;
    const totalAmount = subtotal + taxAmount - (data.discountAmount || 0);

    const invoice = this.invoiceRepository.create({
      companyId,
      invoiceNumber,
      subtotal,
      taxAmount,
      totalAmount,
      amountDue: totalAmount,
      ...data,
    });

    return this.invoiceRepository.save(invoice);
  }

  async findInvoices(
    companyId: string,
    paginationDto: PaginationDto,
    filters?: {
      status?: InvoiceStatus;
      clientName?: string;
      startDate?: Date;
      endDate?: Date;
    },
  ): Promise<PaginatedResponseDto<Invoice>> {
    const { page, limit, sortBy, sortOrder } = paginationDto;
    const skip = (page - 1) * limit;

    const queryBuilder = this.invoiceRepository
      .createQueryBuilder('invoice')
      .where('invoice.companyId = :companyId', { companyId })
      .andWhere('invoice.deletedAt IS NULL');

    if (filters?.status) {
      queryBuilder.andWhere('invoice.status = :status', { status: filters.status });
    }

    if (filters?.clientName) {
      queryBuilder.andWhere('invoice.clientName ILIKE :clientName', {
        clientName: `%${filters.clientName}%`,
      });
    }

    if (filters?.startDate && filters?.endDate) {
      queryBuilder.andWhere('invoice.issueDate BETWEEN :startDate AND :endDate', {
        startDate: filters.startDate,
        endDate: filters.endDate,
      });
    }

    const validSortFields = ['createdAt', 'issueDate', 'dueDate', 'totalAmount'];
    const orderField = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
    queryBuilder.orderBy(`invoice.${orderField}`, sortOrder.toUpperCase() as 'ASC' | 'DESC');

    queryBuilder.skip(skip).take(limit);

    const [invoices, total] = await queryBuilder.getManyAndCount();

    return {
      data: invoices,
      meta: createPaginationMeta(page, limit, total),
    };
  }

  async findInvoice(id: string, companyId?: string): Promise<Invoice> {
    const query: any = { id };
    if (companyId) {
      query.companyId = companyId;
    }

    const invoice = await this.invoiceRepository.findOne({ where: query });

    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }

    return invoice;
  }

  async updateInvoice(id: string, companyId: string, data: Partial<Invoice>): Promise<Invoice> {
    const invoice = await this.findInvoice(id, companyId);

    // Recalculate totals if items changed
    if (data.items) {
      data.subtotal = data.items.reduce((sum, item) => sum + item.amount, 0);
      data.taxAmount = data.subtotal * (data.taxRate || invoice.taxRate) / 100;
      data.totalAmount = data.subtotal + data.taxAmount - (data.discountAmount || invoice.discountAmount || 0);
      data.amountDue = data.totalAmount - (invoice.amountPaid || 0);
    }

    Object.assign(invoice, data);
    return this.invoiceRepository.save(invoice);
  }

  async deleteInvoice(id: string, companyId: string): Promise<void> {
    const invoice = await this.findInvoice(id, companyId);
    await this.invoiceRepository.softDelete(id);
  }

  async recordPayment(
    id: string,
    companyId: string,
    payment: {
      amount: number;
      method: string;
      reference?: string;
      notes?: string;
    },
  ): Promise<Invoice> {
    const invoice = await this.findInvoice(id, companyId);

    const newPayment = {
      id: this.generateId(),
      ...payment,
      date: new Date(),
    };

    invoice.payments = [...(invoice.payments || []), newPayment];
    invoice.amountPaid = (invoice.amountPaid || 0) + payment.amount;
    invoice.amountDue = invoice.totalAmount - invoice.amountPaid;

    if (invoice.amountDue <= 0) {
      invoice.status = InvoiceStatus.PAID;
      invoice.paidDate = new Date();
    } else if (invoice.amountPaid > 0) {
      invoice.status = InvoiceStatus.PARTIAL;
    }

    return this.invoiceRepository.save(invoice);
  }

  async sendInvoice(id: string, companyId: string): Promise<Invoice> {
    const invoice = await this.findInvoice(id, companyId);
    
    invoice.status = InvoiceStatus.SENT;
    invoice.sentAt = new Date();

    // TODO: Send email with PDF attachment

    return this.invoiceRepository.save(invoice);
  }

  // Expense methods
  async createExpense(companyId: string, data: Partial<Expense>): Promise<Expense> {
    const expense = this.expenseRepository.create({
      companyId,
      ...data,
    });

    return this.expenseRepository.save(expense);
  }

  async findExpenses(
    companyId: string,
    paginationDto: PaginationDto,
    filters?: {
      status?: ExpenseStatus;
      category?: ExpenseCategory;
      startDate?: Date;
      endDate?: Date;
      submittedBy?: string;
    },
  ): Promise<PaginatedResponseDto<Expense>> {
    const { page, limit, sortBy, sortOrder } = paginationDto;
    const skip = (page - 1) * limit;

    const queryBuilder = this.expenseRepository
      .createQueryBuilder('expense')
      .where('expense.companyId = :companyId', { companyId })
      .andWhere('expense.deletedAt IS NULL');

    if (filters?.status) {
      queryBuilder.andWhere('expense.status = :status', { status: filters.status });
    }

    if (filters?.category) {
      queryBuilder.andWhere('expense.category = :category', { category: filters.category });
    }

    if (filters?.submittedBy) {
      queryBuilder.andWhere('expense.submittedBy = :submittedBy', {
        submittedBy: filters.submittedBy,
      });
    }

    if (filters?.startDate && filters?.endDate) {
      queryBuilder.andWhere('expense.date BETWEEN :startDate AND :endDate', {
        startDate: filters.startDate,
        endDate: filters.endDate,
      });
    }

    const validSortFields = ['createdAt', 'date', 'amount'];
    const orderField = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
    queryBuilder.orderBy(`expense.${orderField}`, sortOrder.toUpperCase() as 'ASC' | 'DESC');

    queryBuilder.skip(skip).take(limit);

    const [expenses, total] = await queryBuilder.getManyAndCount();

    return {
      data: expenses,
      meta: createPaginationMeta(page, limit, total),
    };
  }

  async findExpense(id: string, companyId?: string): Promise<Expense> {
    const query: any = { id };
    if (companyId) {
      query.companyId = companyId;
    }

    const expense = await this.expenseRepository.findOne({ where: query });

    if (!expense) {
      throw new NotFoundException('Expense not found');
    }

    return expense;
  }

  async updateExpense(id: string, companyId: string, data: Partial<Expense>): Promise<Expense> {
    const expense = await this.findExpense(id, companyId);
    Object.assign(expense, data);
    return this.expenseRepository.save(expense);
  }

  async deleteExpense(id: string, companyId: string): Promise<void> {
    const expense = await this.findExpense(id, companyId);
    await this.expenseRepository.softDelete(id);
  }

  async approveExpense(
    id: string,
    companyId: string,
    approvedBy: string,
  ): Promise<Expense> {
    const expense = await this.findExpense(id, companyId);
    
    expense.status = ExpenseStatus.APPROVED;
    expense.approvedBy = approvedBy;
    expense.approvedAt = new Date();

    return this.expenseRepository.save(expense);
  }

  async rejectExpense(id: string, companyId: string): Promise<Expense> {
    const expense = await this.findExpense(id, companyId);
    expense.status = ExpenseStatus.REJECTED;
    return this.expenseRepository.save(expense);
  }

  // Analytics
  async getDashboardStats(companyId: string): Promise<any> {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    // Invoice stats
    const totalInvoiced = await this.invoiceRepository
      .createQueryBuilder('invoice')
      .select('SUM(invoice.totalAmount)', 'total')
      .where('invoice.companyId = :companyId', { companyId })
      .andWhere('invoice.deletedAt IS NULL')
      .getRawOne();

    const totalPaid = await this.invoiceRepository
      .createQueryBuilder('invoice')
      .select('SUM(invoice.amountPaid)', 'total')
      .where('invoice.companyId = :companyId', { companyId })
      .andWhere('invoice.deletedAt IS NULL')
      .getRawOne();

    const overdueInvoices = await this.invoiceRepository
      .createQueryBuilder('invoice')
      .where('invoice.companyId = :companyId', { companyId })
      .andWhere('invoice.status IN (:...statuses)', {
        statuses: [InvoiceStatus.SENT, InvoiceStatus.VIEWED, InvoiceStatus.PARTIAL],
      })
      .andWhere('invoice.dueDate < :now', { now })
      .getMany();

    const overdueAmount = overdueInvoices.reduce(
      (sum, inv) => sum + parseFloat(inv.amountDue as any),
      0,
    );

    // Expense stats
    const totalExpenses = await this.expenseRepository
      .createQueryBuilder('expense')
      .select('SUM(expense.amount)', 'total')
      .where('expense.companyId = :companyId', { companyId })
      .andWhere('expense.status = :status', { status: ExpenseStatus.APPROVED })
      .andWhere('expense.deletedAt IS NULL')
      .getRawOne();

    const thisMonthExpenses = await this.expenseRepository
      .createQueryBuilder('expense')
      .select('SUM(expense.amount)', 'total')
      .where('expense.companyId = :companyId', { companyId })
      .andWhere('expense.status = :status', { status: ExpenseStatus.APPROVED })
      .andWhere('expense.date >= :startDate', { startDate: startOfMonth })
      .andWhere('expense.deletedAt IS NULL')
      .getRawOne();

    // Monthly revenue
    const monthlyRevenue = await this.invoiceRepository
      .createQueryBuilder('invoice')
      .select('SUM(invoice.amountPaid)', 'total')
      .where('invoice.companyId = :companyId', { companyId })
      .andWhere('invoice.paidDate >= :startDate', { startDate: startOfMonth })
      .andWhere('invoice.deletedAt IS NULL')
      .getRawOne();

    const lastMonthRevenue = await this.invoiceRepository
      .createQueryBuilder('invoice')
      .select('SUM(invoice.amountPaid)', 'total')
      .where('invoice.companyId = :companyId', { companyId })
      .andWhere('invoice.paidDate BETWEEN :startDate AND :endDate', {
        startDate: startOfLastMonth,
        endDate: endOfLastMonth,
      })
      .andWhere('invoice.deletedAt IS NULL')
      .getRawOne();

    return {
      invoices: {
        totalInvoiced: parseFloat(totalInvoiced?.total || 0),
        totalPaid: parseFloat(totalPaid?.total || 0),
        totalOutstanding:
          parseFloat(totalInvoiced?.total || 0) - parseFloat(totalPaid?.total || 0),
        overdueCount: overdueInvoices.length,
        overdueAmount,
      },
      expenses: {
        total: parseFloat(totalExpenses?.total || 0),
        thisMonth: parseFloat(thisMonthExpenses?.total || 0),
      },
      revenue: {
        thisMonth: parseFloat(monthlyRevenue?.total || 0),
        lastMonth: parseFloat(lastMonthRevenue?.total || 0),
        growth:
          parseFloat(lastMonthRevenue?.total || 0) > 0
            ? ((parseFloat(monthlyRevenue?.total || 0) -
                parseFloat(lastMonthRevenue?.total || 0)) /
                parseFloat(lastMonthRevenue?.total || 0)) *
              100
            : 0,
      },
      profit: {
        total: parseFloat(totalPaid?.total || 0) - parseFloat(totalExpenses?.total || 0),
        thisMonth:
          parseFloat(monthlyRevenue?.total || 0) -
          parseFloat(thisMonthExpenses?.total || 0),
      },
    };
  }

  async getCashflowForecast(companyId: string, months: number = 3): Promise<any> {
    // Simplified forecast based on historical data
    const stats = await this.getDashboardStats(companyId);
    const avgMonthlyRevenue = stats.revenue.thisMonth;
    const avgMonthlyExpenses = stats.expenses.thisMonth;

    const forecast = [];
    for (let i = 1; i <= months; i++) {
      const date = new Date();
      date.setMonth(date.getMonth() + i);
      
      forecast.push({
        month: date.toLocaleString('default', { month: 'long', year: 'numeric' }),
        predictedRevenue: avgMonthlyRevenue,
        predictedExpenses: avgMonthlyExpenses,
        predictedProfit: avgMonthlyRevenue - avgMonthlyExpenses,
      });
    }

    return {
      forecast,
      assumptions: [
        'Based on current month performance',
        'Assumes consistent business conditions',
        'Does not account for seasonal variations',
      ],
    };
  }

  private async generateInvoiceNumber(companyId: string): Promise<string> {
    const count = await this.invoiceRepository.count({ where: { companyId } });
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `INV-${year}${month}-${String(count + 1).padStart(4, '0')}`;
  }

  private generateId(): string {
    return Math.random().toString(36).substring(2, 15);
  }
}
