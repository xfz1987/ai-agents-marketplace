import {
  Injectable,
  Logger,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  FilterRequestInput,
  AutoFetchFilterInput,
  InfoSource,
  ReportType,
} from './dto/filter-request.input';
import {
  FilterResponse,
  FilteredItem,
  Category,
  Priority,
  FetchSummary,
} from './dto/filter-response.dto';
import { mastra } from './mastra';

// GitHub API 响应类型
interface GitHubNotification {
  id: string;
  subject: { title: string; type: string; url: string };
  reason: string;
  updated_at: string;
  repository: { full_name: string; html_url: string };
  unread: boolean;
}

interface GitHubSearchResult {
  items: Array<{
    id: number;
    title: string;
    body: string;
    user: { login: string };
    updated_at: string;
    html_url: string;
    repository_url: string;
    labels?: Array<{ name: string }>;
  }>;
}

// Google Calendar API 响应类型
interface GoogleCalendarEvent {
  id: string;
  summary: string;
  description?: string;
  start: { dateTime?: string; date?: string };
  end: { dateTime?: string; date?: string };
  location?: string;
  htmlLink?: string;
  organizer?: { email: string; displayName?: string };
  attendees?: Array<{
    email: string;
    displayName?: string;
    responseStatus: string;
    self?: boolean;
  }>;
  status: string;
}

interface GoogleCalendarResponse {
  items: GoogleCalendarEvent[];
}

