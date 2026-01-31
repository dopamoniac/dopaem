import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { User } from '@modules/users/entities/user.entity';
import { UsersService } from '@modules/users/users.service';
import { UserStatus, UserRole } from '@modules/users/enums/user-role.enum';
import { CompaniesService } from '@modules/companies/companies.service';

interface TokenPayload {
  sub: string;
  email: string;
  role: UserRole;
  company?: string;
}

interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async register(
    email: string,
    password: string,
    firstName: string,
    lastName: string,
    companyName?: string,
  ): Promise<{ user: any; tokens: AuthTokens }> {
    // Check if user exists
    const existingUser = await this.usersService.findByEmail(email);
    if (existingUser) {
      throw new ConflictException('Email address is already registered');
    }

    // Create user
    const user = await this.usersService.create({
      email,
      password,
      firstName,
      lastName,
      status: UserStatus.PENDING_VERIFICATION,
    });

    // Generate email verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');
    await this.userRepository.update(user.id, {
      emailVerificationToken: verificationToken,
    });

    // TODO: Send verification email

    // Generate tokens
    const tokens = await this.generateTokens(user);

    return {
      user: this.sanitizeUser(user),
      tokens,
    };
  }

  async login(email: string, password: string): Promise<{ user: any; tokens: AuthTokens }> {
    // Find user with password
    const user = await this.usersService.findByEmail(email, true);

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Check status
    if (user.status === UserStatus.SUSPENDED) {
      throw new UnauthorizedException('Your account has been suspended');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Update last login
    await this.usersService.updateLastLogin(user.id);

    // Generate tokens
    const tokens = await this.generateTokens(user);

    return {
      user: this.sanitizeUser(user),
      tokens,
    };
  }

  async refreshTokens(refreshToken: string): Promise<AuthTokens> {
    try {
      const payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: this.configService.get<string>('app.jwtRefreshSecret'),
      });

      const user = await this.userRepository.findOne({
        where: { id: payload.sub },
      });

      if (!user || user.refreshToken !== refreshToken) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      return this.generateTokens(user);
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }

  async logout(userId: string): Promise<void> {
    await this.usersService.setRefreshToken(userId, null);
  }

  async logoutAll(userId: string): Promise<void> {
    await this.usersService.setRefreshToken(userId, null);
    // TODO: Invalidate all sessions in Redis
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<void> {
    await this.usersService.changePassword(userId, currentPassword, newPassword);
  }

  async forgotPassword(email: string): Promise<void> {
    const user = await this.usersService.findByEmail(email);

    if (!user) {
      // Don't reveal if email exists
      return;
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await this.usersService.setPasswordResetToken(user.id, resetToken, resetExpires);

    // TODO: Send password reset email
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    await this.usersService.resetPassword(token, newPassword);
  }

  async verifyEmail(token: string): Promise<void> {
    await this.usersService.verifyEmail(token);
  }

  // OAuth handlers
  async validateOAuthUser(
    provider: string,
    profile: any,
  ): Promise<{ user: any; tokens: AuthTokens }> {
    const { email, firstName, lastName, picture, id } = profile;

    let user = await this.userRepository.findOne({
      where: { email: email.toLowerCase() },
    });

    if (user) {
      // Link OAuth account if not already linked
      if (provider === 'google' && !user.googleId) {
        await this.userRepository.update(user.id, { googleId: id });
      } else if (provider === 'microsoft' && !user.microsoftId) {
        await this.userRepository.update(user.id, { microsoftId: id });
      }
    } else {
      // Create new user
      user = this.userRepository.create({
        email: email.toLowerCase(),
        firstName,
        lastName,
        avatarUrl: picture,
        emailVerified: true,
        status: UserStatus.ACTIVE,
        ...(provider === 'google' && { googleId: id }),
        ...(provider === 'microsoft' && { microsoftId: id }),
        notificationPreferences: {
          email: true,
          push: true,
          sms: false,
          dailyDigest: true,
          weeklyReport: true,
          taskAssigned: true,
          taskDue: true,
          projectUpdates: true,
          mentions: true,
        },
        preferences: {
          theme: 'auto',
          sidebarCollapsed: false,
          dashboardLayout: 'default',
          dateFormat: 'MM/DD/YYYY',
          timeFormat: '12h',
        },
      });

      user = await this.userRepository.save(user);
    }

    await this.usersService.updateLastLogin(user.id);

    const tokens = await this.generateTokens(user);

    return {
      user: this.sanitizeUser(user),
      tokens,
    };
  }

  private async generateTokens(user: User): Promise<AuthTokens> {
    const payload: TokenPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      company: user.defaultCompanyId,
    };

    const accessToken = this.jwtService.sign(payload);
    
    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('app.jwtRefreshSecret'),
      expiresIn: this.configService.get<string>('app.jwtRefreshExpiresIn', '7d'),
    });

    // Save refresh token
    await this.usersService.setRefreshToken(user.id, refreshToken);

    const expiresIn = this.configService.get<number>('app.jwtExpiresInSeconds', 900);

    return {
      accessToken,
      refreshToken,
      expiresIn,
    };
  }

  private sanitizeUser(user: User): any {
    const {
      password,
      refreshToken,
      emailVerificationToken,
      passwordResetToken,
      passwordResetExpires,
      twoFactorSecret,
      ...sanitized
    } = user as any;

    return sanitized;
  }
}
