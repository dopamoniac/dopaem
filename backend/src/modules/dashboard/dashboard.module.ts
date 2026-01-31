import { Module } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';
import { ProjectsModule } from '@modules/projects/projects.module';
import { TasksModule } from '@modules/tasks/tasks.module';
import { FinanceModule } from '@modules/finance/finance.module';
import { UsersModule } from '@modules/users/users.module';
import { CompaniesModule } from '@modules/companies/companies.module';
import { AiModule } from '@modules/ai/ai.module';

@Module({
  imports: [
    ProjectsModule,
    TasksModule,
    FinanceModule,
    UsersModule,
    CompaniesModule,
    AiModule,
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
  exports: [DashboardService],
})
export class DashboardModule {}
