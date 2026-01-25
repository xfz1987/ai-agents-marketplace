import { createTool } from '@mastra/core';
import { z } from 'zod';

// Google Calendar 日程拉取工具
export const googleCalendarTool = createTool({
  id: 'google-calendar-tool',
  description: '从 Google Calendar 拉取今日或指定日期的日程',
  inputSchema: z.object({
    accessToken: z.string().describe('Google OAuth Access Token'),
    date: z.string().optional().describe('指定日期 YYYY-MM-DD，默认今天'),
    calendarId: z.string().default('primary').describe('日历 ID，默认为主日历'),
  }),
  outputSchema: z.object({
    items: z.array(
      z.object({
        id: z.string(),
        source: z.literal('CALENDAR'),
        title: z.string(),
        content: z.string(),
        sender: z.string().optional(),
        timestamp: z.string(),
        link: z.string().optional(),
        startTime: z.string(),
        endTime: z.string(),
        location: z.string().optional(),
        attendees: z.array(z.string()),
        isAllDay: z.boolean(),
        isActionRequired: z.boolean(),
      })
    ),
    fetchedAt: z.string(),
    error: z.string().optional(),
  }),
  execute: async ({ context }) => {
    const { accessToken, date, calendarId } = context;

    const items: Array<{
      id: string;
      source: 'CALENDAR';
      title: string;
      content: string;
      sender?: string;
      timestamp: string;
      link?: string;
      startTime: string;
      endTime: string;
      location?: string;
      attendees: string[];
      isAllDay: boolean;
      isActionRequired: boolean;
    }> = [];

    try {
      // 计算时间范围
      const targetDate = date ? new Date(date) : new Date();
      const timeMin = new Date(targetDate);
      timeMin.setHours(0, 0, 0, 0);

      const timeMax = new Date(targetDate);
      timeMax.setHours(23, 59, 59, 999);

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
          fetchedAt: new Date().toISOString(),
          error: `Google Calendar API 错误: ${res.status} - ${errorText}`,
        };
      }

      const data = (await res.json()) as {
        items: Array<{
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
        }>;
      };

      for (const event of data.items || []) {
        if (event.status === 'cancelled') continue;

        const isAllDay = !event.start.dateTime;
        const startTime = event.start.dateTime || event.start.date || '';
        const endTime = event.end.dateTime || event.end.date || '';

        // 获取参会者列表
        const attendees = (event.attendees || [])
          .filter((a) => !a.self)
          .map((a) => a.displayName || a.email);

        // 检查是否需要响应（未确认参加的会议）
        const myResponse = event.attendees?.find((a) => a.self);
        const needsResponse = myResponse?.responseStatus === 'needsAction';

        // 判断是否需要行动
        // 1. 需要确认参加
        // 2. 30分钟内开始的会议
        // 3. 你是组织者的会议
        const now = new Date();
        const eventStart = new Date(startTime);
        const startsWithin30Min =
          eventStart.getTime() - now.getTime() < 30 * 60 * 1000 &&
          eventStart.getTime() > now.getTime();

        const isActionRequired = needsResponse || startsWithin30Min;

        // 构建内容描述
        let content = '';
        if (isAllDay) {
          content = '全天事件';
        } else {
          const startLocal = new Date(startTime).toLocaleTimeString('zh-CN', {
            hour: '2-digit',
            minute: '2-digit',
          });
          const endLocal = new Date(endTime).toLocaleTimeString('zh-CN', {
            hour: '2-digit',
            minute: '2-digit',
          });
          content = `${startLocal} - ${endLocal}`;
        }

        if (event.location) {
          content += ` | 地点: ${event.location}`;
        }

        if (attendees.length > 0) {
          content += ` | 参会者: ${attendees.slice(0, 3).join(', ')}${attendees.length > 3 ? ` 等${attendees.length}人` : ''}`;
        }

        if (needsResponse) {
          content += ' | ⚠️ 需要确认参加';
        }

        if (event.description) {
          content += ` | 备注: ${event.description.substring(0, 100)}`;
        }

        items.push({
          id: `calendar-${event.id}`,
          source: 'CALENDAR',
          title: event.summary || '(无标题)',
          content,
          sender: event.organizer?.displayName || event.organizer?.email,
          timestamp: startTime,
          link: event.htmlLink,
          startTime,
          endTime,
          location: event.location,
          attendees,
          isAllDay,
          isActionRequired,
        });
      }

      // 按开始时间排序
      items.sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

      return {
        items,
        fetchedAt: new Date().toISOString(),
      };
    } catch (error) {
      return {
        items: [],
        fetchedAt: new Date().toISOString(),
        error: error instanceof Error ? error.message : 'Google Calendar API 请求失败',
      };
    }
  },
});

// 刷新 Access Token 的辅助工具
export const refreshGoogleTokenTool = createTool({
  id: 'refresh-google-token-tool',
  description: '使用 Refresh Token 获取新的 Access Token',
  inputSchema: z.object({
    clientId: z.string(),
    clientSecret: z.string(),
    refreshToken: z.string(),
  }),
  outputSchema: z.object({
    accessToken: z.string().optional(),
    expiresIn: z.number().optional(),
    error: z.string().optional(),
  }),
  execute: async ({ context }) => {
    const { clientId, clientSecret, refreshToken } = context;

    try {
      const res = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          client_id: clientId,
          client_secret: clientSecret,
          refresh_token: refreshToken,
          grant_type: 'refresh_token',
        }),
      });

      if (!res.ok) {
        const errorText = await res.text();
        return { error: `Token 刷新失败: ${errorText}` };
      }

      const data = (await res.json()) as {
        access_token: string;
        expires_in: number;
      };

      return {
        accessToken: data.access_token,
        expiresIn: data.expires_in,
      };
    } catch (error) {
      return {
        error: error instanceof Error ? error.message : 'Token 刷新失败',
      };
    }
  },
});
