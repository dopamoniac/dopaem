import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan, MoreThan, In, Between } from 'typeorm';
import { Task, TaskStatus, TaskPriority, TaskType } from './entities/task.entity';
import { PaginationDto, createPaginationMeta } from '@shared/dto/pagination.dto';
import { PaginatedResponseDto } from '@shared/dto/paginated-response.dto';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,
  ) {}

  async create(projectId: string, data: Partial<Task>, createdBy: string): Promise<Task> {
    const task = this.taskRepository.create({
      projectId,
      createdBy,
      ...data,
    });

    return this.taskRepository.save(task);
  }

  async findAll(
    projectId: string,
    paginationDto: PaginationDto,
    filters?: {
      status?: TaskStatus | TaskStatus[];
      priority?: TaskPriority;
      assigneeId?: string;
      type?: TaskType;
      dueBefore?: Date;
      dueAfter?: Date;
    },
  ): Promise<PaginatedResponseDto<Task>> {
    const { page, limit, search, sortBy, sortOrder } = paginationDto;
    const skip = (page - 1) * limit;

    const queryBuilder = this.taskRepository
      .createQueryBuilder('task')
      .leftJoinAndSelect('task.assignee', 'assignee')
      .where('task.projectId = :projectId', { projectId })
      .andWhere('task.deletedAt IS NULL');

    if (filters?.status) {
      if (Array.isArray(filters.status)) {
        queryBuilder.andWhere('task.status IN (:...status)', { status: filters.status });
      } else {
        queryBuilder.andWhere('task.status = :status', { status: filters.status });
      }
    }

    if (filters?.priority) {
      queryBuilder.andWhere('task.priority = :priority', { priority: filters.priority });
    }

    if (filters?.assigneeId) {
      queryBuilder.andWhere('task.assigneeId = :assigneeId', { assigneeId: filters.assigneeId });
    }

    if (filters?.type) {
      queryBuilder.andWhere('task.type = :type', { type: filters.type });
    }

    if (filters?.dueBefore) {
      queryBuilder.andWhere('task.dueDate <= :dueBefore', { dueBefore: filters.dueBefore });
    }

    if (filters?.dueAfter) {
      queryBuilder.andWhere('task.dueDate >= :dueAfter', { dueAfter: filters.dueAfter });
    }

    if (search) {
      queryBuilder.andWhere(
        '(task.title ILIKE :search OR task.description ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    const validSortFields = ['createdAt', 'updatedAt', 'dueDate', 'priority', 'position'];
    const orderField = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
    queryBuilder.orderBy(`task.${orderField}`, sortOrder.toUpperCase() as 'ASC' | 'DESC');

    queryBuilder.skip(skip).take(limit);

    const [tasks, total] = await queryBuilder.getManyAndCount();

    return {
      data: tasks,
      meta: createPaginationMeta(page, limit, total),
    };
  }

  async findOne(id: string, projectId?: string): Promise<Task> {
    const query: any = { id };
    if (projectId) {
      query.projectId = projectId;
    }

    const task = await this.taskRepository.findOne({
      where: query,
      relations: ['assignee', 'creator'],
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    return task;
  }

  async update(id: string, projectId: string, data: Partial<Task>): Promise<Task> {
    const task = await this.findOne(id, projectId);

    // Handle status change
    if (data.status && data.status !== task.status) {
      if (data.status === TaskStatus.DONE) {
        data.completedAt = new Date();
      } else if (data.status !== TaskStatus.DONE && task.status === TaskStatus.DONE) {
        data.completedAt = null;
      }
    }

    Object.assign(task, data);
    return this.taskRepository.save(task);
  }

  async remove(id: string, projectId: string): Promise<void> {
    const task = await this.findOne(id, projectId);
    await this.taskRepository.softDelete(id);
  }

  // Bulk operations
  async bulkUpdate(
    projectId: string,
    taskIds: string[],
    data: Partial<Task>,
  ): Promise<Task[]> {
    const tasks = await this.taskRepository.find({
      where: { projectId, id: In(taskIds) },
    });

    for (const task of tasks) {
      Object.assign(task, data);
    }

    return this.taskRepository.save(tasks);
  }

  async bulkDelete(projectId: string, taskIds: string[]): Promise<void> {
    await this.taskRepository.softDelete({
      projectId,
      id: In(taskIds),
    });
  }

  // Position/reordering
  async reorder(projectId: string, taskId: string, newPosition: number): Promise<Task> {
    const task = await this.findOne(taskId, projectId);
    
    // Update positions of other tasks
    if (newPosition > task.position) {
      await this.taskRepository
        .createQueryBuilder()
        .update(Task)
        .set({ position: () => 'position - 1' })
        .where('projectId = :projectId', { projectId })
        .andWhere('status = :status', { status: task.status })
        .andWhere('position > :oldPosition AND position <= :newPosition', {
          oldPosition: task.position,
          newPosition,
        })
        .execute();
    } else if (newPosition < task.position) {
      await this.taskRepository
        .createQueryBuilder()
        .update(Task)
        .set({ position: () => 'position + 1' })
        .where('projectId = :projectId', { projectId })
        .andWhere('status = :status', { status: task.status })
        .andWhere('position >= :newPosition AND position < :oldPosition', {
          oldPosition: task.position,
          newPosition,
        })
        .execute();
    }

    task.position = newPosition;
    return this.taskRepository.save(task);
  }

  // Move to different status (Kanban)
  async moveStatus(
    projectId: string,
    taskId: string,
    newStatus: TaskStatus,
    newPosition?: number,
  ): Promise<Task> {
    const task = await this.findOne(taskId, projectId);
    
    const oldStatus = task.status;
    task.status = newStatus;
    
    if (newStatus === TaskStatus.DONE) {
      task.completedAt = new Date();
    } else if (oldStatus === TaskStatus.DONE) {
      task.completedAt = null;
    }

    if (newPosition !== undefined) {
      task.position = newPosition;
    }

    return this.taskRepository.save(task);
  }

  // Time tracking
  async addTimeEntry(
    taskId: string,
    projectId: string,
    entry: {
      userId: string;
      startTime: Date;
      endTime: Date;
      description: string;
      billable: boolean;
    },
  ): Promise<Task> {
    const task = await this.findOne(taskId, projectId);
    
    const duration = Math.round(
      (new Date(entry.endTime).getTime() - new Date(entry.startTime).getTime()) / 1000 / 60,
    ); // minutes

    const timeEntry = {
      id: this.generateId(),
      ...entry,
      duration,
    };

    task.timeEntries = [...(task.timeEntries || []), timeEntry];
    task.actualHours = (task.actualHours || 0) + duration / 60;

    return this.taskRepository.save(task);
  }

  // Statistics
  async getProjectStats(projectId: string): Promise<any> {
    const total = await this.taskRepository.count({ where: { projectId } });
    
    const byStatus = await this.taskRepository
      .createQueryBuilder('task')
      .select('task.status', 'status')
      .addCount('task.id', 'count')
      .where('task.projectId = :projectId', { projectId })
      .andWhere('task.deletedAt IS NULL')
      .groupBy('task.status')
      .getRawMany();

    const byPriority = await this.taskRepository
      .createQueryBuilder('task')
      .select('task.priority', 'priority')
      .addCount('task.id', 'count')
      .where('task.projectId = :projectId', { projectId })
      .andWhere('task.deletedAt IS NULL')
      .groupBy('task.priority')
      .getRawMany();

    const completed = await this.taskRepository.count({
      where: { projectId, status: TaskStatus.DONE },
    });

    const overdue = await this.taskRepository.count({
      where: {
        projectId,
        dueDate: LessThan(new Date()),
        status: In([TaskStatus.BACKLOG, TaskStatus.TODO, TaskStatus.IN_PROGRESS, TaskStatus.IN_REVIEW]),
      },
    });

    const totalHours = await this.taskRepository
      .createQueryBuilder('task')
      .select('SUM(task.actualHours)', 'total')
      .where('task.projectId = :projectId', { projectId })
      .getRawOne();

    return {
      total,
      completed,
      overdue,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
      byStatus,
      byPriority,
      totalHours: parseFloat(totalHours?.total || 0),
    };
  }

  async getUserTasks(
    userId: string,
    filters?: {
      status?: TaskStatus[];
      dueBefore?: Date;
    },
  ): Promise<Task[]> {
    const query: any = {
      assigneeId: userId,
      deletedAt: null,
    };

    if (filters?.status) {
      query.status = In(filters.status);
    }

    if (filters?.dueBefore) {
      query.dueDate = LessThan(filters.dueBefore);
    }

    return this.taskRepository.find({
      where: query,
      order: { dueDate: 'ASC', priority: 'DESC' },
      relations: ['project'],
    });
  }

  async getOverdueTasks(projectId: string): Promise<Task[]> {
    return this.taskRepository.find({
      where: {
        projectId,
        dueDate: LessThan(new Date()),
        status: In([TaskStatus.BACKLOG, TaskStatus.TODO, TaskStatus.IN_PROGRESS]),
      },
      order: { dueDate: 'ASC' },
      relations: ['assignee'],
    });
  }

  async getTasksDueSoon(projectId: string, days: number = 3): Promise<Task[]> {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + days);

    return this.taskRepository.find({
      where: {
        projectId,
        dueDate: Between(new Date(), futureDate),
        status: In([TaskStatus.BACKLOG, TaskStatus.TODO, TaskStatus.IN_PROGRESS]),
      },
      order: { dueDate: 'ASC' },
      relations: ['assignee'],
    });
  }

  private generateId(): string {
    return Math.random().toString(36).substring(2, 15);
  }
}
