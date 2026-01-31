import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-oauth2';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

@Injectable()
export class MicrosoftStrategy extends PassportStrategy(Strategy, 'microsoft') {
  constructor(private readonly configService: ConfigService) {
    super({
      authorizationURL:
        'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
      tokenURL:
        'https://login.microsoftonline.com/common/oauth2/v2.0/token',
      clientID: configService.get<string>('MICROSOFT_CLIENT_ID'),
      clientSecret: configService.get<string>('MICROSOFT_CLIENT_SECRET'),
      callbackURL: '/api/v1/auth/microsoft/callback',
      scope: ['openid', 'profile', 'email', 'User.Read'],
    });
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    profile: any,
    done: any,
  ): Promise<any> {
    try {
      // Fetch user info from Microsoft Graph API
      const response = await axios.get(
        'https://graph.microsoft.com/v1.0/me',
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );

      const userData = response.data;

      const user = {
        id: userData.id,
        email: userData.mail || userData.userPrincipalName,
        firstName: userData.givenName,
        lastName: userData.surname,
        picture: null, // Microsoft requires separate photo endpoint
        accessToken,
      };

      done(null, user);
    } catch (error) {
      done(error, false);
    }
  }
}
