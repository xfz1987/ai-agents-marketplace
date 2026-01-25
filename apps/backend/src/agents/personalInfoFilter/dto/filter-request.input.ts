import { InputType, Field, registerEnumType } from '@nestjs/graphql';
import {
  IsOptional,
  IsArray,
  IsEnum,
  IsString,
  IsBoolean,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export enum InfoSource {
  EMAIL = 'EMAIL',
  GITHUB = 'GITHUB',
  CALENDAR = 'CALENDAR',
  WECHAT = 'WECHAT',
  TWITTER = 'TWITTER',
  NEWS = 'NEWS',
}

export enum ReportType {
  MORNING = 'MORNING', // 早报
  EVENING = 'EVENING', // 日终总结
  REALTIME = 'REALTIME', // 实时过滤
}

registerEnumType(InfoSource, { name: 'InfoSource' });
registerEnumType(ReportType, { name: 'ReportType' });

@InputType()
export class InfoItem {
  @Field(() => InfoSource)
  @IsEnum(InfoSource)
  source: InfoSource;

  @Field()
  @IsString()
  title: string;

  @Field()
  @IsString()
  content: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  sender?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  timestamp?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  link?: string;
}

// GitHub 配置
@InputType()
export class GitHubConfig {
  @Field({ description: 'GitHub Personal Access Token' })
  @IsString()
  token: string;

  @Field({ nullable: true, defaultValue: true, description: '是否拉取通知' })
  @IsOptional()
  @IsBoolean()
  includeNotifications?: boolean;

  @Field({ nullable: true, defaultValue: true, description: '是否拉取需要 Review 的 PR' })
  @IsOptional()
  @IsBoolean()
  includePRs?: boolean;

  @Field({ nullable: true, defaultValue: true, description: '是否拉取分配的 Issue' })
  @IsOptional()
  @IsBoolean()
  includeIssues?: boolean;
}

// Google Calendar 配置
@InputType()
export class GoogleCalendarConfig {
  @Field({ nullable: true, description: 'Google OAuth Access Token（如果有）' })
  @IsOptional()
  @IsString()
  accessToken?: string;

  @Field({ nullable: true, description: 'Google OAuth Refresh Token（推荐）' })
  @IsOptional()
  @IsString()
  refreshToken?: string;

  @Field({ nullable: true, description: '指定日期 YYYY-MM-DD，默认今天' })
  @IsOptional()
  @IsString()
  date?: string;

  @Field({ nullable: true, defaultValue: 'primary', description: '日历 ID' })
  @IsOptional()
  @IsString()
  calendarId?: string;
}

// 自动抓取配置
@InputType()
export class AutoFetchConfig {
  @Field(() => GitHubConfig, { nullable: true, description: 'GitHub 配置' })
  @IsOptional()
  @ValidateNested()
  @Type(() => GitHubConfig)
  github?: GitHubConfig;

  @Field(() => GoogleCalendarConfig, { nullable: true, description: 'Google Calendar 配置' })
  @IsOptional()
  @ValidateNested()
  @Type(() => GoogleCalendarConfig)
  googleCalendar?: GoogleCalendarConfig;
}

// 手动输入模式
@InputType()
export class FilterRequestInput {
  @Field(() => [InfoItem], { description: '手动输入的信息列表' })
  @IsArray()
  items: InfoItem[];

  @Field(() => ReportType, { defaultValue: ReportType.REALTIME })
  @IsEnum(ReportType)
  reportType: ReportType;

  @Field({ nullable: true, description: '用户关注的关键词或主题' })
  @IsOptional()
  @IsString()
  userInterests?: string;

  @Field({ nullable: true, description: '用户的身份描述，用于判断相关性' })
  @IsOptional()
  @IsString()
  userContext?: string;
}

// 自动抓取模式
@InputType()
export class AutoFetchFilterInput {
  @Field(() => AutoFetchConfig, { description: '数据源配置' })
  @ValidateNested()
  @Type(() => AutoFetchConfig)
  sources: AutoFetchConfig;

  @Field(() => ReportType, { defaultValue: ReportType.REALTIME })
  @IsEnum(ReportType)
  reportType: ReportType;

  @Field({ nullable: true, description: '用户关注的关键词或主题' })
  @IsOptional()
  @IsString()
  userInterests?: string;

  @Field({ nullable: true, description: '用户的身份描述，用于判断相关性' })
  @IsOptional()
  @IsString()
  userContext?: string;

  @Field(() => [InfoItem], { nullable: true, description: '额外手动添加的信息' })
  @IsOptional()
  @IsArray()
  additionalItems?: InfoItem[];
}
