import { createTool } from '@mastra/core';
import { z } from 'zod';

// GitHub 通知拉取工具
export const githubNotificationsTool = createTool({
  id: 'github-notifications-tool',
  description: '从 GitHub 拉取用户的通知、PR 请求和 Issue',
  inputSchema: z.object({
    token: z.string().describe('GitHub Personal Access Token'),
    includeNotifications: z.boolean().default(true),
    includePRs: z.boolean().default(true),
    includeIssues: z.boolean().default(true),
    since: z.string().optional().describe('ISO 8601 格式的时间，只拉取此时间之后的内容'),
  }),
  outputSchema: z.object({
    items: z.array(
      z.object({
        id: z.string(),
        source: z.literal('GITHUB'),
        title: z.string(),
        content: z.string(),
        sender: z.string().optional(),
        timestamp: z.string(),
        link: z.string().optional(),
        type: z.enum(['notification', 'pr', 'issue']),
        repo: z.string(),
        isActionRequired: z.boolean(),
      })
    ),
    fetchedAt: z.string(),
    error: z.string().optional(),
  }),
  execute: async ({ context }) => {
    const { token, includeNotifications, includePRs, includeIssues, since } = context;

    const items: Array<{
      id: string;
      source: 'GITHUB';
      title: string;
      content: string;
      sender?: string;
      timestamp: string;
      link?: string;
      type: 'notification' | 'pr' | 'issue';
      repo: string;
      isActionRequired: boolean;
    }> = [];

    const headers = {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github.v3+json',
      'X-GitHub-Api-Version': '2022-11-28',
    };

    try {
      // 1. 拉取通知
      if (includeNotifications) {
        const notificationsUrl = since
          ? `https://api.github.com/notifications?since=${since}&all=false`
          : 'https://api.github.com/notifications?all=false';

        const notifRes = await fetch(notificationsUrl, { headers });

        if (notifRes.ok) {
          const notifications = (await notifRes.json()) as Array<{
            id: string;
            subject: { title: string; type: string; url: string };
            reason: string;
            updated_at: string;
            repository: { full_name: string; html_url: string };
            unread: boolean;
          }>;

          for (const n of notifications) {
            const reasonMap: Record<string, string> = {
              assign: '你被分配了这个任务',
              author: '你创建的内容有更新',
              comment: '有人评论了',
              ci_activity: 'CI 状态变更',
              invitation: '你被邀请协作',
              manual: '你手动订阅了',
              mention: '有人 @提及了你',
              review_requested: '有人请求你 review',
              security_alert: '安全警告',
              state_change: '状态变更',
              subscribed: '你订阅的内容有更新',
              team_mention: '你的团队被提及',
            };

            const isActionRequired = [
              'assign',
              'mention',
              'review_requested',
              'invitation',
              'team_mention',
            ].includes(n.reason);

            items.push({
              id: `github-notif-${n.id}`,
              source: 'GITHUB',
              title: `[${n.subject.type}] ${n.subject.title}`,
              content: reasonMap[n.reason] || n.reason,
              timestamp: n.updated_at,
              link: n.repository.html_url,
              type: 'notification',
              repo: n.repository.full_name,
              isActionRequired,
            });
          }
        }
      }

      // 2. 拉取需要 Review 的 PR
      if (includePRs) {
        const prRes = await fetch(
          'https://api.github.com/search/issues?q=is:open+is:pr+review-requested:@me&sort=updated&order=desc&per_page=20',
          { headers }
        );

        if (prRes.ok) {
          const prData = (await prRes.json()) as {
            items: Array<{
              id: number;
              title: string;
              body: string;
              user: { login: string };
              updated_at: string;
              html_url: string;
              repository_url: string;
            }>;
          };

          for (const pr of prData.items) {
            const repoName = pr.repository_url.replace('https://api.github.com/repos/', '');
            items.push({
              id: `github-pr-${pr.id}`,
              source: 'GITHUB',
              title: `[PR Review] ${pr.title}`,
              content: pr.body?.substring(0, 200) || '需要你 Review 这个 PR',
              sender: pr.user.login,
              timestamp: pr.updated_at,
              link: pr.html_url,
              type: 'pr',
              repo: repoName,
              isActionRequired: true,
            });
          }
        }
      }

      // 3. 拉取分配给我的 Issue
      if (includeIssues) {
        const issueRes = await fetch(
          'https://api.github.com/search/issues?q=is:open+is:issue+assignee:@me&sort=updated&order=desc&per_page=20',
          { headers }
        );

        if (issueRes.ok) {
          const issueData = (await issueRes.json()) as {
            items: Array<{
              id: number;
              title: string;
              body: string;
              user: { login: string };
              updated_at: string;
              html_url: string;
              repository_url: string;
              labels: Array<{ name: string }>;
            }>;
          };

          for (const issue of issueData.items) {
            const repoName = issue.repository_url.replace('https://api.github.com/repos/', '');
            const hasBugLabel = issue.labels.some((l) =>
              ['bug', 'critical', 'urgent', 'P0', 'P1'].includes(l.name.toLowerCase())
            );

            items.push({
              id: `github-issue-${issue.id}`,
              source: 'GITHUB',
              title: `[Issue] ${issue.title}`,
              content: issue.body?.substring(0, 200) || '分配给你的 Issue',
              sender: issue.user.login,
              timestamp: issue.updated_at,
              link: issue.html_url,
              type: 'issue',
              repo: repoName,
              isActionRequired: hasBugLabel,
            });
          }
        }
      }

      return {
        items,
        fetchedAt: new Date().toISOString(),
      };
    } catch (error) {
      return {
        items: [],
        fetchedAt: new Date().toISOString(),
        error: error instanceof Error ? error.message : 'GitHub API 请求失败',
      };
    }
  },
});
