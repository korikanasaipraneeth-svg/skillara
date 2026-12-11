import { IntegrationSecurityService } from './IntegrationSecurityService.ts';

export interface LinkedInProfileData {
  sub: string;
  name: string;
  givenName?: string;
  familyName?: string;
  picture?: string | null;
  email?: string | null;
  locale?: string | null;
  profileUrl?: string | null;
  headline?: string | null;
  apiScopeNote: string;
}

export class LinkedInIntegrationService {
  static isConfigured(): boolean {
    return Boolean(process.env.LINKEDIN_CLIENT_ID && process.env.LINKEDIN_CLIENT_SECRET);
  }

  static getAuthorizationUrl(candidateId: string): string {
    const clientId = process.env.LINKEDIN_CLIENT_ID;
    if (!clientId) {
      throw new Error('LINKEDIN_CLIENT_ID is not configured.');
    }
    const callbackUrl =
      process.env.LINKEDIN_CALLBACK_URL || 'http://localhost:4000/api/integrations/linkedin/callback';
    const { codeVerifier, codeChallenge } = IntegrationSecurityService.generatePkcePair();
    const state = IntegrationSecurityService.createOAuthState(
      candidateId,
      'linkedin',
      callbackUrl,
      codeVerifier
    );

    const params = new URLSearchParams({
      response_type: 'code',
      client_id: clientId,
      redirect_uri: callbackUrl,
      state,
      scope: 'openid profile email',
      code_challenge: codeChallenge,
      code_challenge_method: 'S256',
    });

    return `https://www.linkedin.com/oauth/v2/authorization?${params.toString()}`;
  }

  static async exchangeCodeForToken(
    code: string,
    codeVerifier: string,
    redirectUri: string
  ): Promise<{ accessToken: string; expiresIn: number; scope: string }> {
    const clientId = process.env.LINKEDIN_CLIENT_ID;
    const clientSecret = process.env.LINKEDIN_CLIENT_SECRET;
    if (!clientId || !clientSecret) {
      throw new Error('LinkedIn OAuth credentials are not configured.');
    }

    const body = new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: redirectUri,
      client_id: clientId,
      client_secret: clientSecret,
      code_verifier: codeVerifier,
    });

    const response = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
    });

    const data = (await response.json()) as {
      access_token?: string;
      expires_in?: number;
      scope?: string;
      error?: string;
      error_description?: string;
    };

    if (!response.ok || !data.access_token) {
      throw new Error(
        data.error_description || data.error || 'Failed to exchange LinkedIn authorization code.'
      );
    }

    return {
      accessToken: data.access_token,
      expiresIn: data.expires_in || 5184000,
      scope: data.scope || 'openid profile email',
    };
  }

  static async fetchProfile(accessToken: string): Promise<{
    externalAccountId: string;
    username: string;
    profileUrl: string | null;
    profileData: LinkedInProfileData;
  }> {
    const response = await fetch('https://api.linkedin.com/v2/userinfo', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (response.status === 401) {
      throw new Error('TOKEN_EXPIRED');
    }
    if (!response.ok) {
      throw new Error(`LinkedIn userinfo API error: ${response.status}`);
    }

    const info = (await response.json()) as {
      sub: string;
      name?: string;
      given_name?: string;
      family_name?: string;
      picture?: string;
      email?: string;
      locale?: { country?: string; language?: string } | string;
    };

    const fullName =
      info.name || [info.given_name, info.family_name].filter(Boolean).join(' ') || 'LinkedIn Member';

    return {
      externalAccountId: info.sub,
      username: fullName,
      profileUrl: null,
      profileData: {
        sub: info.sub,
        name: fullName,
        givenName: info.given_name,
        familyName: info.family_name,
        picture: info.picture || null,
        email: info.email || null,
        locale:
          typeof info.locale === 'string'
            ? info.locale
            : info.locale?.language
              ? `${info.locale.language}_${info.locale.country || ''}`
              : null,
        profileUrl: null,
        headline: null,
        apiScopeNote:
          'Connected via LinkedIn OpenID Connect (openid, profile, email). Detailed work experience, education, and skills require approved LinkedIn Partner APIs.',
      },
    };
  }
}
