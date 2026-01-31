import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, LessThan } from 'typeorm';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { Project, ProjectStatus } from '@modules/projects/entities/project.entity';
import { Task, TaskStatus } from '@modules/tasks/entities/task.entity';
import { User } from '@modules/users/entities/user.entity';
import { Company } from '@modules/companies/entities/company.entity';

interface AIQueryResponse {
  answer: string;
  confidence: number;
  sources?: string[];
  suggestions?: string[];
  data?: any;
}

interface ProjectInsights {
  delayRisk: number;
  budgetRisk: number;
  resourceRisk: number;
  recommendations: string[];
  predictedCompletionDate?: Date;
}

interface TeamInsights {
  productivity: number;
  workloadBalance: number;
  burnoutRisk: { userId: string; risk: number }[];
  recommendations: string[];
}

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private readonly openaiApiKey: string;
  private readonly openaiModel: string;
  private readonly maxTokens: number;
  private readonly temperature: number;

  constructor(
    private readonly configService: ConfigService,
    private readonly httpService: HttpService,
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
  ) {
    this.openaiApiKey = this.configService.get<string>('ai.openaiApiKey');
    this.openaiModel = this.configService.get<string>('ai.openaiModel', 'gpt-4-turbo-preview');
    this.maxTokens = this.configService.get<number>('ai.openaiMaxTokens', 2000);
    this.temperature = this.configService.get<number>('ai.openaiTemperature', 0.7);
  }

  async processNaturalLanguageQuery(
    query: string,
    companyId: string,
    userId: string,
  ): Promise<AIQueryResponse> {
    try {
      // Gather context data
      const context = await this.gatherContext(companyId);

      // Build prompt
      const prompt = this.buildQueryPrompt(query, context);

      // Call OpenAI
      const response = await this.callOpenAI(prompt);

      // Parse and structure response
      return this.parseQueryResponse(response, query, context);
    } catch (error) {
      this.logger.error(`AI query failed: ${error.message}`, error.stack);
      return {
        answer: "I'm sorry, I couldn't process your query at the moment. Please try again later.",
        confidence: 0,
      };
    }
  }

  async analyzeProject(projectId: string, companyId: string): Promise<ProjectInsights> {
    const project = await this.projectRepository.findOne({
      where: { id: projectId, companyId },
      relations: ['members', 'members.user'],
    });

    if (!project) {
      throw new Error('Project not found');
    }

    const tasks = await this.taskRepository.find({
      where: { projectId },
    });

    const completedTasks = tasks.filter((t) => t.status === TaskStatus.DONE);
    const inProgressTasks = tasks.filter((t) => t.status === TaskStatus.IN_PROGRESS);
    const overdueTasks = tasks.filter(
      (t) => t.dueDate && t.dueDate < new Date() && t.status !== TaskStatus.DONE,
    );

    // Calculate metrics
    const completionRate = tasks.length > 0 ? completedTasks.length / tasks.length : 0;
    const overdueRate = tasks.length > 0 ? overdueTasks.length / tasks.length : 0;
    const budgetUtilization = project.budget ? project.actualCost / project.budget : 0;

    // Calculate delay risk
    let delayRisk = 0;
    if (project.endDate) {
      const daysRemaining = Math.ceil(
        (project.endDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24),
      );
      const workRemaining = 1 - completionRate;
      
      if (daysRemaining <= 0 && workRemaining > 0) {
        delayRisk = 1;
      } else if (daysRemaining > 0) {
        const expectedProgress = 1 - daysRemaining / this.getProjectDuration(project);
        delayRisk = Math.max(0, expectedProgress - completionRate);
      }
    }

    // Generate recommendations
    const recommendations: string[] = [];

    if (delayRisk > 0.5) {
      recommendations.push(
        `Project is at high risk of delay. Consider adding more resources or extending the deadline.`,
      );
    }

    if (budgetUtilization > 0.8) {
      recommendations.push(
        `Budget is ${Math.round(budgetUtilization * 100)}% utilized. Review expenses to avoid overruns.`,
      );
    }

    if (overdueRate > 0.2) {
      recommendations.push(
        `${overdueTasks.length} tasks are overdue. Prioritize critical path items.`,
      );
    }

    if (inProgressTasks.length > completedTasks.length * 2) {
      recommendations.push(
        `Many tasks in progress but few completed. Consider focusing team efforts to complete ongoing work.`,
      );
    }

    // Predict completion date
    let predictedCompletionDate: Date | undefined;
    if (completionRate > 0 && project.startDate) {
      const elapsedDays =
        (Date.now() - project.startDate.getTime()) / (1000 * 60 * 60 * 24);
      const daysPerPercent = elapsedDays / (completionRate * 100);
      const remainingPercent = (1 - completionRate) * 100;
      const remainingDays = daysPerPercent * remainingPercent;
      predictedCompletionDate = new Date(Date.now() + remainingDays * 24 * 60 * 60 * 1000);
    }

    return {
      delayRisk: Math.round(delayRisk * 100),
      budgetRisk: Math.round(Math.max(0, budgetUtilization - 0.8) * 500),
      resourceRisk: Math.round(overdueRate * 100),
      recommendations,
      predictedCompletionDate,
    };
  }

  async analyzeTeam(companyId: string): Promise<TeamInsights> {
    const members = await this.userRepository.find({
      where: { companyMemberships: { companyId } },
      relations: ['assignedTasks'],
    });

    const productivityScores: number[] = [];
    const workloadScores: number[] = [];
    const burnoutRisks: { userId: string; risk: number }[] = [];

    for (const member of members) {
      const tasks = member.assignedTasks || [];
      const completedTasks = tasks.filter((t) => t.status === TaskStatus.DONE);
      const overdueTasks = tasks.filter(
        (t) => t.dueDate && t.dueDate < new Date() && t.status !== TaskStatus.DONE,
      );

      // Productivity score
      const productivity =
        tasks.length > 0 ? (completedTasks.length / tasks.length) * 100 : 0;
      productivityScores.push(productivity);

      // Workload score (tasks per member)
      workloadScores.push(tasks.length);

      // Burnout risk
      let burnoutRisk = 0;
      if (tasks.length > 10) burnoutRisk += 20;
      if (overdueTasks.length > 3) burnoutRisk += 30;
      if (productivity < 30 && tasks.length > 5) burnoutRisk += 25;
      
      burnoutRisks.push({ userId: member.id, risk: Math.min(100, burnoutRisk) });
    }

    const avgProductivity =
      productivityScores.reduce((a, b) => a + b, 0) / productivityScores.length || 0;
    
    const avgWorkload =
      workloadScores.reduce((a, b) => a + b, 0) / workloadScores.length || 0;
    
    const workloadVariance =
      workloadScores.reduce((sum, score) => sum + Math.pow(score - avgWorkload, 2), 0) /
      workloadScores.length || 0;
    
    const workloadBalance = Math.max(0, 100 - workloadVariance * 10);

    // Generate recommendations
    const recommendations: string[] = [];

    const highBurnoutRisk = burnoutRisks.filter((b) => b.risk > 50);
    if (highBurnoutRisk.length > 0) {
      recommendations.push(
        `${highBurnoutRisk.length} team members show signs of high burnout risk. Consider redistributing workload.`,
      );
    }

    if (workloadBalance < 60) {
      recommendations.push(
        `Workload is unevenly distributed. Consider rebalancing tasks across the team.`,
      );
    }

    if (avgProductivity < 50) {
      recommendations.push(
        `Team productivity is below 50%. Review blockers and provide additional support.`,
      );
    }

    return {
      productivity: Math.round(avgProductivity),
      workloadBalance: Math.round(workloadBalance),
      burnoutRisk: burnoutRisks,
      recommendations,
    };
  }

  async predictRevenue(companyId: string, months: number = 3): Promise<any> {
    // This would integrate with finance module
    // For now, return a placeholder
    return {
      predictions: Array.from({ length: months }, (_, i) => ({
        month: new Date(Date.now() + i * 30 * 24 * 60 * 60 * 1000).toLocaleString('default', {
          month: 'long',
          year: 'numeric',
        }),
        predictedRevenue: 0,
        confidence: 0,
      })),
      trend: 'stable',
      factors: ['Insufficient historical data'],
    };
  }

  async generateDailySummary(companyId: string): Promise<string> {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    const completedYesterday = await this.taskRepository.count({
      where: {
        project: { companyId },
        completedAt: Between(yesterday, new Date()),
      },
    });

    const overdueTasks = await this.taskRepository.find({
      where: {
        project: { companyId },
        dueDate: LessThan(new Date()),
        status: LessThan(TaskStatus.DONE),
      },
      take: 5,
    });

    const upcomingDeadlines = await this.taskRepository.find({
      where: {
        project: { companyId },
        dueDate: Between(new Date(), new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)),
        status: LessThan(TaskStatus.DONE),
      },
      take: 5,
    });

    let summary = `## Daily Summary\n\n`;
    summary += `**Tasks completed yesterday:** ${completedYesterday}\n\n`;

    if (overdueTasks.length > 0) {
      summary += `**Overdue tasks requiring attention:**\n`;
      overdueTasks.forEach((task) => {
        summary += `- ${task.title}\n`;
      });
      summary += `\n`;
    }

    if (upcomingDeadlines.length > 0) {
      summary += `**Upcoming deadlines (next 3 days):**\n`;
      upcomingDeadlines.forEach((task) => {
        summary += `- ${task.title} (Due: ${task.dueDate?.toLocaleDateString()})\n`;
      });
    }

    return summary;
  }

  async suggestTaskAssignment(
    taskId: string,
    companyId: string,
  ): Promise<{ userId: string; confidence: number; reason: string }[]> {
    const task = await this.taskRepository.findOne({
      where: { id: taskId, project: { companyId } },
    });

    if (!task) {
      throw new Error('Task not found');
    }

    // Get team members
    const members = await this.userRepository.find({
      where: { companyMemberships: { companyId } },
      relations: ['assignedTasks'],
    });

    const suggestions: { userId: string; confidence: number; reason: string }[] = [];

    for (const member of members) {
      const tasks = member.assignedTasks || [];
      const activeTasks = tasks.filter(
        (t) => t.status !== TaskStatus.DONE && t.status !== TaskStatus.CANCELLED,
      );
      const completedTasks = tasks.filter((t) => t.status === TaskStatus.DONE);

      let confidence = 50;
      let reasons: string[] = [];

      // Lower workload = higher confidence
      if (activeTasks.length < 3) {
        confidence += 20;
        reasons.push('Low current workload');
      } else if (activeTasks.length > 8) {
        confidence -= 20;
        reasons.push('High current workload');
      }

      // Good completion rate
      const completionRate =
        tasks.length > 0 ? completedTasks.length / tasks.length : 0;
      if (completionRate > 0.7) {
        confidence += 15;
        reasons.push('Strong completion rate');
      }

      // Check for similar completed tasks (simplified)
      const similarTasks = completedTasks.filter((t) =>
        task.title.toLowerCase().includes(t.title.toLowerCase()),
      );
      if (similarTasks.length > 0) {
        confidence += 15;
        reasons.push('Experience with similar tasks');
      }

      suggestions.push({
        userId: member.id,
        confidence: Math.max(0, Math.min(100, confidence)),
        reason: reasons.join(', ') || 'General availability',
      });
    }

    return suggestions.sort((a, b) => b.confidence - a.confidence).slice(0, 3);
  }

  private async gatherContext(companyId: string): Promise<any> {
    const [projects, tasks, members] = await Promise.all([
      this.projectRepository.find({
        where: { companyId },
        take: 10,
      }),
      this.taskRepository.find({
        where: { project: { companyId } },
        take: 20,
      }),
      this.userRepository.find({
        where: { companyMemberships: { companyId } },
        take: 10,
      }),
    ]);

    return {
      projects: projects.map((p) => ({
        name: p.name,
        status: p.status,
        progress: p.progress,
        endDate: p.endDate,
      })),
      tasks: tasks.map((t) => ({
        title: t.title,
        status: t.status,
        priority: t.priority,
        dueDate: t.dueDate,
      })),
      teamSize: members.length,
    };
  }

  private buildQueryPrompt(query: string, context: any): string {
    return `You are Dopaem AI, an intelligent assistant for a project management platform. 

Current company context:
- Active projects: ${context.projects.length}
- Recent tasks: ${context.tasks.length}
- Team size: ${context.teamSize}

Projects overview:
${context.projects.map((p) => `- ${p.name}: ${p.status} (${p.progress}% complete)`).join('\n')}

User query: "${query}"

Please provide a helpful, professional response. If the query asks for specific data, summarize it clearly. If it's a general question, provide relevant insights based on the context.`;
  }

  private async callOpenAI(prompt: string): Promise<string> {
    if (!this.openaiApiKey) {
      throw new Error('OpenAI API key not configured');
    }

    const response = await firstValueFrom(
      this.httpService.post(
        'https://api.openai.com/v1/chat/completions',
        {
          model: this.openaiModel,
          messages: [{ role: 'user', content: prompt }],
          max_tokens: this.maxTokens,
          temperature: this.temperature,
        },
        {
          headers: {
            Authorization: `Bearer ${this.openaiApiKey}`,
            'Content-Type': 'application/json',
          },
        },
      ),
    );

    return response.data.choices[0]?.message?.content || '';
  }

  private parseQueryResponse(
    response: string,
    query: string,
    context: any,
  ): AIQueryResponse {
    // Simple parsing - in production, use more sophisticated NLP
    const hasData = query.toLowerCase().includes('how many') ||
      query.toLowerCase().includes('what is') ||
      query.toLowerCase().includes('show me');

    return {
      answer: response,
      confidence: 0.85,
      suggestions: hasData
        ? ['Would you like to see more details?', 'Can I help with anything else?']
        : undefined,
    };
  }

  private getProjectDuration(project: Project): number {
    if (!project.startDate || !project.endDate) return 30; // default 30 days
    return Math.ceil(
      (project.endDate.getTime() - project.startDate.getTime()) / (1000 * 60 * 60 * 24),
    );
  }
}
