import {
  compactCalendar,
  contributionsToCalendar,
  expandCalendar,
  getGitHubContributionCalendar,
  getGitHubRepo,
  parsePublicContributionsResponse,
} from './github';
import type { GitHubContributionCalendar, GitHubRepo } from './github';

// Mock global fetch
const mockFetch = jest.fn();
global.fetch = mockFetch;

// Suppress console.error in tests
beforeEach(() => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  mockFetch.mockReset();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('getGitHubRepo', () => {
  const mockRepoData = {
    name: 'test-repo',
    description: 'A test repository',
    stargazers_count: 42,
    forks_count: 10,
    html_url: 'https://github.com/owner/test-repo',
    // Extra fields that should be filtered out
    id: 12345,
    full_name: 'owner/test-repo',
    private: false,
  };

  it('returns repo data on successful fetch', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockRepoData,
    });

    const result = await getGitHubRepo('owner', 'test-repo');

    expect(result).toEqual<GitHubRepo>({
      name: 'test-repo',
      description: 'A test repository',
      stargazers_count: 42,
      forks_count: 10,
      html_url: 'https://github.com/owner/test-repo',
    });
  });

  it('calls GitHub API with correct URL and headers', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockRepoData,
    });

    await getGitHubRepo('octocat', 'hello-world');

    expect(mockFetch).toHaveBeenCalledWith(
      'https://api.github.com/repos/octocat/hello-world',
      expect.objectContaining({
        headers: { Accept: 'application/vnd.github.v3+json' },
      })
    );
  });

  it('returns null on HTTP error (404)', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 404,
    });

    const result = await getGitHubRepo('owner', 'nonexistent');

    expect(result).toBeNull();
    expect(console.error).toHaveBeenCalledWith(
      'Failed to fetch repo owner/nonexistent: 404'
    );
  });

  it('returns null on HTTP error (500)', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
    });

    const result = await getGitHubRepo('owner', 'repo');

    expect(result).toBeNull();
  });

  it('returns null on network error', async () => {
    mockFetch.mockRejectedValueOnce(new Error('Network error'));

    const result = await getGitHubRepo('owner', 'repo');

    expect(result).toBeNull();
    expect(console.error).toHaveBeenCalledWith(
      'Error fetching GitHub repo owner/repo:',
      expect.any(Error)
    );
  });

  it('handles null description from API', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ ...mockRepoData, description: null }),
    });

    const result = await getGitHubRepo('owner', 'repo');

    expect(result?.description).toBeNull();
  });
});

describe('getGitHubContributionCalendar', () => {
  it('reads the public API once, without credentials', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        total: { lastYear: 4 },
        contributions: [
          { date: '2026-03-01', count: 0, level: 0 },
          { date: '2026-03-02', count: 4, level: 2 },
        ],
      }),
    });

    const result = await getGitHubContributionCalendar('public-user');

    expect(result).toEqual<GitHubContributionCalendar>({
      totalContributions: 4,
      weeks: [
        {
          firstDay: '2026-03-01',
          contributionDays: [
            { contributionCount: 0, date: '2026-03-01', weekday: 0 },
            { contributionCount: 4, date: '2026-03-02', weekday: 1 },
          ],
        },
      ],
    });
    expect(mockFetch).toHaveBeenCalledTimes(1);
    const [url, init] = mockFetch.mock.calls[0];
    expect(url).toBe(
      'https://github-contributions-api.jogruber.de/v4/public-user?y=last'
    );
    expect(init.headers).toBeUndefined();
  });

  it.each([
    ['an HTTP error', { ok: false, status: 503 }],
    ['a malformed payload', { ok: true, json: async () => ({ contributions: 'x' }) }],
  ])('returns null and logs on %s', async (_name, response) => {
    mockFetch.mockResolvedValueOnce(response);

    expect(await getGitHubContributionCalendar('broken-user')).toBeNull();
    expect(console.error).toHaveBeenCalledWith(
      'Failed to fetch contribution calendar for broken-user'
    );
  });
});