@Injectable()
export class PersonalInfoFilterService {
  private readonly logger = new Logger(PersonalInfoFilterService.name);

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('OPENAI_API_KEY');
    if (!apiKey) {
      this.logger.warn(
        'OPENAI_API_KEY is not set in environment variables. Workflow may fail.'
      );
    } else {
      process.env.OPENAI_API_KEY = apiKey;
    }
  }

  /**
   * 手动输入模式 - 过滤用户提供的信息
   */
  async filter(input: FilterRequestInput): Promise<FilterResponse> {
    try {
      this.validateInput(input);

      this.logger.log(
        `Starting info filter with ${input.items.length} items, report type: ${input.reportType}`
      );

      return this.runFilterWorkflow(
        input.items.map((item, index) => ({
          id: `item-${index}-${Date.now()}`,
          source: item.source,
          title: item.title,
          content: item.content,
          sender: item.sender,
          timestamp: item.timestamp || new Date().toISOString(),
          link: item.link,
        })),
        input.reportType,
        input.userInterests,
        input.userContext
      );
    } catch (error) {
      this.logger.error(`Error during info filter: ${error}`);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException(
        error instanceof Error ? error.message : 'Unknown error occurred'
      );
    }
  }

  /**
   * 自动抓取模式 - 从 GitHub 和 Google Calendar 拉取数据后过滤
   */
  async autoFetchAndFilter(input: AutoFetchFilterInput): Promise<FilterResponse> {
    try {
      const fetchSummary: FetchSummary = {
        totalFetched: 0,
        fetchedAt: new Date().toISOString(),
      };

      const allItems: Array<{
        id: string;
        source: InfoSource;
        title: string;
        content: string;
        sender?: string;
        timestamp: string;
        link?: string;
      }> = [];

      // 1. 拉取 GitHub 数据
      if (input.sources.github) {
        this.logger.log('Fetching GitHub data...');
        const githubResult = await this.fetchGitHubData(input.sources.github);
        allItems.push(...githubResult.items);
        fetchSummary.github = {
          count: githubResult.items.length,
          error: githubResult.error,
        };
        fetchSummary.totalFetched += githubResult.items.length;
      }

      // 2. 拉取 Google Calendar 数据
      if (input.sources.googleCalendar) {
        this.logger.log('Fetching Google Calendar data...');
        const calendarResult = await this.fetchGoogleCalendarData(input.sources.googleCalendar);
        allItems.push(...calendarResult.items);
        fetchSummary.calendar = {
          count: calendarResult.items.length,
          error: calendarResult.error,
        };
        fetchSummary.totalFetched += calendarResult.items.length;
      }

      // 3. 添加额外的手动信息
      if (input.additionalItems && input.additionalItems.length > 0) {
        allItems.push(
          ...input.additionalItems.map((item, index) => ({
            id: `manual-${index}-${Date.now()}`,
            source: item.source,
            title: item.title,
            content: item.content,
            sender: item.sender,
            timestamp: item.timestamp || new Date().toISOString(),
            link: item.link,
          }))
        );
      }

      if (allItems.length === 0) {
        return {
          success: true,
          actionItems: [],
          informationItems: [],
          fetchSummary,
          message: '没有获取到任何数据',
        };
      }

      // 4. 运行过滤 workflow
      const result = await this.runFilterWorkflow(
        allItems,
        input.reportType,
        input.userInterests,
        input.userContext
      );

      return {
        ...result,
        fetchSummary,
      };
    } catch (error) {
      this.logger.error(`Error during auto fetch and filter: ${error}`);
      throw new InternalServerErrorException(
        error instanceof Error ? error.message : 'Unknown error occurred'
      );
    }
  }

  /**
   * 从 GitHub 拉取数据
   */
  private async fetchGitHubData(config: {
    token: string;
    includeNotifications?: boolean;
    includePRs?: boolean;
    includeIssues?: boolean;
  }): Promise<{
    items: Array<{
      id: string;
      source: InfoSource;
      title: string;
      content: string;
      sender?: string;
      timestamp: string;
      link?: string;
    }>;
    error?: string;
  }> {
    const items: Array<{
      id: string;
      source: InfoSource;
      title: string;
      content: string;
      sender?: string;
      timestamp: string;
      link?: string;
    }> = [];

    const headers = {
      Authorization: `Bearer ${config.token}`,
      Accept: 'application/vnd.github.v3+json',
      'X-GitHub-Api-Version': '2022-11-28',
    };

    try {
      // 拉取通知
      if (config.includeNotifications !== false) {
        const notifRes = await fetch(
          'https://api.github.com/notifications?all=false&per_page=50',
          { headers }
        );

        if (notifRes.ok) {
          const notifications = (await notifRes.json()) as GitHubNotification[];

          const reasonMap: Record<string, string> = {
            assign: '你被分配了这个任务',
            author: '你创建的内容有更新',
            comment: '有人评论了',
            ci_activity: 'CI 状态变更',
            invitation: '你被邀请协作',
            manual: '你手动订阅了',
            mention: '有人 @提及了你',
            review_requested: '有人请求你 Review',
            security_alert: '安全警告',
            state_change: '状态变更',
            subscribed: '你订阅的内容有更新',
            team_mention: '你的团队被提及',
          };

          for (const n of notifications) {
            items.push({
              id: `github-notif-${n.id}`,
              source: InfoSource.GITHUB,
              title: `[${n.subject.type}] ${n.subject.title}`,
              content: `${reasonMap[n.reason] || n.reason} | 仓库: ${n.repository.full_name}`,
              timestamp: n.updated_at,
              link: n.repository.html_url,
            });
          }
        }
      }

      // 拉取需要 Review 的 PR
      if (config.includePRs !== false) {
        const prRes = await fetch(
          'https://api.github.com/search/issues?q=is:open+is:pr+review-requested:@me&sort=updated&order=desc&per_page=20',
          { headers }
        );

        if (prRes.ok) {
          const prData = (await prRes.json()) as GitHubSearchResult;

          for (const pr of prData.items) {
            const repoName = pr.repository_url.replace(
              'https://api.github.com/repos/',
              ''
            );
            items.push({
              id: `github-pr-${pr.id}`,
              source: InfoSource.GITHUB,
              title: `[PR Review] ${pr.title}`,
              content: `${pr.user.login} 请求你 Review | 仓库: ${repoName}`,
              sender: pr.user.login,
              timestamp: pr.updated_at,
              link: pr.html_url,
            });
          }
        }
      }

      // 拉取分配的 Issue
      if (config.includeIssues !== false) {
        const issueRes = await fetch(
          'https://api.github.com/search/issues?q=is:open+is:issue+assignee:@me&sort=updated&order=desc&per_page=20',
          { headers }
        );

        if (issueRes.ok) {
          const issueData = (await issueRes.json()) as GitHubSearchResult;

          for (const issue of issueData.items) {
            const repoName = issue.repository_url.replace(
              'https://api.github.com/repos/',
              ''
            );
            const labels = issue.labels?.map((l) => l.name).join(', ') || '';
            items.push({
              id: `github-issue-${issue.id}`,
              source: InfoSource.GITHUB,
              title: `[Issue] ${issue.title}`,
              content: `分配给你的 Issue | 仓库: ${repoName}${labels ? ` | 标签: ${labels}` : ''}`,
              sender: issue.user.login,
              timestamp: issue.updated_at,
              link: issue.html_url,
            });
          }
        }
      }

      return { items };
    } catch (error) {
      this.logger.error(`GitHub fetch error: ${error}`);
      return {
        items,
        error: error instanceof Error ? error.message : 'GitHub API 请求失败',
      };
    }
  }

  /**
   * 从 Google Calendar 拉取数据
   */
  private async fetchGoogleCalendarData(config: {
    accessToken?: string;
    refreshToken?: string;
    date?: string;
    calendarId?: string;
  }): Promise<{
    items: Array<{
      id: string;
      source: InfoSource;
      title: string;
      content: string;
      sender?: string;
      timestamp: string;
      link?: string;
    }>;
    error?: string;
  }> {
    const items: Array<{
      id: string;
      source: InfoSource;
      title: string;
      content: string;
      sender?: string;
      timestamp: string;
      link?: string;
    }> = [];

    try {
      let accessToken = config.accessToken;

      // 如果提供了 refreshToken，先刷新 accessToken
      if (!accessToken && config.refreshToken) {
        const clientId = this.configService.get<string>('GOOGLE_CLIENT_ID');
        const clientSecret = this.configService.get<string>('GOOGLE_CLIENT_SECRET');

        if (!clientId || !clientSecret) {
          return {
            items: [],
            error: '缺少 GOOGLE_CLIENT_ID 或 GOOGLE_CLIENT_SECRET 环境变量',
          };
        }

        const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            client_id: clientId,
            client_secret: clientSecret,
            refresh_token: config.refreshToken,
            grant_type: 'refresh_token',
          }),
        });

        if (!tokenRes.ok) {
          return {
            items: [],
            error: 'Google Token 刷新失败',
          };
        }

        const tokenData = (await tokenRes.json()) as { access_token: string };
        accessToken = tokenData.access_token;
      }

      if (!accessToken) {
        return {
          items: [],
          error: '缺少 Google Calendar 访问令牌',
        };
      }

      // 计算时间范围
      const targetDate = config.date ? new Date(config.date) : new Date();
      const timeMin = new Date(targetDate);
      timeMin.setHours(0, 0, 0, 0);
      const timeMax = new Date(targetDate);
      timeMax.setHours(23, 59, 59, 999);

      const calendarId = config.calendarId || 'primary';
      const params = new URLSearchParams({
        timeMin: timeMin.toISOString(),
        timeMax: timeMax.toISOString(),
        singleEvents: 'true',
        orderBy: 'startTime',
        maxResults: '50',
      });

      const url = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events?${params}`;

      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: 'application/json',
        },
      });

      if (!res.ok) {
        const errorText = await res.text();
        return {
          items: [],
          error: `Google Calendar API 错误: ${res.status} - ${errorText}`,
        };
      }

      const data = (await res.json()) as GoogleCalendarResponse;

      for (const event of data.items || []) {
        if (event.status === 'cancelled') continue;

        const isAllDay = !event.start.dateTime;
        const startTime = event.start.dateTime || event.start.date || '';

        // 构建内容描述
        let content = '';
        if (isAllDay) {
          content = '全天事件';
        } else {
          const startLocal = new Date(startTime).toLocaleTimeString('zh-CN', {
            hour: '2-digit',
            minute: '2-digit',
          });
          const endTime = event.end.dateTime || event.end.date || '';
          const endLocal = new Date(endTime).toLocaleTimeString('zh-CN', {
            hour: '2-digit',
            minute: '2-digit',
          });
          content = `${startLocal} - ${endLocal}`;
        }

        if (event.location) {
          content += ` | 地点: ${event.location}`;
        }

        const attendees = (event.attendees || [])
          .filter((a) => !a.self)
          .map((a) => a.displayName || a.email);
        if (attendees.length > 0) {
          content += ` | 参会者: ${attendees.slice(0, 3).join(', ')}${attendees.length > 3 ? ` 等${attendees.length}人` : ''}`;
        }

        // 检查是否需要确认参加
        const myResponse = event.attendees?.find((a) => a.self);
        if (myResponse?.responseStatus === 'needsAction') {
          content += ' | ⚠️ 需要确认参加';
        }

        items.push({
          id: `calendar-${event.id}`,
          source: InfoSource.CALENDAR,
          title: event.summary || '(无标题)',
          content,
          sender: event.organizer?.displayName || event.organizer?.email,
          timestamp: startTime,
          link: event.htmlLink,
        });
      }

      return { items };
    } catch (error) {
      this.logger.error(`Google Calendar fetch error: ${error}`);
      return {
        items,
        error: error instanceof Error ? error.message : 'Google Calendar API 请求失败',
      };
    }
  }

  /**
   * 运行过滤 workflow
   */
  private async runFilterWorkflow(
    items: Array<{
      id: string;
      source: InfoSource;
      title: string;
      content: string;
      sender?: string;
      timestamp: string;
      link?: string;
    }>,
    reportType: ReportType,
    userInterests?: string,
    userContext?: string
  ): Promise<FilterResponse> {
    const workflow = mastra.getWorkflow('infoFilterWorkflow');
    if (!workflow) {
      throw new InternalServerErrorException('Info filter workflow not found');
    }

    const run = await workflow.createRunAsync();
    const result = await run.start({
      inputData: {
        items,
        reportType,
        userInterests,
        userContext,
      },
    });

    if (result.status === 'success') {
      this.logger.log('Info filter completed successfully');

      const data = result.result as {
        actionItems: Array<{
          id: string;
          source: string;
          title: string;
          summary: string;
          category: string;
          priority: string;
          actionRequired: boolean;
          suggestedAction?: string;
          link?: string;
          timestamp?: string;
        }>;
        informationItems: Array<{
          id: string;
          source: string;
          title: string;
          summary: string;
          category: string;
          priority: string;
          actionRequired: boolean;
          suggestedAction?: string;
          link?: string;
          timestamp?: string;
        }>;
        dailySummary: {
          date: string;
          totalItems: number;
          actionRequiredCount: number;
          overallSummary: string;
          topPriorities: string[];
          canIgnore: string[];
        };
      };

      const actionItems: FilteredItem[] = data.actionItems.map((item) => ({
        id: item.id,
        source: item.source,
        title: item.title,
        summary: item.summary,
        category: this.mapCategory(item.category),
        priority: this.mapPriority(item.priority),
        actionRequired: item.actionRequired,
        suggestedAction: item.suggestedAction,
        link: item.link,
        timestamp: item.timestamp,
      }));

      const informationItems: FilteredItem[] = data.informationItems.map((item) => ({
        id: item.id,
        source: item.source,
        title: item.title,
        summary: item.summary,
        category: this.mapCategory(item.category),
        priority: this.mapPriority(item.priority),
        actionRequired: item.actionRequired,
        suggestedAction: item.suggestedAction,
        link: item.link,
        timestamp: item.timestamp,
      }));

      return {
        success: true,
        actionItems,
        informationItems,
        dailySummary: data.dailySummary,
      };
    } else if (result.status === 'failed') {
      this.logger.error(`Workflow failed: ${result.error?.message}`);
      return {
        success: false,
        error: 'Workflow Error',
        message: result.error?.message || 'Workflow execution failed',
      };
    } else {
      this.logger.error('Workflow was suspended');
      return {
        success: false,
        error: 'Workflow Suspended',
        message: 'Workflow execution was suspended',
      };
    }
  }

  private validateInput(input: FilterRequestInput): void {
    if (!input) {
      throw new BadRequestException('请提供请求体');
    }

    if (!input.items || input.items.length === 0) {
      throw new BadRequestException('请提供至少一条信息');
    }

    if (input.items.length > 100) {
      throw new BadRequestException('单次最多处理 100 条信息');
    }

    for (const item of input.items) {
      if (!item.title || item.title.trim() === '') {
        throw new BadRequestException('每条信息必须包含标题');
      }
      if (!item.content || item.content.trim() === '') {
        throw new BadRequestException('每条信息必须包含内容');
      }
    }
  }

  private mapCategory(category: string): Category {
    const categoryMap: Record<string, Category> = {
      ACTION_REQUIRED: Category.ACTION_REQUIRED,
      FYI: Category.FYI,
      MEETING: Category.MEETING,
      CODE_REVIEW: Category.CODE_REVIEW,
      ISSUE: Category.ISSUE,
      NOTIFICATION: Category.NOTIFICATION,
      SOCIAL: Category.SOCIAL,
      NEWS: Category.NEWS,
    };
    return categoryMap[category] || Category.NOTIFICATION;
  }

  private mapPriority(priority: string): Priority {
    const priorityMap: Record<string, Priority> = {
      HIGH: Priority.HIGH,
      MEDIUM: Priority.MEDIUM,
      LOW: Priority.LOW,
      IGNORE: Priority.IGNORE,
    };
    return priorityMap[priority] || Priority.MEDIUM;
  }
}
