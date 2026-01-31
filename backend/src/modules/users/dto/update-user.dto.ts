import { PartialType } from '@nestjs/swagger';
import { CreateUserDto } from './create-user.dto';
import { IsOptional, IsObject, IsBoolean } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateUserDto extends PartialType(CreateUserDto) {
  @ApiPropertyOptional({ description: 'Notification preferences' })
  @IsOptional()
  @IsObject()
  notificationPreferences?: {
    email?: boolean;
    push?: boolean;
    sms?: boolean;
    dailyDigest?: boolean;
    weeklyReport?: boolean;
    taskAssigned?: boolean;
    taskDue?: boolean;
    projectUpdates?: boolean;
    mentions?: boolean;
  };

  @ApiPropertyOptional({ description: 'User preferences' })
  @IsOptional()
  @IsObject()
  preferences?: {
    theme?: 'light' | 'dark' | 'auto';
    sidebarCollapsed?: boolean;
    dashboardLayout?: string;
    dateFormat?: string;
    timeFormat?: '12h' | '24h';
  };

  @ApiPropertyOptional({ description: 'Two-factor enabled' })
  @IsOptional()
  @IsBoolean()
  twoFactorEnabled?: boolean;

  @ApiPropertyOptional({ description: 'Default company ID' })
  @IsOptional()
  defaultCompanyId?: string;
}
