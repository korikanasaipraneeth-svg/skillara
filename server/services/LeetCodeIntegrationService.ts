import crypto from 'node:crypto';
import { execute, queryOne } from '../db.ts';

export interface LeetCodeProfileData {
  username: string;
  avatarUrl: string | null;
  profileUrl: string;
  ranking: number | null;
  aboutMe: string | null;
  totalSolved: number;
  easySolved: number;
  mediumSolved: number;
  hardSolved: number;
  contestRating: number | null;
  contestGlobalRanking: number | null;
  acceptanceRate: number | null;
  recentSubmissions: Array<{
    title: string;
    titleSlug: string;
    timestamp: string;
    statusDisplay: string;
    lang: string;
  }>;
}

const LEETCODE_GRAPHQL_URL = 'https://leetcode.com/graphql';

async function queryLeetCodeGraphQL<T>(
  query: string,
  variables: Record<string, unknown>,
  retries = 1
): Promise<T> {
  let lastError: Error | null = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(LEETCODE_GRAPHQL_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Referer: 'https://leetcode.com',
          'User-Agent': 'Skillara-Profile-Sync/1.0',
        },
        body: JSON.stringify({ query, variables }),
        signal: AbortSignal.timeout(8000),
      });

      if (!res.ok) {
        throw new Error(`LeetCode endpoint returned HTTP ${res.status}`);
      }

      const json = (await res.json()) as { data?: T; errors?: Array<{ message: string }> };
      if (json.errors?.length) {
        throw new Error(json.errors[0].message);
      }
      if (!json.data) {
        throw new Error('Empty response from LeetCode GraphQL.');
      }
      return json.data;
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
      }
    }
  }
  throw lastError || new Error('LeetCode endpoint unavailable.');
}

export class LeetCodeIntegrationService {
  static validateUsernameFormat(username: string): string {
    const clean = username.trim();
    if (!/^[a-zA-Z0-9_-]{2,40}$/.test(clean)) {
      throw new Error('Invalid LeetCode username format.');
    }
    return clean;
  }

  static async fetchPublicProfile(username: string): Promise<LeetCodeProfileData> {
    const cleanUsername = this.validateUsernameFormat(username);

    const profileQuery = `
      query getUserProfile($username: String!) {
        matchedUser(username: $username) {
          username
          profile {
            userAvatar
            ranking
            aboutMe
          }
          submitStatsGlobal {
            acSubmissionNum {
              difficulty
              count
              submissions
            }
            totalSubmissionNum {
              difficulty
              count
              submissions
            }
          }
        }
        userContestRanking(username: $username) {
          rating
          globalRanking
        }
        recentAcSubmissionList(username: $username, limit: 10) {
          title
          titleSlug
          timestamp
          statusDisplay
          lang
        }
      }
    `;

    const data = await queryLeetCodeGraphQL<{
      matchedUser: {
        username: string;
        profile: { userAvatar?: string; ranking?: number; aboutMe?: string } | null;
        submitStatsGlobal?: {
          acSubmissionNum?: Array<{ difficulty: string; count: number; submissions: number }>;
          totalSubmissionNum?: Array<{ difficulty: string; count: number; submissions: number }>;
        };
      } | null;
      userContestRanking?: { rating?: number; globalRanking?: number } | null;
      recentAcSubmissionList?: Array<{
        title: string;
        titleSlug: string;
        timestamp: string;
        statusDisplay: string;
        lang: string;
      }>;
    }>(profileQuery, { username: cleanUsername });

    if (!data.matchedUser) {
      throw new Error(`LeetCode user "${cleanUsername}" was not found.`);
    }

    const acList = data.matchedUser.submitStatsGlobal?.acSubmissionNum || [];
    const totalList = data.matchedUser.submitStatsGlobal?.totalSubmissionNum || [];

    const getCount = (arr: typeof acList, diff: string) =>
      arr.find((x) => x.difficulty === diff)?.count ?? 0;

    const totalSolved = getCount(acList, 'All');
    const easySolved = getCount(acList, 'Easy');
    const mediumSolved = getCount(acList, 'Medium');
    const hardSolved = getCount(acList, 'Hard');

    const totalAcSubs = acList.find((x) => x.difficulty === 'All')?.submissions ?? 0;
    const totalAllSubs = totalList.find((x) => x.difficulty === 'All')?.submissions ?? 0;
    const acceptanceRate =
      totalAllSubs > 0 ? Math.round((totalAcSubs / totalAllSubs) * 1000) / 10 : null;

    return {
      username: data.matchedUser.username,
      avatarUrl: data.matchedUser.profile?.userAvatar || null,
      profileUrl: `https://leetcode.com/u/${encodeURIComponent(data.matchedUser.username)}/`,
      ranking: data.matchedUser.profile?.ranking ?? null,
      aboutMe: data.matchedUser.profile?.aboutMe || null,
      totalSolved,
      easySolved,
      mediumSolved,
      hardSolved,
      contestRating: data.userContestRanking?.rating
        ? Math.round(data.userContestRanking.rating)
        : null,
      contestGlobalRanking: data.userContestRanking?.globalRanking ?? null,
      acceptanceRate,
      recentSubmissions: (data.recentAcSubmissionList || []).map((s) => ({
        title: s.title,
        titleSlug: s.titleSlug,
        timestamp: new Date(Number(s.timestamp) * 1000).toISOString(),
        statusDisplay: s.statusDisplay,
        lang: s.lang,
      })),
    };
  }

  static async createVerificationChallenge(
    candidateId: string,
    username: string
  ): Promise<{ username: string; challengeToken: string; expiresAt: string }> {
    const cleanUsername = this.validateUsernameFormat(username);
    // Validate public profile exists first
    await this.fetchPublicProfile(cleanUsername);

    const challengeToken = `skillara-verify-${crypto.randomBytes(6).toString('hex')}`;
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 30 * 60 * 1000).toISOString();

    await execute(
      `INSERT INTO leetcode_challenges (id, candidate_id, username, challenge_token, expires_at, created_at)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT(candidate_id, username) DO UPDATE SET
         challenge_token = EXCLUDED.challenge_token,
         expires_at = EXCLUDED.expires_at,
         created_at = EXCLUDED.created_at`,
      [crypto.randomUUID(), candidateId, cleanUsername, challengeToken, expiresAt, now.toISOString()]
    );

    return { username: cleanUsername, challengeToken, expiresAt };
  }

  static async verifyOwnershipAndFetch(
    candidateId: string,
    username: string
  ): Promise<LeetCodeProfileData> {
    const cleanUsername = this.validateUsernameFormat(username);
    const challenge = await queryOne<{ challenge_token: string; expires_at: string }>(
      `SELECT challenge_token, expires_at FROM leetcode_challenges
       WHERE candidate_id = $1 AND username = $2`,
      [candidateId, cleanUsername]
    );

    if (!challenge) {
      throw new Error('No active verification challenge found. Please generate a verification code first.');
    }
    if (new Date(challenge.expires_at).getTime() < Date.now()) {
      throw new Error('Verification challenge expired. Please generate a new code.');
    }

    const profile = await this.fetchPublicProfile(cleanUsername);
    const aboutMe = profile.aboutMe || '';
    if (!aboutMe.includes(challenge.challenge_token)) {
      throw new Error(
        `Verification token "${challenge.challenge_token}" was not found in your LeetCode "About Me" bio. Please add it, save your LeetCode profile, and try again.`
      );
    }

    await execute('DELETE FROM leetcode_challenges WHERE candidate_id = $1 AND username = $2', [
      candidateId,
      cleanUsername,
    ]);

    return profile;
  }
}
