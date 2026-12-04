import { cache } from "react";
import type { GitHubContributionCalendar } from "./github-calendar";

export {
  compactCalendar,
  contributionsToCalendar,
  expandCalendar,
  parsePublicContributionsResponse,
  type CompactContributionCalendar,
  type GitHubContributionCalendar,
  type GitHubContributionDay,
  type GitHubContributionWeek,
  type PublicContributionDay,
} from "./github-calendar";

export interface GitHubRepo {
  name: string;
  description: string;
  stargazers_count: number;
  forks_count: number;
  html_url: string;
}

// Use React.cache() for per-request deduplication
// See: https://vercel.com/blog/introducing-react-best-practices (rule 3.4)
// Multiple calls to getGitHubRepo with same owner/repo within a single request
// will only execute the fetch once
export const getGitHubRepo = cache(async (owner: string, repo: string): Promise<GitHubRepo | null> => {
  // Authenticated requests avoid the 60/hour anonymous limit shared by build machines.
  const token = process.env["GITHUB_TOKEN"] ?? process.env["GITHUB_ACCESS_TOKEN"];
  try {
    const response = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
      headers: {
        'Accept': 'application/vnd.github.v3+json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      // Revalidate every 2 hours
      next: { revalidate: 7200 }
    });

    if (!response.ok) {
      console.error(`Failed to fetch repo ${owner}/${repo}: ${response.status}`);
      return null;
    }

    const data = await response.json();
    return {
      name: data.name,
      description: data.description,
      stargazers_count: data.stargazers_count,
      forks_count: data.forks_count,
      html_url: data.html_url,
    };
  } catch (error) {
    console.error(`Error fetching GitHub repo ${owner}/${repo}:`, error);
    return null;
  }
});

const GITHUB_CONTRIBUTION_QUERY = `
  query GitHubContributionCalendar($username: String!) {
    user(login: $username) {
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks {
            firstDay
            contributionDays {
              contributionCount
              date
              weekday
            }
          }
        }
      }
    }
  }
`;

export const getGitHubContributionCalendar = cache(
  async (username: string): Promise<GitHubContributionCalendar | null> => {
    const token =
      process.env["GITHUB_TOKEN"] ?? process.env["GITHUB_ACCESS_TOKEN"];

    if (!token) {
      return null;
    }

    try {
      const response = await fetch("https://api.github.com/graphql", {
        method: "POST",
        headers: {
          Accept: "application/vnd.github+json",
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: GITHUB_CONTRIBUTION_QUERY,
          variables: { username },
        }),
        next: { revalidate: 21600 },
      });

      if (!response.ok) {
        console.error(
          `Failed to fetch contribution calendar for ${username}: ${response.status}`
        );
        return null;
      }

      const data = await response.json();
      const calendar =
        data?.data?.user?.contributionsCollection?.contributionCalendar;

      if (data?.errors?.length || !calendar) {
        console.error(
          `Failed to parse contribution calendar for ${username}:`,
          data?.errors ?? "Missing contribution calendar data"
        );
        return null;
      }

      return {
        totalContributions: calendar.totalContributions,
        weeks: calendar.weeks,
      };
    } catch (error) {
      console.error(
        `Error fetching contribution calendar for ${username}:`,
        error
      );
      return null;
    }
  }
);