describe('contributionsToCalendar', () => {
  // 2026-06-28 is a Sunday
  const days = [
    { date: '2026-06-26', count: 2 }, // Friday
    { date: '2026-06-27', count: 0 }, // Saturday
    { date: '2026-06-28', count: 5 }, // Sunday — starts a new week
    { date: '2026-06-29', count: 1 }, // Monday
  ];

  it('groups days into weeks starting on Sundays', () => {
    const calendar = contributionsToCalendar(days, 8);

    expect(calendar.totalContributions).toBe(8);
    expect(calendar.weeks).toHaveLength(2);
    expect(calendar.weeks[0]).toEqual({
      firstDay: '2026-06-26',
      contributionDays: [
        { contributionCount: 2, date: '2026-06-26', weekday: 5 },
        { contributionCount: 0, date: '2026-06-27', weekday: 6 },
      ],
    });
    expect(calendar.weeks[1]?.firstDay).toBe('2026-06-28');
    expect(calendar.weeks[1]?.contributionDays).toHaveLength(2);
  });

  it('sums contribution counts when no total is provided', () => {
    const calendar = contributionsToCalendar(days);

    expect(calendar.totalContributions).toBe(8);
  });

  it('returns an empty calendar for no days', () => {
    expect(contributionsToCalendar([])).toEqual({
      totalContributions: 0,
      weeks: [],
    });
  });
});

describe('compactCalendar / expandCalendar', () => {
  // Three partial/full weeks starting on a Friday, like GitHub's first week
  const days = Array.from({ length: 17 }, (_, i) => {
    const date = new Date(Date.UTC(2026, 0, 2 + i)); // 2026-01-02 is a Friday
    return {
      contributionCount: i % 5,
      date: date.toISOString().slice(0, 10),
      weekday: date.getUTCDay(),
    };
  });
  const calendar = contributionsToCalendar(
    days.map((d) => ({ date: d.date, count: d.contributionCount })),
    123
  );

  it('round-trips through the compact wire format', () => {
    const compact = compactCalendar(calendar);
    expect(compact).toEqual({
      total: 123,
      start: '2026-01-02',
      counts: days.map((d) => d.contributionCount),
    });
    expect(expandCalendar(compact)).toEqual(calendar);
  });

  it('keeps the payload small: one integer per day', () => {
    const compact = compactCalendar(calendar);
    expect(JSON.stringify(compact).length).toBeLessThan(
      JSON.stringify(calendar).length / 3
    );
  });

  it('returns null for empty or invalid input', () => {
    expect(expandCalendar({ total: 0, start: '', counts: [] })).toBeNull();
    expect(expandCalendar({ total: 0, start: 'nope', counts: [1] })).toBeNull();
  });
});

describe('parsePublicContributionsResponse (third-party JSON validation)', () => {
  it('accepts valid contributions payloads and rejects malformed, spoofed, or oversized payloads', () => {
    const valid = parsePublicContributionsResponse({
      total: { lastYear: 5 },
      contributions: [
        { date: '2026-01-04', count: 2 },
        { date: '2026-01-05', count: 3 },
      ],
    });
    expect(valid?.totalContributions).toBe(5);
    expect(valid?.weeks).toHaveLength(1);

    const invalidPayloads: unknown[] = [
      null,
      undefined,
      'not-an-object',
      [],
      {},
      { contributions: [] },
      { contributions: 'string-with-length' },
      { contributions: [{ date: 'invalid', count: 1 }] },
      { contributions: [{ date: '2026-02-31', count: 1 }] },
      { contributions: [{ date: '2026-01-04', count: -1 }] },
      { contributions: [{ date: '2026-01-04', count: 1.5 }] },
      { contributions: [{ date: '2026-01-04', count: 'SPOOFED' }] },
      { contributions: [{ date: '2026-01-04', count: Number.NaN }] },
      { total: { lastYear: { nested: 1 } }, contributions: [{ date: '2026-01-04', count: 1 }] },
      { total: { lastYear: 'SPOOFED TEXT' }, contributions: [{ date: '2026-01-04', count: 1 }] },
      { total: { lastYear: -5 }, contributions: [{ date: '2026-01-04', count: 1 }] },
      {
        contributions: Array.from({ length: 401 }, (_, i) => ({
          date: new Date(Date.UTC(2025, 0, 1 + i)).toISOString().slice(0, 10),
          count: 1,
        })),
      },
    ];

    for (const payload of invalidPayloads) {
      expect(parsePublicContributionsResponse(payload)).toBeNull();
    }
  });

  it('caps every week at 7 days even when all entries fall on non-Sunday weekdays', () => {
    const nonSundays = Array.from({ length: 50 }, () => ({
      date: '2026-01-05', // Monday
      count: 1,
    }));
    const calendar = parsePublicContributionsResponse({ contributions: nonSundays });
    expect(calendar).not.toBeNull();
    for (const week of calendar!.weeks) {
      expect(week.contributionDays.length).toBeLessThanOrEqual(7);
    }
  });
});
