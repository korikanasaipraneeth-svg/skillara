import { IntegrationSecurityService } from './IntegrationSecurityService.ts';

export interface GitHubProfileData {
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
  bio: string | null;
  profileUrl: string;
  company: string | null;
  location: string | null;
  publicReposCount: number;
  followers: number;
  following: number;
  repositories: Array<{
    id: number;
    name: string;
    fullName: string;
    description: string | null;
    language: string | null;
    stars: number;
    forks: number;
    url: string;
    isPrivate: boolean;
    createdAt: string;
    updatedAt: string;
  }>;
  recentCommits: Array<{
    sha: string;
    message: string;
    date: string;
    repoName: string;
    url: string;
    author: string | null;
  }>;
  contributions: {
    totalContributionsThisYear: number | null;
    scopeNote: string;
  };
  recentActivity: Array<{
    id: string;
    type: string;
    repo: string;
    createdAt: string;
    summary: string;
  }>;
}

export class GitHubIntegrationService {
  static isConfigured(): boolean {
    return Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET);
  }

  static getAuthorizationUrl(candidateId: string, includePrivateRepos = false): string {
    const clientId = process.env.GITHUB_CLIENT_ID;
    if (!clientId) {
      throw new Error('GITHUB_CLIENT_ID is not configured.');
    }
    const callbackUrl =
      process.env.GITHUB_CALLBACK_URL || 'http://localhost:4000/api/integrations/github/callback';
    const { codeVerifier, codeChallenge } = IntegrationSecurityService.generatePkcePair();
    const state = IntegrationSecurityService.createOAuthState(
      candidateId,
      'github',
      callbackUrl,
      codeVerifier
    );

    const scopes = includePrivateRepos ? 'read:user user:email repo' : 'read:user user:email';
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: callbackUrl,
      scope: scopes,
      state,
      code_challenge: codeChallenge,
      code_challenge_method: 'S256',
    });

    return `https://github.com/login/oauth/authorize?${params.toString()}`;
  }

  static async exchangeCodeForToken(
    code: string,
    codeVerifier: string,
    redirectUri: string
  ): Promise<{ accessToken: string; scope: string }> {
    const clientId = process.env.GITHUB_CLIENT_ID;
    const clientSecret = process.env.GITHUB_CLIENT_SECRET;
    if (!clientId || !clientSecret) {
      throw new Error('GitHub OAuth credentials are not configured.');
    }

    const response = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        redirect_uri: redirectUri,
        code_verifier: codeVerifier,
      }),
    });

    const data = (await response.json()) as {
      access_token?: string;
      scope?: string;
      error?: string;
      error_description?: string;
    };

    if (!response.ok || !data.access_token) {
      throw new Error(data.error_description || data.error || 'Failed to exchange GitHub OAuth code.');
    }

    return {
      accessToken: data.access_token,
      scope: data.scope || 'read:user',
    };
  }

  static async fetchFullProfile(accessToken: string): Promise<{
    externalAccountId: string;
    username: string;
    profileUrl: string;
    profileData: GitHubProfileData;
  }> {
    const headers = {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'Skillara-Portal',
      'X-GitHub-Api-Version': '2022-11-28',
    };

    const userRes = await fetch('https://api.github.com/user', { headers });
    if (userRes.status === 401) {
      throw new Error('TOKEN_EXPIRED');
    }
    if (!userRes.ok) {
      throw new Error(`GitHub user API error: ${userRes.status}`);
    }
    const user = (await userRes.json()) as {
      id: number;
      login: string;
      name: string | null;
      avatar_url: string | null;
      bio: string | null;
      html_url: string;
      company: string | null;
      location: string | null;
      public_repos: number;
      followers: number;
      following: number;
    };

    const reposRes = await fetch(
      'https://api.github.com/user/repos?sort=updated&per_page=15&type=owner',
      { headers }
    );
    const reposRaw = reposRes.ok
      ? ((await reposRes.json()) as Array<{
          id: number;
          name: string;
          full_name: string;
          description: string | null;
          language: string | null;
          stargazers_count: number;
          forks_count: number;
          html_url: string;
          private: boolean;
          created_at: string;
          updated_at: string;
        }>)
      : [];

    const repositories = reposRaw.map((r) => ({
      id: r.id,
      name: r.name,
      fullName: r.full_name,
      description: r.description,
      language: r.language,
      stars: r.stargazers_count,
      forks: r.forks_count,
      url: r.html_url,
      isPrivate: r.private,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }));

    // Fetch recent commits from top 3 recently updated repos
    const recentCommits: GitHubProfileData['recentCommits'] = [];
    for (const repo of repositories.slice(0, 3)) {
      try {
        const commitsRes = await fetch(
          `https://api.github.com/repos/${encodeURIComponent(user.login)}/${encodeURIComponent(repo.name)}/commits?per_page=5`,
          { headers }
        );
        if (commitsRes.ok) {
          const commitsRaw = (await commitsRes.json()) as Array<{
            sha: string;
            html_url: string;
            commit: {
              message: string;
              author: { name?: string; date?: string } | null;
            };
          }>;
          for (const c of commitsRaw) {
            recentCommits.push({
              sha: c.sha.slice(0, 7),
              message: c.commit.message.split('\n')[0],
              date: c.commit.author?.date || '',
              repoName: repo.name,
              url: c.html_url,
              author: c.commit.author?.name || user.login,
            });
          }
        }
      } catch {
        // Ignore individual repo commit fetch errors
      }
    }

    // Fetch contribution calendar via GitHub GraphQL API
    let totalContributionsThisYear: number | null = null;
    try {
      const gqlRes = await fetch('https://api.github.com/graphql', {
        method: 'POST',
        headers: {
          ...headers,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: `query($login: String!) {
            user(login: $login) {
              contributionsCollection {
                contributionCalendar {
                  totalContributions
                }
              }
            }
          }`,
          variables: { login: user.login },
        }),
      });
      if (gqlRes.ok) {
        const gqlData = (await gqlRes.json()) as {
          data?: {
            user?: {
              contributionsCollection?: {
                contributionCalendar?: { totalContributions?: number };
              };
            };
          };
        };
        totalContributionsThisYear =
          gqlData.data?.user?.contributionsCollection?.contributionCalendar?.totalContributions ?? null;
      }
    } catch {
      totalContributionsThisYear = null;
    }

    // Fetch recent public events
    const eventsRes = await fetch(
      `https://api.github.com/users/${encodeURIComponent(user.login)}/events/public?per_page=10`,
      { headers }
    );
    const eventsRaw = eventsRes.ok
      ? ((await eventsRes.json()) as Array<{
          id: string;
          type: string;
          repo: { name: string };
          created_at: string;
        }>)
      : [];

    const recentActivity = eventsRaw.map((ev) => ({
      id: ev.id,
      type: ev.type.replace(/Event$/, ''),
      repo: ev.repo?.name || '',
      createdAt: ev.created_at,
      summary: `${ev.type.replace(/Event$/, '')} on ${ev.repo?.name || 'repository'}`,
    }));

    return {
      externalAccountId: String(user.id),
      username: user.login,
      profileUrl: user.html_url,
      profileData: {
        username: user.login,
        displayName: user.name,
        avatarUrl: user.avatar_url,
        bio: user.bio,
        profileUrl: user.html_url,
        company: user.company,
        location: user.location,
        publicReposCount: user.public_repos,
        followers: user.followers,
        following: user.following,
        repositories,
        recentCommits: recentCommits.slice(0, 10),
        contributions: {
          totalContributionsThisYear,
          scopeNote: 'Total GitHub contributions in the last year (distinct from per-repo commit count)',
        },
        recentActivity,
      },
    };
  }
}
