import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Project, ProjectStatus } from '@modules/projects/entities/project.entity';
import { Task, TaskStatus } from '@modules/tasks/entities/task.entity';
import { User } from '@modules/users/entities/user.entity';
import { Company } from '@modules/companies/entities/company.entity';
import { Invoice, InvoiceStatus } from '@modules/finance/entities/invoice.entity';
import { Expense, ExpenseStatus } from '@modules/finance/entities/expense.entity';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
    @InjectRepository(Invoice)
    private readonly invoiceRepository: Repository<Invoice>,
    @InjectRepository(Expense)
    private readonly expenseRepository: Repository<Expense>,
  ) {}

  async getExecutiveDashboard(companyId: string): Promise<any> {
    const [
      projectStats,
      taskStats,
      financeStats,
      teamStats,
      recentActivity,
      upcomingDeadlines,
    ] = await Promise.all([
      this.getProjectStats(companyId),
      this.getTaskStats(companyId),
      this.getFinanceStats(companyId),
      this.getTeamStats(companyId),
      this.getRecentActivity(companyId),
      this.getUpcomingDeadlines(companyId),
    ]);

    return {
      summary: {
        projects: projectStats,
        tasks: taskStats,
        finance: financeStats,
        team: teamStats,
      },
      recentActivity,
      upcomingDeadlines,
      alerts: this.generateAlerts(projectStats, taskStats, financeStats),
    };
  }

  async getProjectDashboard(companyId: string): Promise<any> {
    const projects = await this.projectRepository.find({
      where: { companyId },
      order: { updatedAt: 'DESC' },
      take: 10,
    });

    const projectStats = await this.projectRepository
      .createQueryBuilder('project')
      .select('project.status', 'status')
      .addCount('project.id', 'count')
      .where('project.companyId = :companyId', { companyId })
      .andWhere('project.deletedAt IS NULL')
      .groupBy('project.status')
      .getRawMany();

    const atRiskProjects = projects.filter(
      (p) => p.riskLevel === 'high' || (p.endDate && p.endDate < new Date() && p.progress < 100),
    );

    return {
      total: projects.length,
      byStatus: projectStats,
      atRisk: atRiskProjects.length,
      recent: projects.slice(0, 5),
      list: projects,
    };
  }

  async getTeamDashboard(companyId: string): Promise<any> {
    const members = await this.userRepository
      .createQueryBuilder('user')
      .innerJoin('user.companyMemberships', 'membership')
      .where('membership.companyId = :companyId', { companyId })
      .getMany();

    const memberStats = await Promise.all(
      members.map(async (member) => {
        const tasks = await this.taskRepository.find({
          where: { assigneeId: member.id },
        });

        const completed = tasks.filter((t) => t.status === TaskStatus.DONE).length;
        const inProgress = tasks.filter((t) => t.status === TaskStatus.IN_PROGRESS).length;
        const overdue = tasks.filter(
          (t) => t.dueDate && t.dueDate < new Date() && t.status !== TaskStatus.DONE,
        ).length;

        return {
          id: member.id,
          name: `${member.firstName} ${member.lastName}`,
          avatar: member.avatarUrl,
          totalTasks: tasks.length,
          completed,
          inProgress,
          overdue,
          completionRate: tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0,
        };
      }),
    );

    return {
      totalMembers: members.length,
      members: memberStats.sort((a, b) => b.completionRate - a.completionRate),
      topPerformers: memberStats.slice(0, 5),
    };
  }

  async getFinanceDashboard(companyId: string): Promise<any> {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [invoices, expenses, monthlyRevenue] = await Promise.all([
      this.invoiceRepository.find({
        where: { companyId },
        order: { createdAt: 'DESC' },
        take: 10,
      }),
      this.expenseRepository.find({
        where: { companyId, status: ExpenseStatus.APPROVED },
        order: { date: 'DESC' },
        take: 10,
      }),
      this.invoiceRepository
        .createQueryBuilder('invoice')
        .select('SUM(invoice.amountPaid)', 'total')
        .where('invoice.companyId = :companyId', { companyId })
        .andWhere('invoice.paidDate >= :startDate', { startDate: startOfMonth })
        .getRawOne(),
    ]);

    const totalInvoiced = invoices.reduce((sum, inv) => sum + parseFloat(inv.totalAmount as any), 0);
    const totalPaid = invoices.reduce((sum, inv) => sum + parseFloat(inv.amountPaid as any), 0);
    const totalExpenses = expenses.reduce((sum, exp) => sum + parseFloat(exp.amount as any), 0);

    const outstanding = invoices.filter(
      (inv) => inv.status === InvoiceStatus.SENT || inv.status === InvoiceStatus.PARTIAL,
    );

    return {
      summary: {
        totalInvoiced,
        totalPaid,
        totalOutstanding: totalInvoiced - totalPaid,
        totalExpenses,
        profit: totalPaid - totalExpenses,
        monthlyRevenue: parseFloat(monthlyRevenue?.total || 0),
      },
      invoices: {
        recent: invoices,
        outstanding: outstanding.length,
        overdue: invoices.filter((inv) => inv.status === InvoiceStatus.OVERDUE).length,
      },
      expenses: {
        recent: expenses,
        byCategory: await this.getExpensesByCategory(companyId),
      },
    };
  }

  async getMyTasks(userId: string, companyId: string): Promise<any> {
    const tasks = await this.taskRepository.find({
      where: { assigneeId: userId, project: { companyId } },
      relations: ['project'],
      order: { dueDate: 'ASC' },
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return {
      total: tasks.length,
      byStatus: {
        todo: tasks.filter((t) => t.status === TaskStatus.TODO).length,
        inProgress: tasks.filter((t) => t.status === TaskStatus.IN_PROGRESS).length,
        inReview: tasks.filter((t) => t.status === TaskStatus.IN_REVIEW).length,
        done: tasks.filter((t) => t.status === TaskStatus.DONE).length,
      },
      upcoming: tasks.filter((t) => t.status !== TaskStatus.DONE).slice(0, 10),
      dueToday: tasks.filter(
        (t) =>
          t.dueDate &&
          new Date(t.dueDate).toDateString() === today.toDateString() &&
          t.status !== TaskStatus.DONE,
      ),
      overdue: tasks.filter(
        (t) => t.dueDate && new Date(t.dueDate) < today && t.status !== TaskStatus.DONE,
      ),
    };
  }

  private async getProjectStats(companyId: string): Promise<any> {
    const total = await this.projectRepository.count({ where: { companyId } });
    
    const active = await this.projectRepository.count({
      where: { companyId, status: ProjectStatus.ACTIVE },
    });

    const completed = await this.projectRepository.count({
      where: { companyId, status: ProjectStatus.COMPLETED },
    });

    const overdue = await this.projectRepository
      .createQueryBuilder('project')
      .where('project.companyId = :companyId', { companyId })
      .andWhere('project.endDate < :now', { now: new Date() })
      .andWhere('project.status NOT IN (:...statuses)', {
        statuses: [ProjectStatus.COMPLETED, ProjectStatus.CANCELLED],
      })
      .getCount();

    return { total, active, completed, overdue };
  }

  private async getTaskStats(companyId: string): Promise<any> {
    const tasks = await this.taskRepository.find({
      where: { project: { companyId } },
    });

    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === TaskStatus.DONE).length;
    const overdue = tasks.filter(
      (t) => t.dueDate && t.dueDate < new Date() && t.status !== TaskStatus.DONE,
    ).length;

    return {
      total,
      completed,
      overdue,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
    };
  }

  private async getFinanceStats(companyId: string): Promise<any> {
    const invoices = await this.invoiceRepository.find({ where: { companyId } });
    const expenses = await this.expenseRepository.find({
      where: { companyId, status: ExpenseStatus.APPROVED },
    });

    const totalRevenue = invoices.reduce(
      (sum, inv) => sum + parseFloat(inv.amountPaid as any),
      0,
    );
    const totalExpenses = expenses.reduce(
      (sum, exp) => sum + parseFloat(exp.amount as any),
      0,
    );

    return {
      revenue: totalRevenue,
      expenses: totalExpenses,
      profit: totalRevenue - totalExpenses,
      outstanding: invoices
        .filter((inv) => inv.status !== InvoiceStatus.PAID && inv.status !== InvoiceStatus.CANCELLED)
        .reduce((sum, inv) => sum + parseFloat(inv.amountDue as any), 0),
    };
  }

  private async getTeamStats(companyId: string): Promise<any> {
    const count = await this.userRepository
      .createQueryBuilder('user')
      .innerJoin('user.companyMemberships', 'membership')
      .where('membership.companyId = :companyId', { companyId })
      .getCount();

    const activeToday = await this.userRepository
      .createQueryBuilder('user')
      .innerJoin('user.companyMemberships', 'membership')
      .where('membership.companyId = :companyId', { companyId })
      .andWhere('user.lastLoginAt >= :today', {
        today: new Date(Date.now() - 24 * 60 * 60 * 1000),
      })
      .getCount();

    return {
      total: count,
      activeToday,
      utilization: count > 0 ? Math.round((activeToday / count) * 100) : 0,
    };
  }

  private async getRecentActivity(companyId: string): Promise<any[]> {
    // Combine recent activities from different sources
    const recentTasks = await this.taskRepository.find({
      where: { project: { companyId } },
      order: { updatedAt: 'DESC' },
      take: 5,
      relations: ['assignee', 'project'],
    });

    return recentTasks.map((task) => ({
      type: 'task',
      title: task.title,
      user: task.assignee?.firstName + ' ' + task.assignee?.lastName,
      project: task.project?.name,
      timestamp: task.updatedAt,
    }));
  }

  private async getUpcomingDeadlines(companyId: string): Promise<any[]> {
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);

    const tasks = await this.taskRepository.find({
      where: {
        project: { companyId },
        dueDate: Between(new Date(), nextWeek),
        status: Not(TaskStatus.DONE),
      },
      relations: ['assignee', 'project'],
      order: { dueDate: 'ASC' },
      take: 10,
    });

    return tasks.map((task) => ({
      id: task.id,
      title: task.title,
      dueDate: task.dueDate,
      assignee: task.assignee?.firstName + ' ' + task.assignee?.lastName,
      project: task.project?.name,
    }));
  }

  private async getExpensesByCategory(companyId: string): Promise<any[]> {
    return this.expenseRepository
      .createQueryBuilder('expense')
      .select('expense.category', 'category')
      .addSelect('SUM(expense.amount)', 'total')
      .where('expense.companyId = :companyId', { companyId })
      .andWhere('expense.status = :status', { status: ExpenseStatus.APPROVED })
      .groupBy('expense.category')
      .getRawMany();
  }

  private generateAlerts(projectStats: any, taskStats: any, financeStats: any): any[] {
    const alerts = [];

    if (projectStats.overdue > 0) {
      alerts.push({
        type: 'warning',
        message: `${projectStats.overdue} project(s) are overdue`,
        action: '/projects?filter=overdue',
      });
    }

    if (taskStats.overdue > 0) {
      alerts.push({
        type: 'warning',
        message: `${taskStats.overdue} task(s) are overdue`,
        action: '/tasks?filter=overdue',
      });
    }

    if (financeStats.outstanding > 1000) {
      alerts.push({
        type: 'info',
        message: `$${financeStats.outstanding.toFixed(2)} in outstanding invoices`,
        action: '/finance/invoices',
      });
    }

    return alerts;
  }
}
