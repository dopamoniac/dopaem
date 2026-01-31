import { ApiProperty } from '@nestjs/swagger';
import { UserRole, UserStatus } from '../enums/user-role.enum';

export class UserResponseDto {
  @ApiProperty({ description: 'User ID' })
  id: string;

  @ApiProperty({ description: 'Email address' })
  email: string;

  @ApiProperty({ description: 'First name' })
  firstName: string;

  @ApiProperty({ description: 'Last name' })
  lastName: string;

  @ApiProperty({ description: 'Full name' })
  fullName: string;

  @ApiProperty({ description: 'Avatar URL' })
  avatarUrl: string;

  @ApiProperty({ description: 'Phone number' })
  phoneNumber: string;

  @ApiProperty({ description: 'Timezone' })
  timezone: string;

  @ApiProperty({ description: 'Locale' })
  locale: string;

  @ApiProperty({ description: 'User role', enum: UserRole })
  role: UserRole;

  @ApiProperty({ description: 'User status', enum: UserStatus })
  status: UserStatus;

  @ApiProperty({ description: 'Email verified' })
  emailVerified: boolean;

  @ApiProperty({ description: 'Two-factor enabled' })
  twoFactorEnabled: boolean;

  @ApiProperty({ description: 'Default company ID' })
  defaultCompanyId: string;

  @ApiProperty({ description: 'Notification preferences' })
  notificationPreferences: Record<string, boolean>;

  @ApiProperty({ description: 'User preferences' })
  preferences: Record<string, any>;

  @ApiProperty({ description: 'Last login at' })
  lastLoginAt: Date;

  @ApiProperty({ description: 'Created at' })
  createdAt: Date;

  @ApiProperty({ description: 'Updated at' })
  updatedAt: Date;
}
